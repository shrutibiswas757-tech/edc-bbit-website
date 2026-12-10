import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Serve the same Vite shell with fresh public metadata to link-preview crawlers.
// Use only the existing anonymous database role so unpublished records stay private.
const escape = text => String(text).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[c]);

export default async function handler(req,res) {
  const slug = String(req.query.slug || '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return res.status(404).end();
  res.setHeader('Cache-Control','no-store');
  let html;
  try {
    html = await readFile(join(process.cwd(),'dist/index.html'),'utf8');
  } catch {
    const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || 'edc-bbit-website.vercel.app';
    const shell = await fetch('https://'+domain+'/index.html');
    if (!shell.ok) return res.status(503).end();
    html = await shell.text();
  }
  const base = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/,'');
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  let status = 200, name = 'Startup profile', description = 'Entrepreneurship & Startups at EDC BBIT', image = 'assets/startups/campus.jpg';
  if (base && key) {
    try {
      const query = new URLSearchParams({select:'id,content',published:'eq.true','content->>successful':'eq.true',or:'(id.eq.'+slug+',content->>slug.eq.'+slug+')',limit:'1'});
      const response = await fetch(base+'/rest/v1/startup_directory?'+query,{headers:{apikey:key},signal:AbortSignal.timeout(5000)});
      if (!response.ok) throw new Error('Metadata lookup failed');
      const [record] = await response.json();
      if (record) {
        name = record.content.name || name;
        description = record.content.tagline || description;
        image = record.content.background?.large || image;
      } else { status=404; name='Startup unavailable'; }
    } catch { status=503; }
  }
  const origin = process.env.PUBLIC_SITE_URL || 'https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL || 'edc-bbit-website.vercel.app');
  const replaceMeta = (html, attr, key, value) => html.replace(new RegExp('(<meta\\s+'+attr+'="'+key+'"\\s+content=")[^"]*'),(_,prefix)=>prefix+escape(value));
  const title = name+' | EDC BBIT';
  html=html.replace(/<title>[^<]*<\/title>/,()=>'<title>'+escape(title)+'</title>');
  html=replaceMeta(html,'name','description',description);
  for (const [key,value] of [['og:title',title],['og:description',description],['og:image',new URL(image,origin).href]]) html=replaceMeta(html,'property',key,value);
  html=html.replace('</head>','<meta property="og:url" content="'+escape(new URL('/startups/'+slug,origin).href)+'"></head>');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  return res.status(status).send(html);
}
