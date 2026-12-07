import { createClient } from 'redis';
import { makeHandler } from '../lib/leaderboard.js';

let _c;
async function rc() {
  if (!_c) _c = createClient({ url: process.env.REDIS_URL });
  if (!_c.isOpen) await _c.connect();
  return _c;
}

// Adapter: wraps redis v4 client to match the interface lib/leaderboard.js expects.
const redis = {
  zrange: async (key, start, stop, opts = {}) => {
    const c = await rc();
    if (!opts.withScores) return c.zRange(key, start, stop, { REV: !!opts.rev });
    return (await c.zRangeWithScores(key, start, stop, { REV: !!opts.rev })).flatMap(r => [r.value, r.score]);
  },
  zadd: async (key, { score, member }) => (await rc()).zAdd(key, [{ score, value: member }]),
  zremrangebyrank: async (key, start, stop) => (await rc()).zRemRangeByRank(key, start, stop),
  zrevrank: async (key, member) => (await rc()).zRevRank(key, member),
  set: async (key, value, opts = {}) => (await rc()).set(key, String(value), { NX: opts.nx || false, EX: opts.ex }),
  expire: async (key, seconds) => (await rc()).expire(key, seconds),
};

export default makeHandler(redis);
