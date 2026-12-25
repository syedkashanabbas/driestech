import { SITE } from './site';

export type Alert = { subject: string; name: string; contact: string; details: Record<string, string> };

/** Pakistan time, for the emails we read ourselves. */
export const pkTime = (iso: string) => `${new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Karachi', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} (Pakistan time)`;

/** Emails us a copy through Web3Forms. Browser only: their free plan does not accept messages from a server.
 *  Call it after the dashboard has saved the entry. It never throws, so a failed email cannot disturb the visitor. */
export function sendAlert({ subject, name, contact, details }: Alert) {
  if (!SITE.web3formsKey) return;
  const filled = Object.fromEntries(Object.entries(details).filter(([, v]) => v));
  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    keepalive: true, // still sent if the visitor closes the page
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // "email" becomes the reply address, so only a real one goes there
    body: JSON.stringify({ access_key: SITE.web3formsKey, subject, from_name: 'DriesTech website', name, contact, ...(contact.includes('@') ? { email: contact } : {}), ...filled }),
  }).catch(() => undefined);
}
