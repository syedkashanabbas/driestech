import { rpc } from '@/lib/server/db';
import { json, token } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const SHOW = /^image\/(png|jpeg|gif|webp)$/; // everything else is only ever downloaded

/** Files on a work item. The database decides who may add or read one (supabase/workspace-3.sql). */
export async function POST(req: Request) {
  const t = await token(), q = new URL(req.url).searchParams, task = q.get('task') || '', name = (q.get('name') || '').replace(/[\u0000-\u001f\\/]/g, ' ').trim().slice(0, 160), origin = req.headers.get('origin');
  if (!t) return json({ error: 'Please log in again.' }, 401);
  try { if (!origin || new URL(origin).host !== req.headers.get('host')) return json({ error: 'bad request' }, 400); } catch { return json({ error: 'bad request' }, 400); }
  if (!/^\d{1,15}$/.test(task) || !name || req.headers.get('content-type') !== 'application/octet-stream') return json({ error: 'bad request' }, 400);
  if (Number(req.headers.get('content-length')) > 3.1e6) return json({ error: 'Files can be up to 3 MB.' }, 413);
  try {
    const data = Buffer.from(await req.arrayBuffer());
    if (!data.length || data.length > 3.1e6) return json({ error: data.length ? 'Files can be up to 3 MB.' : 'This file is empty.' }, 413);
    const mime = req.headers.get('x-file-type') || '';
    const r = await rpc<{ error?: string } | null>('file_put', { p_token: t, p_task: Number(task), p_name: name, p_mime: /^[\w.+-]+\/[\w.+-]+$/.test(mime) ? mime : 'application/octet-stream', p_data: data.toString('base64') });
    return r ? json(r, r.error ? 409 : 200) : json({ error: 'Please log in again.' }, 401);
  } catch (e) { console.error('file', (e as Error).message); return json({ error: 'Could not save the file. Please try again.' }, 503); }
}

export async function GET(req: Request) {
  const t = await token(), id = new URL(req.url).searchParams.get('id') || '';
  if (!t) return json({ error: 'login' }, 401);
  if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'bad request' }, 400);
  try {
    const f = await rpc<{ error?: string; name: string; mime: string; data: string } | null>('file_get', { p_token: t, p_id: id });
    if (!f || f.error) return json({ error: 'This file is not here.' }, f ? 404 : 401);
    const show = SHOW.test(f.mime);
    return new Response(Buffer.from(f.data, 'base64'), { headers: { 'Content-Type': show ? f.mime : 'application/octet-stream', 'Content-Disposition': `${show ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cache-Control': 'private, max-age=3600' } });
  } catch (e) { console.error('file', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
