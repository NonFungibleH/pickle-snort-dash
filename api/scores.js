import { Redis } from '@upstash/redis';
import { makeHandler } from '../lib/leaderboard.js';

function fromRedisUrl(raw) {
  try { const u = new URL(raw); return { url: `https://${u.hostname}`, token: u.password }; } catch { return null; }
}
const _r = fromRedisUrl(process.env.REDIS_URL || '');
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || _r?.url,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || _r?.token,
});

export default makeHandler(redis);
