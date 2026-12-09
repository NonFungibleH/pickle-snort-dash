// The Redis connection (REDIS_URL) shared by the API routes.
import { createClient } from 'redis';

let _c;
async function rc() {
  if (!_c) _c = createClient({ url: process.env.REDIS_URL });
  if (!_c.isOpen) await _c.connect();
  return _c;
}

// Adapter: wraps redis v4 client to match the interface lib/leaderboard.js expects.
export const redis = {
  zrange: async (key, start, stop, opts = {}) => {
    const c = await rc();
    if (!opts.withScores) return c.zRange(key, start, stop, { REV: !!opts.rev });
    return (await c.zRangeWithScores(key, start, stop, { REV: !!opts.rev })).flatMap(r => [r.value, r.score]);
  },
  zadd: async (key, { score, member }, opts = {}) => (await rc()).zAdd(key, [{ score, value: member }], opts.gt ? { GT: true } : undefined),
  hget: async (key, field) => (await rc()).hGet(key, field) ?? null,
  hmget: async (key, ...fields) => (await (await rc()).hmGet(key, fields)).map(v => v ?? null),
  hset: async (key, obj) => (await rc()).hSet(key, obj),
  hsetnx: async (key, field, value) => ((await (await rc()).hSetNX(key, field, value)) ? 1 : 0),
  hdel: async (key, field) => (await rc()).hDel(key, field),
  hincrby: async (key, field, n) => (await rc()).hIncrBy(key, field, n),
  zremrangebyrank: async (key, start, stop) => (await rc()).zRemRangeByRank(key, start, stop),
  zrevrank: async (key, member) => (await rc()).zRevRank(key, member),
  set: async (key, value, opts = {}) => (await rc()).set(key, String(value), { NX: opts.nx || false, EX: opts.ex }),
  expire: async (key, seconds) => (await rc()).expire(key, seconds),
};
