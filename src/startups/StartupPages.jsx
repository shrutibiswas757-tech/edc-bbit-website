import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSafeUrl } from '../lib/url';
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
  return <Link className="venture-card" to={'/startups/' + encodeURIComponent(item.id)}>
    <span className="venture-card-art venture-pattern" data-initial={item.name.charAt(0)}>
      <Photo picture={item.background} focus={item.focus} sizes="(max-width: 599px) 48vw, (max-width: 999px) 31vw, 280px" />
    </span>
    <span className="venture-chips">
      <span className="venture-logo">{item.logo ? <Photo picture={item.logo} sizes="36px" /> : item.name.charAt(0)}</span>
      {item.batch && <span className="venture-batch">{item.batch}</span>}
    </span>
    <span className="venture-caption"><strong>{item.name}</strong><small>{item.tagline}</small>
      {item.sector && <span>{item.sector}</span>}</span>
  </Link>;
}

function Profile({ item }) {
  const gallery = (item.gallery || []).filter(p => p.large !== item.background?.large);
  return <>
    <header className="venture-profile-hero venture-pattern" data-initial={item.name.charAt(0)}>
      <Photo picture={item.background} focus={item.focus} alt={item.name} eager />
      <div className="venture-chips"><span className="venture-logo">{item.logo ? <Photo picture={item.logo} sizes="36px" /> : item.name.charAt(0)}</span></div>
      <div className="venture-caption"><h1>{item.name}</h1><p>{item.tagline}</p></div>
    </header>
    <article className="venture-story">
      <div><p className="venture-kicker">{[item.sector, item.batch].filter(Boolean).join(' · ')}</p>
        <h2>Our story</h2><p>{item.story}</p>
        {getSafeUrl(item.website) && <a className="venture-primary" href={getSafeUrl(item.website)} target="_blank" rel="noopener noreferrer">Visit website ↗</a>}
      </div>
      {item.team?.length > 0 && <section><h2>Team</h2><ul>{item.team.map((line,i) => <li key={i}>{line}</li>)}</ul></section>}
      {item.services?.length > 0 && <section className="venture-full"><h2>What we do</h2><ul className="venture-services">{item.services.map((line,i) => <li key={i}>{line}</li>)}</ul></section>}
    </article>
    {gallery.length > 0 && <section className="venture-gallery"><h2>Gallery</h2>{gallery.map(p => <Photo key={p.large} picture={p} alt={item.name + ' gallery'} sizes="300px" />)}</section>}
  </>;
}

export default function StartupPages({ directory = false }) {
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
  const item = data?.startups.find(s => s.id === id);
  return <main className="venture-site"><div className="venture-shell">
    <nav aria-label="Startup navigation" className="venture-nav"><Link className="venture-brand" to="/startups">EDC BBIT <span>/ Startups</span></Link>
      <div><Link to="/startups/directory">Directory</Link><Link className="venture-secondary" to="/">Back to EDC BBIT</Link></div></nav>
    {error && <p role="alert">{error}</p>}
    {id ? (item ? <Profile item={item} /> : <p>{data ? 'Startup unavailable.' : 'Loading startup…'}</p>) : <>
      <header className={'venture-banner venture-placeholder ' + (directory ? 'is-directory' : 'is-home')}>
        <Photo picture={data?.pictures[directory ? 'directory' : 'home']} eager />
        {directory ? <div><h1>Startup directory</h1></div> : <div className="venture-glass">
          <span className="venture-eyebrow">EDC BBIT</span><h1>Campus startups</h1>
          <p>Meet the founders building at BBIT.</p><Link className="venture-primary" to="/startups/directory">Explore startups</Link>
        </div>}
      </header>
      <section className="venture-list"><h2>{directory ? 'All startups' : 'Featured startups'}</h2>
        <div className="venture-grid">{data?.startups.map(s => <StartupCard key={s.id} item={s} />)}</div>
        {data?.startups.length === 0 && <p>No published startups yet.</p>}
      </section>
    </>}
  </div></main>;
}
