import { Redis } from '@upstash/redis';
import { makeHandler } from '../lib/leaderboard.js';

// Works with the Upstash Redis integration from the Vercel Marketplace (KV_* variables)
// or with an Upstash database connected by hand (UPSTASH_* variables).
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

export default makeHandler(redis);
