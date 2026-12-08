// Local-only Supabase stand-in for previewing the admin portal without real credentials.
// Implements just the handful of Auth + PostgREST endpoints the site calls.
// Start it, point VITE_SUPABASE_URL at it, and sign in with any email/password.
import { createServer } from 'node:http';

const port = Number(process.argv[2] || 54321);
const store = new Map(); // site_content key -> value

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
  access_token: 'preview-access-token',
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

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        resolve(null);
      }
    });
  });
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
  if (path === '/auth/v1/user') return send(res, 200, user);
  if (path === '/auth/v1/logout') return send(res, 204);
  if (path.startsWith('/auth/v1/')) return send(res, 200, {});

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
    const body = await readBody(req);
    const rows = Array.isArray(body) ? body : [body];
    for (const row of rows) {
      if (row && row.key) store.set(row.key, row.value);
    }
    return send(res, 201, rows);
  }

  if (req.method === 'GET') return send(res, 200, []);
  return send(res, 201, []);
}).listen(port, () => {
  console.log(`Mock Supabase for preview on http://localhost:${port}`);
});
