import { useEffect, useState } from 'react';
import { blankStartup, deleteStartups, readDirectory, saveRows, slugify, startupRow } from './data';
import { accepted, uploadPicture } from './pictures';
import { importStartups } from './import';
import { Photo, Profile } from './StartupPages';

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
  const [search,setSearch] = useState(''), [filter,setFilter] = useState('all');
  const [about,setAbout] = useState('');
  useEffect(() => {
    let active = true;
    readDirectory(true).then(value => {
      if (active) { setData(value); setAbout(value.about); setItem(value.startups[0] || blankStartup()); }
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
  function remove(ids) {
    if (!ids.length || !window.confirm('Delete the selected startup records?')) return;
    run(async () => {
      await deleteStartups(ids); const next=await readDirectory(true); setData(next);
      if (ids.includes(item.id)) setItem(next.startups[0] || blankStartup());
      return ids.length + ' deleted.';
    });
  }
  function founderField(index, patch) {
    field('founders',item.founders.map((f,i)=>i===index ? {...f,...patch} : f));
  }
  return <section className="admin-panel venture-admin" role="tabpanel" id="startups-panel">
    <h2>Startups</h2>
    <p role="status" className="venture-status">{message}</p>
    {data && <fieldset disabled={busy}>
      <label className="venture-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
        I have permission to use the images and consent from people clearly pictured.</label>
      <h3>Site pictures</h3>
      <p>JPG, PNG or WebP · Up to 3 MB · At least 1200px wide</p>
      {['home','directory','cover'].map(slot => <div key={slot} className="venture-site-row">
        <div className={'site-pic venture-placeholder is-' + slot}><Photo picture={data.pictures[slot]} /></div>
        <strong>{{home:'Home hero',directory:'Directory banner',cover:'Default cover'}[slot]}</strong>
        <Upload label="Upload picture" onFile={f => sitePicture(slot, f)} />
        <button type="button" disabled={!data.pictures[slot]} onClick={() => sitePicture(slot, null)}>Remove (use placeholder)</button>
      </div>)}
      <label>About page text<textarea value={about} onChange={e=>setAbout(e.target.value)} /></label>
      <button type="button" onClick={()=>run(async()=>{await saveRows([{id:'@about',published:true,content:{text:about.trim()}}]);return 'About page saved.';})}>Save About text</button>
      <h3>Startup profiles</h3>
      <p>{data.startups.length} total · {data.startups.filter(s=>s.successful && s.published).length} public · {data.startups.filter(s=>!s.published).length} drafts</p>
      <label>Find startup<input type="search" value={search} onChange={e=>setSearch(e.target.value)} /></label>
      <label>Filter records<select value={filter} onChange={e=>setFilter(e.target.value)}>{['all','published','draft','successful','featured','sample'].map(s=><option key={s}>{s}</option>)}</select></label>
      <div className="venture-admin-list">{data.startups.filter(s=>s.name.toLowerCase().includes(search.toLowerCase()) && (filter==='all' || (filter==='draft' ? !s.published : s[filter]))).map(s => <button type="button" key={s.id} onClick={() => setItem(s)}>
        {s.name} · {s.published ? 'Published' : 'Draft'} {s.successful && ' · Successful'} {s.featured && ' · Featured'} {!s.background?.large && <span className="venture-missing">Picture missing</span>}
      </button>)}<button type="button" onClick={() => setItem(blankStartup())}>New startup</button></div>
      <form className="admin-form" onSubmit={e => { e.preventDefault(); run(async () => {
        const row=startupRow(item,new Set(data.startups.filter(s=>s.id!==item.id).map(s=>s.slug)));
        await saveRows([row]); const next=await readDirectory(true); setData(next);setItem(next.startups.find(s=>s.id===item.id)); return 'Startup saved.';
      }); }}>
        {['name','tagline','sector','stage','website'].map(key => <label key={key}>{key}<input type={key === 'website' ? 'url' : 'text'} required={key === 'name'}
          value={item[key]} onChange={e => field(key,e.target.value)} /></label>)}
        <label>Description<textarea value={item.story} onChange={e => field('story',e.target.value)} /></label>
        <small>Use **bold**, *italic*, ## headings, or lines starting with - for a list. Separate paragraphs with a blank line.</small>
        {['linkedin','instagram','other'].map(k=><label key={k}>{k} link<input type="url" value={item.links[k]} onChange={e=>field('links',{...item.links,[k]:e.target.value})}/></label>)}
        <label>URL slug<input value={item.slug} placeholder={slugify(item.name)} onChange={e=>field('slug',e.target.value)} /></label>
        <label>Batch start year<select value={item.batch.split('-')[0]} onChange={e=>field('batch',e.target.value ? e.target.value+'-'+(Number(e.target.value)+4) : '')}>
          <option value="">Unspecified</option>{Array.from(new Set([item.batch.split('-')[0],...Array.from({length:80},(_,i)=>String(new Date().getFullYear()+5-i))])).filter(Boolean).sort().reverse().map(year=><option key={year}>{year}</option>)}</select></label>
        <label>Batch end year<input disabled={!item.batch} inputMode="numeric" maxLength={4} value={item.batch.split('-')[1] || ''} onChange={e=>field('batch',item.batch.split('-')[0]+'-'+e.target.value)} /></label>
        {['services','team','achievements','socials'].map(key => <label key={key}>{key} (one per line)<textarea value={item[key].join('\n')}
          onChange={e => field(key,e.target.value.split('\n'))} /></label>)}
        <h4>Founders</h4>
        {item.founders.map((f,i)=><fieldset key={i}><legend>Founder {i+1}</legend>{['name','role','year','department','linkedin'].map(k=><label key={k}>{k}
          <input type={k==='linkedin'?'url':'text'} required={k==='name'} value={f[k] || ''} onChange={e=>founderField(i,{[k]:e.target.value})}/></label>)}
          <Photo picture={f.photo} sizes="56px" /><Upload label="Upload founder photo" onFile={file=>run(async()=>{checkConsent();founderField(i,{photo:await uploadPicture(file,false,1)});return 'Founder photo ready.';})} />
          <button type="button" onClick={()=>field('founders',item.founders.filter((_,j)=>j!==i))}>Remove founder</button></fieldset>)}
        <button type="button" onClick={()=>field('founders',[...item.founders,{name:'',year:'',department:'',linkedin:'',photo:null}])}>Add founder</button>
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
        {['successful','featured'].map(k=><label className="venture-consent" key={k}><input type="checkbox" checked={item[k]} onChange={e=>field(k,e.target.checked)} />{k==='successful'?'Mark as successful':'Featured on homepage'}</label>)}
        <details><summary>Live public page preview</summary><div className="venture-site"><Profile item={item} cover={data.pictures.cover}/></div></details>
        <button className="venture-primary" type="submit">Save startup</button>
        {data.startups.some(s=>s.id===item.id) && <button type="button" onClick={()=>remove([item.id])}>Delete startup</button>}
      </form>
      <h3>Bulk import</h3>
      <p>Import drafts from a CSV with name and picture columns. Use a filename in the selected folder or a public image URL that allows browser downloads. Optional columns are tagline, sector, batch, story and website.</p>
      <a download="startups.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent('name,picture,batch,tagline,sector,stage,story,website\nExample,team.jpg,2022-2026,Example tagline,Education,Prototype,Example story,\n')}>Download CSV template</a>
      <label>CSV or JSON file<input type="file" accept=".csv,.json,text/csv,application/json" onChange={e => setCsv(e.target.files[0])} /></label>
      <label>Picture folder<input type="file" webkitdirectory="" multiple onChange={e => setFiles(Array.from(e.target.files))} /></label>
      <button type="button" disabled={!csv} onClick={() => run(async () => {
        checkConsent(); const { imported, errors } = await importStartups(csv, files, data.startups);
        if (imported.length) { await saveRows(imported); setData(await readDirectory(true)); }
        return [imported.length + ' drafts imported.', ...errors].join('\n');
      })}>Import drafts</button>
      {data.startups.some(s=>s.sample) && <button type="button" onClick={()=>remove(data.startups.filter(s=>s.sample).map(s=>s.id))}>Delete all SAMPLE startups</button>}
    </fieldset>}
  </section>;
}
