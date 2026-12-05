export default async function(req, res) {
  const ru = process.env.REDIS_URL || '';
  const [, tok, host] = ru.match(/^rediss?:\/\/[^:]*:([^@]+)@([^:/]+)/) || [];
  if (!host) return res.json({ ok: false, reason: 'no host', scheme: ru.split('://')[0], ruLen: ru.length });

  const restUrl = `https://${host}`;
  const token = decodeURIComponent(tok);
  return res.json({
    hostSuffix: host.slice(-25),
    isUpstash: host.includes('upstash'),
    restUrl: restUrl.slice(0, 40),
    tokenLen: token.length,
  });
}
