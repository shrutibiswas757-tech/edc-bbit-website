import { blankStartup, startupRow } from './data';
import { uploadPicture } from './pictures';

function csvRows(source) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const text = source.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && char === ',') { row.push(field.trim()); field = ''; }
    else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field.trim()); rows.push(row); row = []; field = '';
    } else field += char;
  }
  if (quoted) throw new Error('CSV contains an unclosed quote.');
  if (row.length || field.trim()) { row.push(field.trim()); rows.push(row); }
  return rows;
}

export async function importStartups(csv, files, existing) {
  const source = await csv.text();
  let table;
  if (csv.name?.toLowerCase().endsWith('.json') || source.trimStart().startsWith('[')) {
    const records=JSON.parse(source);
    if (!Array.isArray(records) || records.some(r=>!r || typeof r!=='object' || Array.isArray(r))) throw new Error('JSON must contain an array of startup objects.');
    const keys=[...new Set(records.flatMap(Object.keys))];
    table=[keys,...records.map(r=>keys.map(k=>r[k] ?? ''))];
  } else table=csvRows(source);
  const [header, ...rows] = table;
  const columns = header?.map(s => s.toLowerCase());
  if (!columns?.includes('name') || !columns.includes('picture')) throw new Error('CSV needs name and picture columns.');
  const names = new Set(existing.map(s => s.name.trim().toLowerCase()));
  const slugs = new Set(existing.map(s => s.slug));
  const imported = [], errors = [];
  for (const [index, cells] of rows.entries()) {
    if (!cells.some(Boolean)) continue;
    try {
      const values = Object.fromEntries(columns.map((col, i) => [col, cells[i] || '']));
      if (!values.name || !values.picture) throw new Error('Missing name or picture.');
      if (names.has(values.name.toLowerCase())) throw new Error('Startup name already exists.');
      let file;
      if (/^https?:\/\//i.test(values.picture)) {
        const response = await fetch(values.picture, { credentials: 'omit', signal: AbortSignal.timeout(20000) });
        if (!response.ok) throw new Error('Could not read picture URL.');
        file = await response.blob();
      } else {
        const matches = files.filter(f => f.name === values.picture || f.webkitRelativePath === values.picture || f.webkitRelativePath.split('/').slice(1).join('/') === values.picture);
        if (matches.length !== 1) throw new Error('Picture missing or ambiguous: ' + values.picture);
        file = matches[0];
      }
      const item = blankStartup();
      for (const key of ['name','tagline','sector','batch','stage','slug','story','website']) item[key] = String(values[key] || '').trim();
      if (values.description) item.story = String(values.description);
      if (values.links) {
        const links = typeof values.links === 'string' ? JSON.parse(values.links) : values.links;
        item.links = {...item.links,...links}; item.website = links.website || item.website;
      }
      for (const key of ['team','services','achievements','socials','founders']) {
        if (values[key]) item[key]=Array.isArray(values[key]) ? values[key] : JSON.parse(values[key]);
        if (!Array.isArray(item[key])) throw new Error(key+' must be an array.');
      }
      startupRow(item);
      item.background = await uploadPicture(file);
      names.add(item.name.toLowerCase());
      const row = startupRow(item,slugs);
      slugs.add(row.content.slug);
      imported.push(row);
    } catch (error) { errors.push('Row ' + (index + 2) + ' (' + (cells[columns.indexOf('picture')] || 'no picture') + '): ' + error.message); }
  }
  return { imported, errors };
}
