export default async function(req, res) {
  const ru = process.env.REDIS_URL || '';
  const [, tok, host] = ru.match(/^rediss?:\/\/[^:]*:([^@]+)@([^:/]+)/) || [];
  if (!host) return res.json({ ok: false, reason: 'regex did not match', scheme: ru.split('://')[0] });

  const url = `https://${host}`;
  const token = decodeURIComponent(tok);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['PING']),
    });
    const text = await r.text();
    return res.json({ ok: r.ok, status: r.status, body: text.slice(0, 100), hostSuffix: host.slice(-20) });
  } catch (e) {
    return res.json({ ok: false, error: e.message });
  }
}
