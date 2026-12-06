// Leaderboard logic, kept separate from the Redis client so it can be tested.
// Two boards: Standard (pickle:lb:1hit, one-hit death; the old 3-life board pickle:lb is left as it was) and Easy (pickle:lb:easy).
const keyFor = (mode) => (mode === 'easy' ? 'pickle:lb:easy' : 'pickle:lb:1hit');
const BLOCKED = new Set(['ASS','FUK','FUC','FCK','FUQ','CUM','TIT','NOB','KKK','NIG','FAG','DIK','DIC','COK','PIS','VAG','ANL','SHT','SEX','XXX','KYS','NAZ','CNT','TWT','WNK','POO']);

function pairs(raw) {
  const out = [];
  for (let i = 0; i < raw.length; i += 2) {
    const id = String(raw[i]);
    out.push({ initials: id.split(':')[0], score: Number(raw[i + 1]), id });
  }
  return out;
}

function queryMode(req) {
  try { return new URL(req.url, 'http://local').searchParams.get('mode'); } catch { return null; }
}

export function makeHandler(redis) {
  const top = async (key) => pairs(await redis.zrange(key, 0, 9, { rev: true, withScores: true }));
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method === 'GET') return res.status(200).json({ top: await top(keyFor(queryMode(req))) });
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' }); }

      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const key = keyFor(body.mode || queryMode(req));
      const initials = String(body.initials || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
      const score = Number(body.score);
      const duration = Number(body.duration);

      if (!initials) return res.status(400).json({ error: 'Type 1 to 6 letters' });
      if ([...BLOCKED].some(w => initials.includes(w))) return res.status(400).json({ error: 'Try different initials' });
      if (!Number.isInteger(score) || score < 1 || score > 999) return res.status(400).json({ error: 'That score looks off' });
      // Jars arrive at most about every 0.8s even late in a run, so anything faster is not a real run.
      if (!(duration >= score * 0.75 && duration < 7200)) return res.status(400).json({ error: 'That run looks off' });

      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
      const fresh = await redis.set(`pickle:rl:${ip}`, 1, { nx: true, ex: 5 });
      if (!fresh) return res.status(429).json({ error: 'Slow down a sec and try again' });

      const id = `${initials}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      await redis.zadd(key, { score, member: id });
      await redis.zremrangebyrank(key, 0, -101); // keep the best 100
      const rank = await redis.zrevrank(key, id);
      return res.status(200).json({ id, rank: rank == null ? null : rank + 1, top: await top(key) });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Leaderboard is having a nap, try again' });
    }
  };
}
