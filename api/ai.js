// Brainy Buddies – secure AI backend (Vercel serverless function).
// The Anthropic API key lives ONLY in the Vercel environment variable ANTHROPIC_API_KEY.
// It is never sent to the browser and never stored in this repository.
const MODELS = { quick: 'claude-haiku-5-5', default: 'claude-sonnet-5-5', complex: 'claude-sonnet-5-5' };
const MAX_TOKENS = { quick: 1500, default: 4000, complex: 8000 };
const LIMIT = { windowMs: 10 * 60 * 1000, max: 40 }; // per visitor (best effort)
const hits = new Map();

const SAFETY = 'You are part of Brainy Buddies, a learning app for school children in India. Always keep answers age-appropriate, kind and safe. Never ask for or repeat personal details (full names, addresses, phone numbers, school names, passwords). Refuse unsafe, adult or harmful requests and suggest asking a parent or teacher.';

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < LIMIT.windowMs);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT.max;
}

module.exports = async function handler(req, res) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ok: !!key });
  if (req.method !== 'POST') return res.status(405).json({ code: 'method' });
  if (!key) return res.status(503).json({ code: 'no_key', message: 'AI key not configured' });

  // Only our own website may use this endpoint.
  const origin = req.headers.origin || '';
  const host = req.headers.host || '';
  if (origin && !origin.endsWith('//' + host)) return res.status(403).json({ code: 'forbidden' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ code: 'rate_limited' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || !Array.isArray(body.messages) || !body.messages.length) return res.status(400).json({ code: 'bad_request' });

  const tier = MODELS[body.tier] ? body.tier : 'default';
  const messages = body.messages.slice(-14).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content || '').slice(0, 20000),
  }));
  if (messages[messages.length - 1].role !== 'user') return res.status(400).json({ code: 'bad_request' });

  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 3)
    .filter(i => i && /^image\/(jpeg|png|webp|gif)$/.test(i.type) && typeof i.data === 'string' && i.data.length < 2_000_000);
  if (images.length) {
    const last = messages[messages.length - 1];
    last.content = [
      ...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.type, data: i.data } })),
      { type: 'text', text: last.content },
    ];
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODELS[tier], max_tokens: MAX_TOKENS[tier], system: SAFETY, messages }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 429 || r.status === 529) return res.status(429).json({ code: 'rate_limited' });
    if (!r.ok) return res.status(502).json({ code: 'ai_error', message: (j.error && j.error.type) || 'error' });
    const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return res.status(200).json({ text, truncated: j.stop_reason === 'max_tokens' });
  } catch (e) {
    return res.status(502).json({ code: 'network' });
  }
};
