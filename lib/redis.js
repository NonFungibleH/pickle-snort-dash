// The Redis connection (REDIS_URL) shared by the API routes.
import { createClient } from 'redis';

// Every copy of the server keeps one connection and shares it between requests: the database allows only so many.
// Copies are frozen between visits and can wake to a dead line, so one that has been quiet for a while is checked first,
// and nothing waits on the database longer than the game waits for the server (5 s).
const WAIT = 3500, QUIET = 20000;
export function makeRedis(connect) {
  let client = null, opening = null, used = 0;
  const within = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('Redis took too long')), ms); })]).finally(() => clearTimeout(t)); };
  const drop = (c) => { if (client === c) client = null; try { Promise.resolve(c.disconnect()).catch(() => {}); } catch { /* already gone */ } };
  async function open() {
    if (client && Date.now() - used > QUIET) { const c = client; used = Date.now(); try { await within(c.ping(), 800); } catch { drop(c); } }
    if (client) return client;
    opening ||= (async () => {
      const c = connect();
      c.on('error', (e) => { console.error('Redis:', e.message); if (client === c) drop(c); }); // without this a dropped line stops the whole server
      try { await within(c.connect(), WAIT); } catch (e) { drop(c); throw e; }
      client = c; used = Date.now();
      return c;
    })().finally(() => { opening = null; });
    return opening;
  }
  const run = async (fn) => {
    const c = await open(); used = Date.now();
    try { return await within(fn(c), WAIT); } catch (e) { if (/too long|closed|socket|ECONN/i.test(e.message)) drop(c); throw e; }
  };
  // Adapter: wraps redis v4 client to match the interface lib/leaderboard.js expects.
  return {
    zrange: (key, start, stop, opts = {}) => run(async (c) => {
      if (!opts.withScores) return c.zRange(key, start, stop, { REV: !!opts.rev });
      return (await c.zRangeWithScores(key, start, stop, { REV: !!opts.rev })).flatMap(r => [r.value, r.score]);
    }),
    zadd: (key, { score, member }, opts = {}) => run(c => c.zAdd(key, [{ score, value: member }], opts.gt ? { GT: true } : undefined)),
    hget: (key, field) => run(async (c) => (await c.hGet(key, field)) ?? null),
    hmget: (key, ...fields) => run(async (c) => (await c.hmGet(key, fields)).map(v => v ?? null)),
    hset: (key, obj) => run(c => c.hSet(key, obj)),
    hsetnx: (key, field, value) => run(async (c) => ((await c.hSetNX(key, field, value)) ? 1 : 0)),
    hdel: (key, field) => run(c => c.hDel(key, field)),
    hincrby: (key, field, n) => run(c => c.hIncrBy(key, field, n)),
    incr: (key) => run(c => c.incr(key)),
    zrem: (key, members) => run(c => c.zRem(key, members)),
    zremrangebyrank: (key, start, stop) => run(c => c.zRemRangeByRank(key, start, stop)),
    set: (key, value, opts = {}) => run(c => c.set(key, String(value), { NX: opts.nx || false, EX: opts.ex })),
    expire: (key, seconds) => run(c => c.expire(key, seconds)),
  };
}
export const redis = makeRedis(() => createClient({ url: process.env.REDIS_URL, socket: { connectTimeout: WAIT, reconnectStrategy: false } }));
