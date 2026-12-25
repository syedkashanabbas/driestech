import 'server-only';
import { createHash } from 'node:crypto';

/** Calls a database function (supabase/schema.sql). Every call carries SITE_SECRET, so only this server can use them. */
const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_KEY, SECRET = process.env.SITE_SECRET;
export const dbReady = () => !!(URL_ && KEY && SECRET);

export async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!dbReady()) throw new Error('database not configured');
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(9000),
    headers: { apikey: KEY!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_secret: SECRET, ...args }),
  });
  if (!res.ok) throw new Error(`${fn}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/** The visitor's address, hashed: enough for rate limits, and no raw IP is stored. */
export const visitor = (req: Request) =>
  createHash('sha256').update(`${SECRET}:${req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'}`).digest('hex').slice(0, 24);

export const underLimit = (req: Request, bucket: string, max: number, seconds: number) =>
  rpc<boolean>('web_limit', { p_bucket: bucket, p_who: visitor(req), p_max: max, p_seconds: seconds });
