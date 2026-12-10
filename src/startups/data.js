import { supabase } from '../lib/supabase';
import { getSafeUrl } from '../lib/url';

const emptyFields = () => ({
  successful: false, featured: false, slug: '', founders: [], socials: [], achievements: [], stage: '',
  name: '', tagline: '', batch: '', sector: '', story: '', website: '',
  links: { website:'', linkedin:'', instagram:'', other:'' },
  team: [], services: [], gallery: [], background: null, logo: null, focus: { x: 50, y: 40 }, published: false,
});
export const blankStartup = () => ({...emptyFields(),id:crypto.randomUUID()});

export const defaultAbout = 'The Entrepreneurship Development Cell at Budge Budge Institute of Technology supports student founders through mentorship, workshops and opportunities to showcase their work.';
const campus = { large: 'assets/startups/campus.jpg', width: 943, height: 410 };
export const slugify = name => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export async function readDirectory(admin = false) {
  const initial = { startups: [], pictures: { home: null, directory: campus, cover: campus }, about: defaultAbout };
  if (!supabase && !admin) return initial;
  if (!supabase) throw new Error('Configure Supabase to save startup content.');
  let query = supabase.from('startup_directory').select('*').order('id');
  if (!admin) query = query.eq('published', true).or('id.in.(@home,@directory,@cover,@about),content->>successful.eq.true');
  const { data, error } = await query;
  if (error) {
    if (!admin && ['PGRST205', '42P01'].includes(error.code)) return initial;
    throw error;
  }
  const pictures = { ...initial.pictures };
  let about = defaultAbout;
  const startups = [];
  for (const { id, content, published, created_at, updated_at } of data) {
    if (id === '@about') about = content.text || defaultAbout;
    else if (id.startsWith('@')) pictures[id.slice(1)] = content.picture;
    else {
      const item = { ...emptyFields(), slug: id, ...content, id, published, created_at, updated_at };
      item.story = content.description ?? content.story ?? '';
      item.background = content.coverImage || content.background || null;
      item.links = { ...emptyFields().links, website:content.website || '', ...content.links };
      item.website = item.links.website;
      if (!/^\d{4}-\d{4}$/.test(item.batch) || item.batch.slice(0,4)>=item.batch.slice(5)) item.batch='';
      if (admin || (published && item.successful === true)) startups.push(item);
    }
  }
  return { startups, pictures, about };
}

export async function deleteStartups(ids) {
  const { error } = await supabase.from('startup_directory').delete().in('id', ids);
  if (error) throw error;
}

export async function saveRows(rows) {
  const { error } = await supabase.from('startup_directory').upsert(rows);
  if (error) throw error;
}

export function startupRow({ id, published, created_at, updated_at, ...content }, occupied = new Set()) {
  if (!content.name.trim()) throw new Error('Enter a startup name.');
  if (published && !content.background?.large) throw new Error('Choose a background picture before publishing.');
  if (content.website && !getSafeUrl(content.website)) throw new Error('Enter an HTTP or HTTPS website address.');
  content.links = {...content.links, website:content.website};
  if (Object.values(content.links).some(s=>s && !getSafeUrl(s))) throw new Error('All startup links must be HTTP or HTTPS URLs.');
  content.description = content.story;
  content.coverImage = content.background;
  content.status = published ? 'published' : 'draft';
  if (!content.slug) {
    const base = slugify(content.name) || id;
    content.slug = base;
    for (let n=2; occupied.has(content.slug) || ['directory','about'].includes(content.slug); n++) content.slug = base+'-'+n;
  }
  if (occupied.has(content.slug)) throw new Error('This URL slug is already used.');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(content.slug) || ['directory','about'].includes(content.slug)) throw new Error('Choose a unique URL slug using letters, numbers and hyphens.');
  if (content.batch && (!/^\d{4}-\d{4}$/.test(content.batch) || content.batch.slice(0,4)>=content.batch.slice(5))) throw new Error('Enter a batch with a later four-digit end year.');
  if (content.founders.some(f => !f.name.trim() || (f.linkedin && !getSafeUrl(f.linkedin)))) throw new Error('Each founder needs a name and a valid profile URL if supplied.');
  content.socials = content.socials.map(s=>s.trim()).filter(Boolean);
  if (content.socials.some(s=>!getSafeUrl(s))) throw new Error('Social links must be HTTP or HTTPS URLs.');
  return { id, published, content };
}
