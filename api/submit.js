// Vercel serverless function: receives the consultation and newsletter forms.
// Each submission is saved as a private JSON file in Vercel Blob storage (Storage > Blob in the Vercel dashboard).
// Optional email alert: set RESEND_API_KEY and NOTIFY_EMAIL in the project's environment variables.
import { put } from '@vercel/blob';

const FIELDS = {
  consultation: ['name', 'mobile', 'email', 'location', 'budget', 'area'],
  newsletter: ['email'],
};
const clean = (v) => String(v ?? '').trim().slice(0, 500);

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const raw = typeof req.body === 'string' ? req.body : await new Promise((resolve) => {
    let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => resolve(d));
  });
  return Object.fromEntries(new URLSearchParams(raw));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const body = await readBody(req);
  const form = body['form-name'];
  if (!FIELDS[form]) return res.status(400).json({ ok: false, error: 'Unknown form' });
  if (body.company) return res.status(200).json({ ok: true }); // honeypot: silently drop bots

  const data = Object.fromEntries(FIELDS[form].map((k) => [k, clean(body[k])]));
  if (form === 'consultation') {
    if (data.name.length < 2) return res.status(400).json({ ok: false, error: 'Name required' });
    if (!/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(data.mobile)) return res.status(400).json({ ok: false, error: 'Valid mobile required' });
  }
  if (form === 'newsletter' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return res.status(400).json({ ok: false, error: 'Valid email required' });

  const record = { form, ...data, submittedAt: new Date().toISOString(), page: clean(req.headers.referer) };
  const stamp = record.submittedAt.replace(/[:.]/g, '-');
  await put(`submissions/${form}/${stamp}.json`, JSON.stringify(record, null, 2), {
    access: 'private', contentType: 'application/json', addRandomSuffix: true,
  });

  if (process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL) {
    const lines = Object.entries(record).map(([k, v]) => `${k}: ${v}`).join('\n');
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'End2End Website <onboarding@resend.dev>', to: [process.env.NOTIFY_EMAIL], subject: `New ${form} request: ${data.name || data.email}`, text: lines }),
    }).catch(() => {});
  }
  return res.status(200).json({ ok: true });
}
