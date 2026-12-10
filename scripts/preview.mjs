// One-command live preview of the admin portal against a local mock Supabase.
// Runs the mock backend and Vite dev server as children, so closing this stops both.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MOCK_PORT = Number(process.env.PREVIEW_MOCK_PORT || 54321);
const WEB_PORT = Number(process.env.PREVIEW_WEB_PORT || 5199);

const children = [];
function run(name, command, args, env) {
  const child = spawn(command, args, {
    cwd: root,
    shell: false,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (chunk) => process.stdout.write(`[${name}] ${chunk}`));
  child.stderr.on('data', (chunk) => process.stderr.write(`[${name}] ${chunk}`));
  child.on('exit', (code) => {
    console.log(`[${name}] exited with code ${code}`);
    shutdown();
  });
  children.push(child);
  return child;
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

run('mock', process.execPath, ['scripts/preview-mock-supabase.mjs', String(MOCK_PORT)]);

// Wait for the mock to answer before the web server starts, so the first page load is never refused.
async function waitForMock() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const res = await fetch(`http://localhost:${MOCK_PORT}/rest/v1/site_content`);
      if (res.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  console.error('Mock Supabase did not start in time.');
  shutdown();
}

await waitForMock();

// The dev server is unreliable inside a headless browser (its HMR socket is often blocked),
// so the preview serves the production bundle with the mock backend baked in.
console.log('Building the preview bundle…');
await new Promise((resolve, reject) => {
  const build = spawn('bun', ['run', 'build'], {
    cwd: root,
    shell: false,
    env: {
      ...process.env,
      VITE_SUPABASE_URL: `http://localhost:${MOCK_PORT}`,
      VITE_SUPABASE_ANON_KEY: 'preview-anon-key',
    },
    stdio: 'inherit',
  });
  build.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`build failed (${code})`))));
});

run('web', process.execPath, ['scripts/preview-server.mjs', 'dist', String(WEB_PORT)]);

console.log(`\nPreview ready at http://localhost:${WEB_PORT}/admin`);
console.log('Sign in with any email and password (admin access is granted automatically).');
