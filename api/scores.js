import { Redis } from '@upstash/redis';
import { makeHandler } from '../lib/leaderboard.js';

function fromRedisUrl(raw) {
  const m = raw.match(/^rediss?:\/\/[^:]*:([^@]+)@([^:/]+)/);
  return m ? { url: `https://${m[2]}`, token: m[1] } : null;
}
const _r = fromRedisUrl(process.env.REDIS_URL || '');
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || _r?.url,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || _r?.token,
});

export default makeHandler(redis);
