import { rpc } from '@/lib/server/db';
import { body, json, token } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

/** The team workspace. What a person may read or change is decided in the database (supabase/workspace*.sql). */
export async function GET(req: Request) {
  const t = await token();
  if (!t) return json({ error: 'login' }, 401);
  const q = new URL(req.url).searchParams, kind = q.get('kind'), id = q.get('id') || '0';
  try {
    if (kind && (!/^(task|doc|log|plog)$/.test(kind) || !/^\d{1,15}$/.test(id))) return json({ error: 'bad request' }, 400);
    const d = kind ? await rpc<{ error?: string } | null>('team_get', { p_token: t, p_kind: kind, p_id: Number(id) }) : await rpc<{ error?: string } | null>('team_data', { p_token: t });
    return d ? json(d, d.error ? 404 : 200) : json({ error: 'login' }, 401);
  } catch (e) { console.error('team', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}

export async function POST(req: Request) {
  const b = await body(req), t = await token();
  if (!b || typeof b.kind !== 'string') return json({ error: 'bad request' }, 400);
  if (!t) return json({ error: 'login' }, 401);
  try {
    const r = await rpc<{ error?: string } | null>('team_do', { p_token: t, p_kind: b.kind, p: b.data && typeof b.data === 'object' ? b.data : {} });
    return r ? json(r, r.error ? 409 : 200) : json({ error: 'login' }, 401);
  } catch (e) { console.error('team', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
