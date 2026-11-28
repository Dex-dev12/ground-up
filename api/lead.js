// Landing page enquiries -> GoHighLevel.
// Runs on Vercel's servers (not in the visitor's browser), so ad blockers
// can't stop it. Forwards each lead to a GHL Inbound Webhook workflow.
// Set GHL_WEBHOOK_URL in Vercel > Project > Settings > Environment Variables.

const FIELDS = [
  'first_name', 'last_name', 'phone', 'email', 'suburb', 'notes',
  'project_type', 'timeline',
  'gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'landing_page', 'referrer',
]

const clean = (v) => (typeof v === 'string' ? v.trim().slice(0, 2000) : '')

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  body = body || {}

  // Spam trap: bots fill the hidden "company" field. Pretend it worked.
  if (clean(body.company)) return res.status(200).json({ ok: true })

  const lead = {}
  for (const key of FIELDS) lead[key] = clean(body[key])

  if (!lead.first_name || (!lead.phone && !lead.email)) {
    return res.status(400).json({ ok: false, error: 'Missing name or contact details' })
  }

  const webhook = process.env.GHL_WEBHOOK_URL
  if (!webhook) {
    console.error('GHL_WEBHOOK_URL is not set')
    return res.status(500).json({ ok: false, error: 'Not configured' })
  }

  try {
    const r = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...lead,
        full_name: `${lead.first_name} ${lead.last_name}`.trim(),
        source: 'Google Ads landing page',
        submitted_at: new Date().toISOString(),
      }),
    })
    if (!r.ok) throw new Error(`GHL responded ${r.status}`)
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('Lead forward failed:', err)
    return res.status(502).json({ ok: false, error: 'Could not deliver' })
  }
}
