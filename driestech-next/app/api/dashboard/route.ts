import { rpc } from '@/lib/server/db';
import { body, json, token } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const t = await token();
  if (!t) return json({ error: 'login' }, 401);
  try { const d = await rpc('admin_data', { p_token: t }); return d ? json(d) : json({ error: 'login' }, 401); }
  catch (e) { console.error('dashboard', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}

export async function POST(req: Request) {
  const b = await body(req), t = await token();
  if (!b || typeof b.kind !== 'string') return json({ error: 'bad request' }, 400);
  if (!t) return json({ error: 'login' }, 401);
  try {
    const r = await rpc<{ error?: string } | null>('admin_update', { p_token: t, p_kind: b.kind, p: b.data || {} });
    return r ? json(r, r.error ? 409 : 200) : json({ error: 'login' }, 401);
  } catch (e) { console.error('dashboard', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
