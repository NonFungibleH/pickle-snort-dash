import { makeHandler } from '../lib/leaderboard.js';

// Parse REDIS_URL (rediss://default:TOKEN@hostname:port) into Upstash REST credentials.
const [, _tok, _host] = (process.env.REDIS_URL || '').match(/^rediss?:\/\/[^:]*:([^@]+)@([^:/]+)/) || [];
const REST_URL = _host ? `https://${_host}` : null;
const REST_TOKEN = _tok ? decodeURIComponent(_tok) : null;

async function call(...args) {
  if (!REST_URL) throw new Error('No Redis URL configured');
  const r = await fetch(REST_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  const { result, error } = await r.json();
  if (error) throw new Error(error);
  return result;
}

const redis = {
  zrange: (key, start, stop, opts = {}) => {
    const a = ['ZRANGE', key, String(start), String(stop)];
    if (opts.rev) a.push('REV');
    if (opts.withScores) a.push('WITHSCORES');
    return call(...a);
  },
  zadd: (key, { score, member }) => call('ZADD', key, String(score), member),
  zremrangebyrank: (key, start, stop) => call('ZREMRANGEBYRANK', key, String(start), String(stop)),
  zrevrank: (key, member) => call('ZREVRANK', key, member),
  set: (key, value, opts = {}) => {
    const a = ['SET', key, String(value)];
    if (opts.nx) a.push('NX');
    if (opts.ex) a.push('EX', String(opts.ex));
    return call(...a);
  },
};

export default makeHandler(redis);
