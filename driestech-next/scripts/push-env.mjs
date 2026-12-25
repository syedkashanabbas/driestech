// Copies the server settings from .env.local to the live site on Vercel (Production).
// Run it yourself:  npm run env:live      Only look, send nothing:  npm run env:live -- --check
// Values go to the Vercel CLI through stdin and are never printed.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const NAMES = ['GEMINI_API_KEY', 'SUPABASE_URL', 'SUPABASE_KEY', 'SITE_SECRET'];
const OPTIONAL = ['NEXT_PUBLIC_WEB3FORMS_KEY'];
const TARGET = '--project driestech --scope syedkashanzikras-projects';

const env = {};
for (const line of fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
}

const missing = NAMES.filter((n) => !env[n]);
if (missing.length) {
  console.error('Missing in .env.local: ' + missing.join(', '));
  process.exit(1);
}
const names = [...NAMES, ...OPTIONAL.filter((n) => env[n])];
if (process.argv.includes('--check')) {
  console.log('Ready to send: ' + names.join(', '));
  process.exit(0);
}

let failed = 0;
for (const name of names) {
  const kind = name.startsWith('NEXT_PUBLIC_') ? '--no-sensitive' : '--sensitive';
  const r = spawnSync(`vercel env add ${name} --environment production ${kind} --force --yes ${TARGET}`, {
    shell: true,
    input: env[name],
    encoding: 'utf8',
  });
  const ok = r.status === 0;
  if (!ok) failed++;
  console.log(`${ok ? 'Saved ' : 'FAILED'} ${name}`);
  if (!ok) console.log((r.stderr || r.stdout || '').replaceAll(env[name], '[hidden]').trim());
}
console.log(failed ? `${failed} not saved.` : 'All saved. The live site uses them after the next deploy.');
process.exit(failed ? 1 : 0);
