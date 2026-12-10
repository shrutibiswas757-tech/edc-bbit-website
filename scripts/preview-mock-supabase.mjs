// Local-only Supabase stand-in for previewing the admin portal without real credentials.
// Implements Auth + PostgREST + Storage endpoints the site calls, including RLS checks.
import { createServer } from 'node:http';

const port = Number(process.argv[2] || 54321);
const store = new Map(); // site_content key -> value
const startupStore = new Map(); // startup_directory id -> { id, content, published }
const storageStore = new Map(); // storage object path -> { data: Buffer, type: string }

const SEED_FSL = {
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
  background: {
    small: 'assets/startups/fsl-640.webp',
    smallWidth: 640,
    large: 'assets/startups/fsl-1600.webp',
    width: 1600,
    height: 900,
  },
  focus: { x: 50, y: 40 },
  logo: {
    small: 'assets/startups/fsl-ecampus-180.webp',
    smallWidth: 180,
    large: 'assets/startups/fsl-ecampus-512.webp',
    width: 512,
    height: 512,
  },
  gallery: [
    {
      small: 'assets/startups/fsl-640.webp',
      smallWidth: 640,
      large: 'assets/startups/fsl-1600.webp',
      width: 1600,
      height: 900,
    },
    {
      small: 'assets/startups/fsl-ecampus-180.webp',
      smallWidth: 180,
      large: 'assets/startups/fsl-ecampus-512.webp',
      width: 512,
      height: 512,
    },
  ],
  stage: '',
  year: '',
  socialLinks: {},
  achievements: [],
  featured: true,
};

startupStore.set('fsl', { id: 'fsl', published: true, content: SEED_FSL });
startupStore.set('@settings', {
  id: '@settings',
  published: true,
  content: {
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
  },
});

const ACCESS_TOKEN = 'preview-access-token';

const user = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'preview@edc.local',
  email_confirmed_at: new Date().toISOString(),
  app_metadata: { provider: 'email', providers: ['email'], role: 'admin' },
  user_metadata: { full_name: 'Preview Admin' },
  created_at: new Date().toISOString(),
};

const session = () => ({
  access_token: ACCESS_TOKEN,
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'preview-refresh-token',
  user,
});

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
  'access-control-allow-headers': '*',
  'access-control-expose-headers': 'content-range',
};

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json', ...CORS });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readRawBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

async function readJson(req) {
  const buf = await readRawBody(req);
  if (!buf.length) return null;
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    return null;
  }
}

function isAdminRequest(req) {
  const auth = req.headers.authorization || '';
  return auth === `Bearer ${ACCESS_TOKEN}`;
}

function extractMultipartFile(raw, contentType) {
  const match = String(contentType || '').match(/boundary=([^\s;]+)/i);
  if (!match) return null;
  const boundary = Buffer.from(`--${match[1].replace(/^"|"$/g, '')}`);
  const crlfcrlf = Buffer.from('\r\n\r\n');

  let pos = raw.indexOf(boundary);
  while (pos !== -1) {
    const afterBoundary = pos + boundary.length;
    if (raw.subarray(afterBoundary, afterBoundary + 2).equals(Buffer.from('--'))) break;
    const partStart = raw[afterBoundary] === 13 && raw[afterBoundary + 1] === 10
      ? afterBoundary + 2
      : afterBoundary;
    const nextBoundary = raw.indexOf(boundary, partStart);
    if (nextBoundary === -1) break;

    const sep = raw.indexOf(crlfcrlf, partStart);
    if (sep !== -1 && sep < nextBoundary) {
      const headers = raw.subarray(partStart, sep).toString('utf8');
      if (/filename=/i.test(headers) || /content-type:\s*image\//i.test(headers)) {
        let bodyEnd = nextBoundary;
        if (raw[bodyEnd - 2] === 13 && raw[bodyEnd - 1] === 10) bodyEnd -= 2;
        const ctMatch = headers.match(/content-type:\s*([^\r\n]+)/i);
        return {
          data: raw.subarray(sep + 4, bodyEnd),
          type: ctMatch ? ctMatch[1].trim() : 'image/webp',
        };
      }
    }
    pos = nextBoundary;
  }
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const path = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS);
    res.end();
    return;
  }

  console.log(req.method, path + url.search);

  // --- Auth ---
  if (path === '/auth/v1/token') return send(res, 200, session());
  if (path === '/auth/v1/user') {
    if (!isAdminRequest(req)) return send(res, 401, { message: 'Invalid JWT' });
    return send(res, 200, user);
  }
  if (path === '/auth/v1/logout') return send(res, 204);
  if (path.startsWith('/auth/v1/')) return send(res, 200, {});

  // --- Storage ---
  if (path.startsWith('/storage/v1/object/public/startup-pictures/') && req.method === 'GET') {
    const objectKey = decodeURIComponent(path.replace('/storage/v1/object/public/startup-pictures/', ''));
    const stored = storageStore.get(objectKey);
    if (!stored) {
      return send(res, 404, { error: 'not_found', message: 'Object not found' });
    }
    res.writeHead(200, { 'content-type': stored.type || 'image/webp', ...CORS });
    res.end(stored.data);
    return;
  }

  if (path.startsWith('/storage/v1/object/startup-pictures/') && (req.method === 'POST' || req.method === 'PUT')) {
    if (!isAdminRequest(req)) {
      return send(res, 403, { error: 'Unauthorized', message: 'new row violates row-level security policy' });
    }
    const objectKey = decodeURIComponent(path.replace('/storage/v1/object/startup-pictures/', ''));
    const raw = await readRawBody(req);
    const contentType = req.headers['content-type'] || '';
    let fileBuf = raw;
    let fileType = 'image/webp';
    if (contentType.includes('multipart/form-data')) {
      const extracted = extractMultipartFile(raw, contentType);
      if (extracted) {
        fileBuf = extracted.data;
        fileType = extracted.type;
      }
    }
    storageStore.set(objectKey, { data: fileBuf, type: fileType });
    return send(res, 200, { Key: `startup-pictures/${objectKey}`, Id: objectKey });
  }

  // --- PostgREST ---
  if (path.startsWith('/rest/v1/rpc/')) return send(res, 200, []);

  const table = path.replace('/rest/v1/', '');

  if (table === 'site_content') {
    if (req.method === 'GET') {
      return send(
        res,
        200,
        [...store.entries()].map(([key, value]) => ({ key, value }))
      );
    }
    if (!isAdminRequest(req)) {
      return send(res, 403, { message: 'new row violates row-level security policy' });
    }
    const body = await readJson(req);
    const rows = Array.isArray(body) ? body : [body];
    for (const row of rows) {
      if (row && row.key) store.set(row.key, row.value);
    }
    return send(res, 201, rows);
  }

  if (table === 'startup_directory') {
    const adminAuth = isAdminRequest(req);
    if (req.method === 'GET') {
      const publishedParam = url.searchParams.get('published');
      const onlyPublished = !adminAuth || publishedParam === 'eq.true';
      let rows = [...startupStore.values()];
      if (onlyPublished) rows = rows.filter((r) => r.published === true);
      rows.sort((a, b) => a.id.localeCompare(b.id));
      return send(res, 200, rows);
    }

    if (!adminAuth) {
      return send(res, 403, { code: '42501', message: 'new row violates row-level security policy for table "startup_directory"' });
    }

    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      const body = await readJson(req);
      const rows = Array.isArray(body) ? body : [body];
      for (const row of rows) {
        if (!row || !row.id) continue;
        if (!String(row.id).startsWith('@') && !String(row.content?.name || '').trim()) {
          return send(res, 400, { code: '23514', message: 'new row violates check constraint "startup_name_required"' });
        }
        startupStore.set(row.id, {
          id: row.id,
          published: Boolean(row.published),
          content: row.content || {},
        });
      }
      return send(res, 201, rows);
    }

    if (req.method === 'DELETE') {
      const idFilter = url.searchParams.get('id');
      if (idFilter && idFilter.startsWith('eq.')) {
        startupStore.delete(idFilter.slice(3));
      }
      return send(res, 200, []);
    }
  }

  if (req.method === 'GET') return send(res, 200, []);
  if (!isAdminRequest(req)) {
    return send(res, 403, { message: 'new row violates row-level security policy' });
  }
  return send(res, 201, []);
}).listen(port, () => {
  console.log(`Mock Supabase for preview on http://localhost:${port}`);
});
