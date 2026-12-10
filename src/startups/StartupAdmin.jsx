import { useEffect, useState } from 'react';
import { blankStartup, readDirectory, saveRows, startupRow } from './data';
import { accepted, uploadPicture } from './pictures';
import { importStartups } from './import';
import { Photo } from './StartupPages';

function Upload({ label, onFile }) {
  return <label className="upload-label">{label}<input className="venture-file" type="file" accept={accepted}
    onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) onFile(file); }} /></label>;
}

function FocusPreview({ item, shape, update }) {
  function move(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = n => Math.min(100, Math.max(0, Math.round(n * 100)));
    update({ x: percent((event.clientX - rect.left) / rect.width), y: percent((event.clientY - rect.top) / rect.height) });
  }
  return <div className={'venture-preview venture-pattern ' + shape} data-initial={item.name.charAt(0)}
    onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
    onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }}>
    <Photo picture={item.background} focus={item.focus} />
    <i style={{ left: item.focus.x + '%', top: item.focus.y + '%' }} />
    <span><b>{item.name || (shape === 'card' ? 'Card' : 'Page hero')}</b><small>{item.tagline}</small></span>
  </div>;
}

export default function StartupAdmin() {
  const [data, setData] = useState(null);
  const [item, setItem] = useState(blankStartup);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [csv, setCsv] = useState(null);
  const [files, setFiles] = useState([]);
  useEffect(() => {
    let active = true;
    readDirectory(true).then(value => {
      if (active) { setData(value); setItem(value.startups[0] || blankStartup()); }
    }).catch(err => { if (active) setMessage(err.message); });
    return () => { active = false; };
  }, []);
  const field = (key, value) => setItem(prev => ({ ...prev, [key]: value }));
  async function run(action) {
    setBusy(true); setMessage('');
    try { setMessage(await action()); }
    catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }
  function checkConsent() {
    if (!consent) throw new Error('Confirm image rights and consent before uploading pictures.');
  }
  function sitePicture(slot, file) {
    run(async () => {
      if (file) checkConsent();
      const picture = file ? await uploadPicture(file, true) : null;
      await saveRows([{ id: '@' + slot, published: true, content: { picture } }]);
      setData(prev => ({ ...prev, pictures: { ...prev.pictures, [slot]: picture } }));
      return 'Site picture saved.';
    });
  }
  function addPicture(key, file) {
    run(async () => {
      checkConsent();
      const picture = await uploadPicture(file);
      field(key, key === 'gallery' ? [...item.gallery, picture] : picture);
      return 'Picture ready. Save the startup to apply it.';
    });
  }
  return <section className="admin-panel venture-admin" role="tabpanel" id="startups-panel">
    <h2>Startups</h2>
    <p role="status" className="venture-status">{message}</p>
    {data && <fieldset disabled={busy}>
      <label className="venture-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
        I have permission to use the images and consent from people clearly pictured.</label>
      <h3>Site pictures</h3>
      <p>JPG, PNG or WebP · Up to 3 MB · At least 1200px wide</p>
      {['home','directory'].map(slot => <div key={slot} className="venture-site-row">
        <div className={'site-pic venture-placeholder is-' + slot}><Photo picture={data.pictures[slot]} /></div>
        <strong>{slot === 'home' ? 'Home hero' : 'Directory banner'}</strong>
        <Upload label="Upload picture" onFile={f => sitePicture(slot, f)} />
        <button type="button" disabled={!data.pictures[slot]} onClick={() => sitePicture(slot, null)}>Remove (use placeholder)</button>
      </div>)}
      <h3>Startup profiles</h3>
      <div className="venture-admin-list">{data.startups.map(s => <button type="button" key={s.id} onClick={() => setItem(s)}>
        {s.name} · {s.published ? 'Published' : 'Draft'} {!s.background?.large && <span className="venture-missing">Picture missing</span>}
      </button>)}<button type="button" onClick={() => setItem(blankStartup())}>New startup</button></div>
      <form className="admin-form" onSubmit={e => { e.preventDefault(); run(async () => {
        await saveRows([startupRow(item)]); setData(await readDirectory(true)); return 'Startup saved.';
      }); }}>
        {['name','tagline','sector','batch','website'].map(key => <label key={key}>{key}<input type={key === 'website' ? 'url' : 'text'} required={key === 'name'}
          value={item[key]} onChange={e => field(key,e.target.value)} /></label>)}
        <label>Story<textarea value={item.story} onChange={e => field('story',e.target.value)} /></label>
        {['services','team'].map(key => <label key={key}>{key} (one per line)<textarea value={item[key].join('\n')}
          onChange={e => field(key,e.target.value.split('\n'))} /></label>)}
        <h4>Background picture</h4><p>JPG, PNG or WebP · Up to 3 MB · At least 800px wide</p>
        <Upload label="Upload background picture" onFile={f => addPicture('background', f)} />
        <div className="venture-previews">{['card','hero'].map(shape => <FocusPreview key={shape} shape={shape} item={item} update={v => field('focus',v)} />)}</div>
        {['x','y'].map(axis => <label key={axis}>Focus {axis} ({item.focus[axis]}%)<input type="range" min="0" max="100" value={item.focus[axis]}
          onChange={e => field('focus',{ ...item.focus, [axis]: Number(e.target.value) })} /></label>)}
        <h4>Logo &amp; gallery</h4>
        <Upload label="Upload logo" onFile={f => addPicture('logo', f)} /><Upload label="Add gallery image" onFile={f => addPicture('gallery', f)} />
        <div className="venture-admin-list">{item.gallery.map(p => <button key={p.large} type="button" onClick={() => field('background',p)}>
          <Photo picture={p} sizes="48px" /> Use as background</button>)}</div>
        <label className="venture-consent"><input type="checkbox" checked={item.published} onChange={e => field('published',e.target.checked)} />Published</label>
        <button className="venture-primary" type="submit">Save startup</button>
      </form>
      <h3>Bulk import</h3>
      <p>Import drafts from a CSV with name and picture columns. Use a filename in the selected folder or a public image URL that allows browser downloads. Optional columns are tagline, sector, batch, story and website.</p>
      <label>CSV file<input type="file" accept=".csv,text/csv" onChange={e => setCsv(e.target.files[0])} /></label>
      <label>Picture folder<input type="file" webkitdirectory="" multiple onChange={e => setFiles(Array.from(e.target.files))} /></label>
      <button type="button" disabled={!csv} onClick={() => run(async () => {
        checkConsent(); const { imported, errors } = await importStartups(csv, files, data.startups);
        if (imported.length) { await saveRows(imported); setData(await readDirectory(true)); }
        return [imported.length + ' drafts imported.', ...errors].join('\n');
      })}>Import drafts</button>
    </fieldset>}
  </section>;
}
