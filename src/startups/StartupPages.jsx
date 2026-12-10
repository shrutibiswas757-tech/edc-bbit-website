import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { assetUrl, getSafeUrl } from '../lib/url';
import { Counters, SectionTitle, tilt, useArrival } from './ShowcaseEffects';
import { readDirectory } from './data';
import './startups.css';

export function Photo({ picture, alt = '', focus, sizes = '100vw', eager = false, className = '' }) {
  const src = getSafeUrl(picture?.large, true);
  if (!src) return null;
  const small = getSafeUrl(picture.small, true);
  const srcSet = small && picture.smallWidth < picture.width
    ? small + ' ' + picture.smallWidth + 'w, ' + src + ' ' + picture.width + 'w' : undefined;
  return <img className={className} src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined}
    width={picture.width} height={picture.height} alt={alt} decoding="async"
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined}
    style={focus && { objectPosition: focus.x + '% ' + focus.y + '%' }} />;
}

function StartupCard({ item }) {
  return <Link className="venture-card" onPointerMove={tilt} onPointerLeave={e=>e.currentTarget.removeAttribute('style')} to={'/startups/' + encodeURIComponent(item.slug)}>
    <span className="venture-card-art venture-pattern" data-initial={item.name.charAt(0)}>
      <Photo picture={item.background} focus={item.focus} sizes="(max-width: 599px) 48vw, (max-width: 999px) 31vw, 280px" />
    </span>
    <span className="venture-chips">
      <span className="venture-logo">{item.logo ? <Photo picture={item.logo} sizes="36px" /> : item.name.charAt(0)}</span>
      {item.batch && <span className="venture-batch">Batch {item.batch}</span>}
    </span>
    <span className="venture-caption"><strong>{item.name}</strong><small>{item.tagline}</small>
      {item.sector && <span>{item.sector}</span>}</span>
  </Link>;
}

export function Profile({ item, cover }) {
  const gallery = (item.gallery || []).filter(p => p.large !== item.background?.large);
  return <>
    <header className="venture-profile-hero venture-pattern" data-initial={item.name.charAt(0)}>
      <Photo picture={item.background || cover} focus={item.focus} alt={item.name} eager />
      <div className="venture-chips"><span className="venture-logo">{item.logo ? <Photo picture={item.logo} sizes="36px" /> : item.name.charAt(0)}</span></div>
      <div className="venture-caption"><h1>{item.name}</h1><p>{item.tagline}</p></div>
    </header>
    <article className="venture-story">
      <div><p className="venture-kicker">{[item.sector, item.batch, item.stage].filter(Boolean).join(' · ')}</p>
        <h2>Our story</h2><Story text={item.story} />
        {getSafeUrl(item.website) && <a className="venture-primary" href={getSafeUrl(item.website)} target="_blank" rel="noopener noreferrer">Visit website ↗</a>}
        {['linkedin','instagram','other'].filter(k=>getSafeUrl(item.links?.[k])).map(k=><p key={k}><a href={getSafeUrl(item.links[k])}>{{linkedin:'LinkedIn',instagram:'Instagram',other:'Other link'}[k]}</a></p>)}
      </div>
      {item.founders?.length > 0 && <section><h2>Founders</h2>{item.founders.map((f,i)=><div className="venture-founder" key={i}>
        <Photo picture={f.photo} alt={f.name} sizes="56px" /><div><strong>{f.name}</strong><p>{[f.role,f.year,f.department].filter(Boolean).join(' · ')}</p>
        {getSafeUrl(f.linkedin) && <a href={getSafeUrl(f.linkedin)}>LinkedIn</a>}</div></div>)}</section>}
      {item.achievements?.some(Boolean) && <section><h2>Achievements</h2><ul>{item.achievements.filter(Boolean).map((line,i)=><li key={i}>{line}</li>)}</ul></section>}
      {item.socials?.some(Boolean) && <section><h2>Social links</h2>{item.socials.filter(s=>getSafeUrl(s)).map((s,i)=><p key={i}><a href={getSafeUrl(s)}>{new URL(s).hostname}</a></p>)}</section>}
      {item.team?.length > 0 && <section><h2>Team</h2><ul>{item.team.map((line,i) => <li key={i}>{line}</li>)}</ul></section>}
      {item.services?.length > 0 && <section className="venture-full"><h2>What we do</h2><ul className="venture-services">{item.services.map((line,i) => <li key={i}>{line}</li>)}</ul></section>}
    </article>
    {gallery.length > 0 && <section className="venture-gallery"><h2>Gallery</h2>{gallery.map(p => <Photo key={p.large} picture={p} alt={item.name + ' gallery'} sizes="300px" />)}</section>}
  </>;
}

function Story({ text }) {
  // A small Markdown subset, rendered through React text nodes without raw HTML.
  const inline = line => line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((s,i) =>
    s.startsWith('**') ? <strong key={i}>{s.slice(2,-2)}</strong> : s.startsWith('*') && s.endsWith('*') ? <em key={i}>{s.slice(1,-1)}</em> : s);
  return String(text || '').split(/\n\s*\n/).map((block,i)=>{
    if (block.startsWith('## ')) return <h3 key={i}>{inline(block.slice(3))}</h3>;
    if (block.startsWith('- ')) return <ul key={i}>{block.split('\n').map((line,j)=><li key={j}>{inline(line.replace(/^- /,''))}</li>)}</ul>;
    return <p key={i}>{inline(block)}</p>;
  });
}

function Listings({ items, directory }) {
  const [term,setTerm] = useState(''), [sector,setSector] = useState(''), [batch,setBatch] = useState('');
  const [ref, arrived] = useArrival();
  const options = key => [...new Set(items.map(s=>s[key]).filter(Boolean))].sort();
  const list = directory ? items.filter(s=>(!sector || s.sector===sector) && (!batch || s.batch===batch) &&
    [s.name,s.tagline,...s.founders.map(f=>f.name)].join(' ').toLowerCase().includes(term.toLowerCase().trim())) : items.filter(s=>s.featured);
  return <section className="venture-list" id={directory?'all-startups':'featured-startups'} tabIndex={-1}><SectionTitle>{directory ? 'All startups' : 'Featured startups'}</SectionTitle>
    {directory && <div className="venture-filters"><label>Search<input type="search" value={term} placeholder="Name, tagline or founder" onChange={e=>setTerm(e.target.value)} /></label>
      <label>Batch<select value={batch} onChange={e=>setBatch(e.target.value)}><option value="">All batches</option>{options('batch').reverse().map(b=><option key={b}>{b}</option>)}</select></label>
      <div className="venture-sectors" role="group" aria-label="Sector">{['',...options('sector')].map(s=><button type="button" key={s} aria-pressed={s===sector} onClick={()=>setSector(s)}>{s || 'All'}</button>)}</div></div>}
    <div className="venture-grid" ref={ref} data-arrived={arrived}>{list.map((s,i)=><div className="venture-entry" key={s.id} style={{'--order':i}}><StartupCard item={s}/></div>)}</div>
    {!list.length && <p>{directory ? 'No startups match your search' : 'No featured startups yet.'}</p>}</section>;
}

export default function StartupPages({ directory = false, about = false }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let sequence = 0;
    async function refresh() {
      const request = ++sequence;
      try {
        const result = await readDirectory();
        if (active && request === sequence) { setData(result); setError(''); }
      } catch (err) { if (active && request === sequence) setError(err.message); }
    }
    refresh();
    const visible = () => { if (!document.hidden) refresh(); };
    const timer = setInterval(visible, 30000);
    document.addEventListener('visibilitychange', visible);
    return () => { active = false; clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, []);
  const item = data?.startups.find(s => s.slug === id || s.id === id);
  const site = useRef(null);
  useEffect(() => {
    const root = site.current;
    const sync = () => root.toggleAttribute('data-paused',document.hidden);
    sync(); document.addEventListener('visibilitychange',sync);
    const scroll = () => {
      if (!document.hidden && matchMedia('(min-width:768px) and (prefers-reduced-motion:no-preference)').matches)
        root.style.setProperty('--parallax',Math.min(scrollY*.4,64)+'px');
    };
    window.addEventListener('scroll',scroll,{passive:true}); scroll();
    return () => { window.removeEventListener('scroll',scroll); document.removeEventListener('visibilitychange',sync); };
  }, []);
  const title = (id ? item?.name || 'Startup profile' : directory ? 'Startup directory' : about ? 'About the showcase' : 'Entrepreneurship and Startups') + ' | EDC BBIT';
  useEffect(() => {
    const previous = document.title; document.title = title;
    const description = item?.tagline || (about ? data?.about : directory ? 'Explore successful EDC BBIT startups by sector, batch and founder.' : 'Discover the student ventures at Budge Budge Institute of Technology.');
    const updates = { 'og:title': title, 'og:description': description, description, 'og:url': location.href.split(/[?#]/)[0], 'og:image': new URL(getSafeUrl(item?.background?.large || 'assets/startups/campus.jpg',true),location.origin).href };
    const cleanup = [];
    for (const [key,value] of Object.entries(updates)) {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      const existing = document.querySelector('meta['+attr+'="'+key+'"]');
      const tag = existing || document.createElement('meta'), old = tag.content;
      tag.setAttribute(attr,key); tag.content = value || ''; if (!existing) document.head.append(tag);
      cleanup.push(()=>{ if (existing) tag.content=old; else tag.remove(); });
    }
    return () => { document.title=previous; cleanup.forEach(fn=>fn()); };
  }, [title,item?.tagline,item?.background?.large,about,data?.about,directory]);
  return <main className="venture-site" ref={site}><div className="venture-shell">
    <nav aria-label="Entrepreneurship and Startups" className="venture-nav"><Link className="venture-brand" to="/startups"><img width="42" height="42" alt="" src={assetUrl('assets/images/edc-cell-logo.jpg')} loading="lazy" /><span>Entrepreneurship and Startups<small>EDC BBIT</small></span></Link>
      <div><NavLink end to="/startups">Home</NavLink><NavLink to="/startups/directory">Directory</NavLink><NavLink to="/startups/about">About</NavLink><Link className="venture-secondary" to="/">Back to EDC BBIT</Link></div></nav>
    {error && <p role="alert">{error}</p>}
    {about ? <article className="venture-about"><h1>About Entrepreneurship &amp; Startups</h1><p>{data?.about}</p></article> : id ? (item ? <><Profile item={item} cover={data.pictures.cover} /><Link className="venture-secondary" to="/startups/directory">Back to all startups</Link></> : <p>{data ? 'Startup unavailable.' : 'Loading startup…'}</p>) : <>
      <header className={'venture-banner venture-placeholder ' + (directory ? 'is-directory' : 'is-home')}>
        <Photo picture={data?.pictures[directory ? 'directory' : 'home']} eager />
        {directory ? <div><h1>Startup directory</h1></div> : <div className="venture-glass">
          <span className="venture-eyebrow">Entrepreneurship Development Cell</span><h1>Entrepreneurship and Startups</h1>
          <p>Meet the founders building at BBIT.</p><a className="venture-primary" href="#all-startups" onClick={event=>{
            const list=document.getElementById('all-startups');
            if (list) { event.preventDefault(); list.focus({preventScroll:true}); list.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); }
          }}>Explore startups</a>
        </div>}
      </header>
      {!directory && data && <><Counters items={data.startups} /><Listings items={data.startups} /></>}
      <Listings items={data?.startups || []} directory />
      {!directory && data && <article className="venture-about"><h2>About</h2><p>{data.about}</p></article>}
    </>}
    <footer className="venture-foot"><strong>© EDC BBIT, Budge Budge Institute of Technology</strong><nav aria-label="Startup footer"><Link to="/startups/directory">Directory</Link><Link to="/startups/about">About</Link><Link to="/">EDC BBIT</Link></nav></footer>
  </div></main>;
}
