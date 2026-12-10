import { supabase } from '../lib/supabase';
import { getSafeUrl, validateWebUrl } from '../lib/url';

const mark = {
  small: 'assets/startups/fsl-ecampus-180.webp',
  smallWidth: 180,
  large: 'assets/startups/fsl-ecampus-512.webp',
  width: 512,
  height: 512,
};

const teamPhoto = {
  small: 'assets/startups/fsl-640.webp',
  smallWidth: 640,
  large: 'assets/startups/fsl-1600.webp',
  width: 1600,
  height: 900,
};

export const STARTUP_STAGES = [
  'Ideation',
  'Prototype / MVP',
  'Beta / Pilot',
  'Early Traction',
  'Revenue-Generating',
  'Scaling',
];

export const DEFAULT_STARTUP_SETTINGS = {
  hero: 'Meet the student founders and campus ventures supported by EDC BBIT — turning bold campus ideas into real products and startups.',
  about: 'The Entrepreneurship Development Cell (EDC) at Budge Budge Institute of Technology supports student entrepreneurs from early ideation and hackathons to prototyping, mentorship, and campus venture launches.',
  sectors: [
    'Software & cybersecurity',
    'EdTech',
    'HealthTech',
    'FinTech',
    'CleanTech',
    'AI & Robotics',
    'E-Commerce',
  ],
  batches: ['2021-2025', '2022-2026', '2023-2027', '2024-2028'],
};

export const fsl = {
  id: 'fsl',
  name: 'FSL – Firewall Security Lab',
  batch: '',
  sector: 'Software & cybersecurity',
  tagline: 'Empowering Institutions Through Technology & Innovation.',
  website: 'https://hms.bbit-campus.cloud/login',
  story: 'FSL uses technology to solve real-world problems, digitise institutions and develop practical software products.',
  description: 'FSL uses technology to solve real-world problems, digitise institutions and develop practical software products.',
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
  founders: [
    { id: 'fsl-ceo', name: 'Iqramul', role: 'CEO', batch: '', linkedin: '', photo: null },
    { id: 'fsl-coo', name: 'Wasif', role: 'COO', batch: '', linkedin: '', photo: null },
    { id: 'fsl-cfo', name: 'Safdar', role: 'CFO', batch: '', linkedin: '', photo: null },
    { id: 'fsl-cto', name: 'Ankit', role: 'CTO', batch: '', linkedin: '', photo: null },
    { id: 'fsl-cmo', name: 'Mustaan Ali', role: 'CMO', batch: '', linkedin: '', photo: null },
  ],
  background: teamPhoto,
  focus: { x: 50, y: 40 },
  logo: mark,
  gallery: [teamPhoto, mark],
  stage: '',
  year: '',
  socialLinks: {
    linkedin: '',
    instagram: '',
    twitter: '',
    github: '',
    youtube: '',
  },
  achievements: [],
  featured: true,
  published: true,
};

export const blankFounder = () => ({
  id: `founder-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`,
  name: '',
  role: '',
  batch: '',
  linkedin: '',
  photo: null,
});

export const blankStartup = () => ({
  id: crypto.randomUUID ? crypto.randomUUID() : `startup-${Date.now().toString(36)}`,
  name: '',
  tagline: '',
  description: '',
  sector: '',
  batch: '',
  stage: '',
  year: '',
  website: '',
  socialLinks: {
    linkedin: '',
    instagram: '',
    twitter: '',
    github: '',
    youtube: '',
  },
  achievements: [],
  services: [],
  founders: [],
  gallery: [],
  background: null,
  logo: null,
  focus: { x: 50, y: 40 },
  featured: false,
  published: false,
  createdAt: new Date().toISOString(),
});

function clampPercent(value, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(100, Math.max(0, Math.round(num)));
}

export function normalizePicture(picture) {
  if (!picture) return null;
  if (typeof picture === 'string') {
    const safe = getSafeUrl(picture, true);
    return safe ? { large: picture.trim() } : null;
  }
  if (typeof picture === 'object' && typeof picture.large === 'string' && picture.large.trim()) {
    return {
      ...picture,
      large: picture.large.trim(),
      small: typeof picture.small === 'string' ? picture.small.trim() : undefined,
    };
  }
  return null;
}

function parseLegacyTeamLine(line, index) {
  const text = String(line || '').trim();
  if (!text) return null;
  const parts = text.split(/\s*[—–-]\s*/);
  if (parts.length >= 2 && parts[0].length <= 32) {
    return {
      id: `team-${index}`,
      name: parts.slice(1).join(' — ').trim(),
      role: parts[0].trim(),
      batch: '',
      linkedin: '',
      photo: null,
    };
  }
  return {
    id: `team-${index}`,
    name: text,
    role: '',
    batch: '',
    linkedin: '',
    photo: null,
  };
}

export function normalizeFounder(entry, index = 0) {
  if (!entry) return null;
  if (typeof entry === 'string') return parseLegacyTeamLine(entry, index);
  const name = String(entry.name || '').trim();
  const role = String(entry.role || '').trim();
  const batch = String(entry.batch || '').trim();
  const linkedin = String(entry.linkedin || '').trim();
  const photo = normalizePicture(entry.photo);
  if (!name && !role && !batch && !linkedin && !photo) return null;
  return {
    id: entry.id || `founder-${index}`,
    name,
    role,
    batch,
    linkedin,
    photo,
  };
}

export function normalizeStartup(row) {
  const id = String(row?.id || '').trim();
  const rawContent = row?.content && typeof row.content === 'object' ? row.content : row || {};
  const needsFslBase = id === 'fsl' && !String(rawContent.name || '').trim();
  const merged = needsFslBase ? { ...fsl, ...rawContent } : rawContent;

  const foundersSource = Array.isArray(merged.founders)
    ? merged.founders
    : Array.isArray(merged.team)
      ? merged.team
      : [];

  const founders = foundersSource.map(normalizeFounder).filter(Boolean);
  const description = String(merged.description ?? merged.story ?? '').trim();
  const social = merged.socialLinks && typeof merged.socialLinks === 'object' ? merged.socialLinks : {};

  return {
    id,
    name: String(merged.name || '').trim(),
    tagline: String(merged.tagline || '').trim(),
    description,
    story: description,
    sector: String(merged.sector || '').trim(),
    batch: String(merged.batch || '').trim(),
    stage: String(merged.stage || '').trim(),
    year: String(merged.year || '').trim(),
    website: String(merged.website || '').trim(),
    socialLinks: {
      linkedin: String(social.linkedin || '').trim(),
      instagram: String(social.instagram || '').trim(),
      twitter: String(social.twitter || '').trim(),
      github: String(social.github || '').trim(),
      youtube: String(social.youtube || '').trim(),
    },
    achievements: Array.isArray(merged.achievements)
      ? merged.achievements.map((a) => String(a || '').trim()).filter(Boolean)
      : [],
    services: Array.isArray(merged.services)
      ? merged.services.map((s) => String(s || '').trim()).filter(Boolean)
      : [],
    founders,
    background: normalizePicture(merged.background),
    logo: normalizePicture(merged.logo),
    gallery: Array.isArray(merged.gallery)
      ? merged.gallery.map(normalizePicture).filter(Boolean)
      : [],
    focus: {
      x: clampPercent(merged.focus?.x, 50),
      y: clampPercent(merged.focus?.y, 40),
    },
    featured: Boolean(merged.featured ?? merged.feat ?? false),
    published: typeof row?.published === 'boolean' ? row.published : Boolean(merged.published),
    sample: Boolean(merged.sample),
    createdAt: String(merged.createdAt || ''),
    updatedAt: String(merged.updatedAt || ''),
  };
}

export function normalizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const cleanList = (arr, fallback) => {
    if (!Array.isArray(arr)) return [...fallback];
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const text = String(item || '').trim();
      if (!text) continue;
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(text);
    }
    return out;
  };

  return {
    hero: typeof s.hero === 'string' && s.hero.trim() ? s.hero : DEFAULT_STARTUP_SETTINGS.hero,
    about: typeof s.about === 'string' && s.about.trim() ? s.about : DEFAULT_STARTUP_SETTINGS.about,
    sectors: cleanList(s.sectors, DEFAULT_STARTUP_SETTINGS.sectors),
    batches: cleanList(s.batches, DEFAULT_STARTUP_SETTINGS.batches),
  };
}

export function getFounderNames(startup) {
  if (!startup) return [];
  const names = (startup.founders || [])
    .map((f) => String(f?.name || '').trim())
    .filter(Boolean);
  if (names.length > 0) return names;
  return (startup.team || [])
    .map((line) => parseLegacyTeamLine(line, 0)?.name || '')
    .filter(Boolean);
}

export async function requireStartupAdmin() {
  if (!supabase) {
    throw new Error('Configure Supabase to manage startup content.');
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const user = data?.session?.user;
  if (!user || user.app_metadata?.role !== 'admin') {
    throw new Error('Administrator sign-in is required to modify startups.');
  }
  return user;
}

export async function readDirectory(admin = false) {
  const initial = {
    startups: [normalizeStartup({ id: 'fsl', published: true, content: fsl })],
    pictures: {},
    settings: { ...DEFAULT_STARTUP_SETTINGS },
  };

  if (!supabase && !admin) return initial;
  if (!supabase) throw new Error('Configure Supabase to save startup content.');

  let query = supabase
    .from('startup_directory')
    .select('id,content,published')
    .order('id');
  if (!admin) query = query.eq('published', true);

  const { data, error } = await query;
  if (error) {
    if (!admin && ['PGRST205', '42P01'].includes(error.code)) return initial;
    throw error;
  }

  if (!data || (data.length === 0 && !admin)) {
    return initial;
  }

  const pictures = {};
  let settings = { ...DEFAULT_STARTUP_SETTINGS };
  const startups = [];

  for (const row of data) {
    if (row.id === '@home' || row.id === '@directory') {
      pictures[row.id.slice(1)] = normalizePicture(row.content?.picture);
    } else if (row.id === '@settings') {
      settings = normalizeSettings(row.content);
    } else if (!row.id.startsWith('@')) {
      startups.push(normalizeStartup(row));
    }
  }

  // Keep featured / FSL stable ordering, newest custom entries follow
  startups.sort((a, b) => {
    if (a.id === 'fsl' && b.id !== 'fsl') return -1;
    if (b.id === 'fsl' && a.id !== 'fsl') return 1;
    return (b.createdAt || '').localeCompare(a.createdAt || '') || a.name.localeCompare(b.name);
  });

  return { startups, pictures, settings };
}

export function startupRow(startup) {
  const name = String(startup?.name || '').trim();
  if (!name) throw new Error('Enter a startup name.');

  const website = String(startup.website || '').trim();
  if (website) validateWebUrl(website, 'Website URL');

  const socialLinks = {};
  const socialLabels = {
    linkedin: 'LinkedIn URL',
    instagram: 'Instagram URL',
    twitter: 'X / Twitter URL',
    github: 'GitHub URL',
    youtube: 'YouTube URL',
  };
  for (const [key, label] of Object.entries(socialLabels)) {
    const val = String(startup.socialLinks?.[key] || '').trim();
    if (val) validateWebUrl(val, label);
    socialLinks[key] = val;
  }

  const founders = (startup.founders || [])
    .map((f, idx) => {
      const fName = String(f?.name || '').trim();
      const fRole = String(f?.role || '').trim();
      const fBatch = String(f?.batch || '').trim();
      const fLinkedin = String(f?.linkedin || '').trim();
      const fPhoto = normalizePicture(f?.photo);
      if (fLinkedin) validateWebUrl(fLinkedin, `Founder ${idx + 1} LinkedIn URL`);
      if (!fName && !fRole && !fBatch && !fLinkedin && !fPhoto) return null;
      return {
        id: f?.id || `founder-${idx}`,
        name: fName,
        role: fRole,
        batch: fBatch,
        linkedin: fLinkedin,
        photo: fPhoto,
      };
    })
    .filter(Boolean);

  const description = String(startup.description ?? startup.story ?? '').trim();

  return {
    id: startup.id || (crypto.randomUUID ? crypto.randomUUID() : `startup-${Date.now().toString(36)}`),
    published: Boolean(startup.published),
    content: {
      name,
      tagline: String(startup.tagline || '').trim(),
      description,
      story: description,
      sector: String(startup.sector || '').trim(),
      batch: String(startup.batch || '').trim(),
      stage: String(startup.stage || '').trim(),
      year: String(startup.year || '').trim(),
      website,
      socialLinks,
      achievements: (startup.achievements || []).map((a) => String(a || '').trim()).filter(Boolean),
      services: (startup.services || []).map((s) => String(s || '').trim()).filter(Boolean),
      founders,
      background: normalizePicture(startup.background),
      logo: normalizePicture(startup.logo),
      gallery: (startup.gallery || []).map(normalizePicture).filter(Boolean),
      focus: {
        x: clampPercent(startup.focus?.x, 50),
        y: clampPercent(startup.focus?.y, 40),
      },
      featured: Boolean(startup.featured),
      sample: Boolean(startup.sample),
      createdAt: startup.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };
}

export async function saveRows(rows) {
  await requireStartupAdmin();
  const { error } = await supabase.from('startup_directory').upsert(rows);
  if (error) throw error;
}

export async function saveStartup(startup) {
  const row = startupRow(startup);
  await saveRows([row]);
  return row;
}

export async function deleteStartup(id) {
  if (!id || String(id).startsWith('@')) throw new Error('Invalid startup ID.');
  await requireStartupAdmin();
  const { error } = await supabase.from('startup_directory').delete().eq('id', id);
  if (error) throw error;
}

export async function saveStartupSettings(settings) {
  const clean = normalizeSettings(settings);
  await saveRows([{ id: '@settings', published: true, content: clean }]);
  return clean;
}
