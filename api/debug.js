export default function(req, res) {
  const ru = process.env.REDIS_URL || '';
  const scheme = ru.split('://')[0] || 'not-set';
  const matched = /^rediss?:\/\/[^:]*:([^@]+)@([^:/]+)/.test(ru);
  const [, , host] = ru.match(/^rediss?:\/\/[^:]*:[^@]+@([^:/]+)/) || [];
  res.json({ scheme, matched, hostSuffix: host ? host.slice(-15) : null });
}
