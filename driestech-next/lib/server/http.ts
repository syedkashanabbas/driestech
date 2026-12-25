import 'server-only';
import { cookies } from 'next/headers';

export const SESSION = 'dt-session';
export const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

/** Body of a same-site JSON POST, or null (other sites cannot post to these routes). */
export async function body(req: Request): Promise<Record<string, any> | null> {
  const origin = req.headers.get('origin');
  try {
    if (origin && new URL(origin).host !== req.headers.get('host')) return null;
    if (!req.headers.get('content-type')?.includes('application/json')) return null;
    const text = await req.text();
    if (text.length > 40000) return null;
    const v = JSON.parse(text);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch { return null; }
}
export const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
/** An email address or a phone number we can answer to. */
export const reachable = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || (/^[+()\d\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 9 && v.replace(/\D/g, '').length <= 15);
export const token = async () => (await cookies()).get(SESSION)?.value || '';
