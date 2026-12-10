import { supabase } from '../lib/supabase';
import { getSafeUrl } from '../lib/url';

const mark = { small: 'assets/startups/fsl-ecampus-180.webp', smallWidth: 180, large: 'assets/startups/fsl-ecampus-512.webp', width: 512, height: 512 };
const teamPhoto = { small: 'assets/startups/fsl-640.webp', smallWidth: 640, large: 'assets/startups/fsl-1600.webp', width: 1600, height: 900 };
export const fsl = {
  id: 'fsl', name: 'FSL – Firewall Security Lab', batch: '', sector: 'Software & cybersecurity',
  tagline: 'Empowering Institutions Through Technology & Innovation.',
  website: 'https://hms.bbit-campus.cloud/login',
  story: 'FSL uses technology to solve real-world problems, digitise institutions and develop practical software products.',
  services: [
    'Software Development — Custom software for colleges, institutions and businesses.',
    'Web Development — Modern, responsive websites and web applications.',
    'Campus Automation — Digital systems for manual campus processes.',
    'Facility Management System (FMS) — Tools for campus facilities and maintenance.',
    'Student Project Platform — FSL Code Arena lets students submit and showcase projects.',
    'Cybersecurity Solutions — Digital protection and security awareness.',
    'UI/UX & Product Design — Modern, user-friendly digital experiences.',
    'Digital Innovation — Turning new ideas into working software products.',
  ],
  team: ['CEO — Iqramul', 'COO — Wasif', 'CFO — Safdar', 'CTO — Ankit', 'CMO — Mustaan Ali'],
  background: teamPhoto,
  focus: { x: 50, y: 40 }, logo: mark, gallery: [teamPhoto, mark], published: true,
};

export const blankStartup = () => ({
  id: crypto.randomUUID(), name: '', tagline: '', batch: '', sector: '', story: '', website: '',
  team: [], services: [], gallery: [], background: null, logo: null, focus: { x: 50, y: 40 }, published: false,
});

export async function readDirectory(admin = false) {
  const initial = { startups: [fsl], pictures: {} };
  if (!supabase && !admin) return initial;
  if (!supabase) throw new Error('Configure Supabase to save startup content.');
  let query = supabase.from('startup_directory').select('id,content,published').order('id');
  if (!admin) query = query.eq('published', true);
  const { data, error } = await query;
  if (error) {
    if (!admin && ['PGRST205', '42P01'].includes(error.code)) return initial;
    throw error;
  }
  const pictures = {};
  const startups = [];
  for (const { id, content, published } of data) {
    if (id === '@home' || id === '@directory') pictures[id.slice(1)] = content.picture;
    else startups.push({ ...(id === 'fsl' ? fsl : {}), ...content, id, published });
  }
  return { startups, pictures };
}

export async function saveRows(rows) {
  const { error } = await supabase.from('startup_directory').upsert(rows);
  if (error) throw error;
}

export function startupRow({ id, published, ...content }) {
  if (!content.name.trim()) throw new Error('Enter a startup name.');
  if (published && !content.background?.large) throw new Error('Choose a background picture before publishing.');
  if (content.website && !getSafeUrl(content.website)) throw new Error('Enter an HTTP or HTTPS website address.');
  return { id, published, content };
}
