import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Pre-render landing-page metadata for static hosts and crawlers without JavaScript.
const pages = [
  ['startups', 'Entrepreneurship and Startups', 'Discover EDC BBIT student ventures, founders and achievements.'],
  ['startups/directory', 'Startup directory', 'Find successful BBIT startups by founder, sector and academic batch.'],
  ['startups/about', 'About the showcase', 'How EDC BBIT supports student entrepreneurship.'],
];
const origin = process.env.PUBLIC_SITE_URL || (process.env.GITHUB_ACTIONS
  ? 'https://shrutibiswas757-tech.github.io/edc-bbit-website/' : 'https://edc-bbit-website.vercel.app/');
const url = path => new URL(path,origin.replace(/\/?$/,'/')).href;
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const base = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/,'').replace(/\/rest\/v1$/,'');
const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
const profiles = [];
if (base && key) {
  try {
    const response = await fetch(base+'/rest/v1/startup_directory?select=id,content&published=eq.true&content->>successful=eq.true', {headers:{apikey:key},signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('HTTP '+response.status);
    for (const {id,content} of await response.json()) {
      if (id.startsWith('@') || content.successful !== true) continue;
      const slug=content.slug || id;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) continue;
      profiles.push('startups/'+slug);
    }
  } catch (e) { console.warn('Startup sitemap includes the public navigation pages only:',e.message); }
}
const shell = await readFile('dist/index.html','utf8');
for (const [path,name,description] of pages) {
  const title=escape(name+' | EDC BBIT');
  const html=shell.replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>')
    .replace(/(<meta\s+(?:name="description"|property="og:description")\s+content=")[^"]*/g,'$1'+escape(description))
    .replace(/(<meta property="og:title" content=")[^"]*/,'$1'+title)
    .replace(/(<meta property="og:image" content=")[^"]*/,'$1'+escape(url('assets/startups/campus.jpg')))
    .replace('</head>','<meta property="og:url" content="'+escape(url(path))+'" /></head>');
  await mkdir(join('dist',path),{recursive:true});
  await writeFile(join('dist',path,'index.html'),html);
}
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
  [...pages.map(p=>p[0]),...profiles].map(path=>'<url><loc>'+escape(url(path))+'</loc></url>').join('')+'</urlset>');
