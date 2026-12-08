// Leaderboard logic, kept separate from the Redis client so it can be tested.
// Boards: Standard (pickle:lb:1hit, one-hit death; the old 3-life board pickle:lb is left as it was), Easy (pickle:lb:easy),
// and one Daily Dash board per UTC day (pickle:lb:daily:YYYY-MM-DD, kept for 3 days; only today or yesterday take scores).
const keyFor = (mode, day) => (mode === 'daily' ? `pickle:lb:daily:${day}` : mode === 'easy' ? 'pickle:lb:easy' : 'pickle:lb:1hit');
const DAY_KEEP = 3 * 86400;
const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);
// A run that starts before midnight UTC and ends after it still posts to the day it started.
const openDay = (day, now) => typeof day === 'string' && (day === utcDay(now) || day === utcDay(now - 864e5));
const isDay = (day) => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);
const BLOCKED = new Set(['ASS','FUK','FUC','FCK','FUQ','CUM','TIT','NOB','KKK','NIG','FAG','DIK','DIC','COK','PIS','VAG','ANL','SHT','SEX','XXX','KYS','NAZ','CNT','TWT','WNK','POO']);

// Players: each phone/browser sends a hidden id (pid). Its entry is member `p:<pid>` holding its best score,
// and its name lives in pickle:pname (pid -> NAME). Names are unique: pickle:names maps lower-case name -> pid.
// Entries from before player ids are `INITIALS:random` and show under those initials.
const NAMES = 'pickle:names', PNAME = 'pickle:pname', PWEAR = 'pickle:pwear';
// what a player's pug wears (shown when their board row is tapped): five slots of item ids, anything else dropped
const SLOTS = ['hat', 'specs', 'outfit', 'collar', 'trail'];
const cleanWear = (w) => (w && typeof w === 'object' ? Object.fromEntries(SLOTS.map(k => [k, typeof w[k] === 'string' && /^[a-z0-9_]{1,20}$/.test(w[k]) ? w[k] : null])) : null);
const isPid = (p) => typeof p === 'string' && /^[a-z0-9]{8,32}$/.test(p);
const cleanName = (n) => String(n || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const nameError = (n) => (!n || !/[A-Z]/.test(n) ? 'Type 1 to 6 letters' : [...BLOCKED].some(w => n.includes(w)) ? 'Try different initials' : null);
const TAKEN = "That name's taken, try another";
// PUP is the shared name: a player who skips naming (or types PUP) is just PUP. It is never claimed or taken,
// and every PUP keeps a row of their own on the board.
const SHARED = 'PUP';
// players named before that got PUP plus three random letters or digits: they read as PUP now,
// and their stored name becomes PUP the next time they save a score
const shown = (n) => (typeof n === 'string' && /^PUP[A-Z0-9]{3}$/.test(n) ? SHARED : n);

// a pid claims a name (freeing its old one); false if someone else owns it
async function claim(redis, pid, name) {
  const low = name.toLowerCase();
  if (name === SHARED) {
    const old = await redis.hget(PNAME, pid);
    if (old && old !== SHARED && (await redis.hget(NAMES, old.toLowerCase())) === pid) await redis.hdel(NAMES, old.toLowerCase());
    if (old !== SHARED) await redis.hset(PNAME, { [pid]: SHARED });
    return true;
  }
  let owner = await redis.hget(NAMES, low);
  if (!owner && !(await redis.hsetnx(NAMES, low, pid))) owner = await redis.hget(NAMES, low);
  if (owner && owner !== pid) return false;
  const old = await redis.hget(PNAME, pid);
  if (old && old !== name && (await redis.hget(NAMES, old.toLowerCase())) === pid) await redis.hdel(NAMES, old.toLowerCase());
  if (old !== name) await redis.hset(PNAME, { [pid]: name });
  return true;
}

function query(req, name) {
  try { return new URL(req.url, 'http://local').searchParams.get(name); } catch { return null; }
}

export function makeHandler(redis, { now = () => Date.now() } = {}) {
  // the board: best first, each name once (old duplicate entries collapse to their best)
  const top = async (key) => {
    const raw = await redis.zrange(key, 0, 199, { rev: true, withScores: true });
    const rows = [];
    for (let i = 0; i < raw.length; i += 2) rows.push({ id: String(raw[i]), score: Number(raw[i + 1]) });
    const pids = rows.filter(r => r.id.startsWith('p:')).map(r => r.id.slice(2));
    const names = pids.length ? await redis.hmget(PNAME, ...pids) : [];
    const wears = pids.length ? await redis.hmget(PWEAR, ...pids) : [];
    const byPid = new Map(pids.map((p, i) => [p, names[i]]));
    const wearOf = new Map(pids.map((p, i) => { try { return [p, cleanWear(typeof wears[i] === 'string' ? JSON.parse(wears[i]) : wears[i])]; } catch { return [p, null]; } }));
    const nameOf = (r) => shown(r.id.startsWith('p:') ? byPid.get(r.id.slice(2)) || SHARED : r.id.split(':')[0]);
    // a player who owns a name owns its row: older entries under that name fold into it (best score shown)
    const owner = new Map();
    for (const r of rows) if (r.id.startsWith('p:') && nameOf(r) !== SHARED && !owner.has(nameOf(r))) owner.set(nameOf(r), r.id);
    const seen = new Set(), out = [];
    for (const r of rows) {
      const initials = nameOf(r), key = initials === SHARED ? r.id : initials;
      if (seen.has(key)) continue;
      const id = owner.get(initials) || r.id, wear = id.startsWith('p:') ? wearOf.get(id.slice(2)) : null;
      seen.add(key); out.push(wear ? { initials, score: r.score, id, wear } : { initials, score: r.score, id });
      if (out.length === 100) break;
    }
    return out;
  };
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method === 'GET') {
        const mode = query(req, 'mode'), day = query(req, 'day');
        if (mode === 'daily' && !isDay(day)) return res.status(400).json({ error: 'That day\'s board is closed' });
        return res.status(200).json({ top: await top(keyFor(mode, day)) });
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' }); }

      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (body.action === 'name') {
        const name = cleanName(body.name), bad = nameError(name);
        if (!isPid(body.pid)) return res.status(400).json({ error: 'Try again' });
        if (bad) return res.status(400).json({ error: bad });
        const nip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
        // only a player already on a board can rename, and not too often: names can't be hoarded for free
        if (!(await redis.hget(PNAME, body.pid))) return res.status(400).json({ error: 'Get on the board first, then you can change your name' });
        const owner = await redis.hget(NAMES, name.toLowerCase());
        if (name !== SHARED && owner && owner !== body.pid) return res.status(409).json({ error: TAKEN, taken: true });
        if (!(await redis.set(`pickle:rln:${nip}`, 1, { nx: true, ex: 10 }))) return res.status(429).json({ error: 'Slow down a sec and try again' });
        if (!(await claim(redis, body.pid, name))) return res.status(409).json({ error: TAKEN, taken: true });
        return res.status(200).json({ name });
      }
      // a player on a board sends their outfit when it changes, so tapping their row shows it without a new best
      if (body.action === 'wear') {
        const wear = cleanWear(body.wear);
        if (!isPid(body.pid) || !wear || !(await redis.hget(PNAME, body.pid))) return res.status(400).json({ error: 'Try again' });
        const wip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
        if (!(await redis.set(`pickle:rlw:${wip}`, 1, { nx: true, ex: 2 }))) return res.status(429).json({ error: 'Slow down a sec and try again' });
        await redis.hset(PWEAR, { [body.pid]: JSON.stringify(wear) });
        return res.status(200).json({ ok: true });
      }
      const mode = body.mode || query(req, 'mode');
      if (mode === 'daily' && !openDay(body.day, now())) return res.status(400).json({ error: 'That day\'s board is closed' });
      const key = keyFor(mode, body.day);
      const pid = isPid(body.pid) ? body.pid : null;
      const initials = pid ? cleanName(body.name) : String(body.initials || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
      const score = Number(body.score);
      const duration = Number(body.duration);

      const bad = nameError(initials);
      if (bad) return res.status(400).json({ error: bad });
      if (!Number.isInteger(score) || score < 1 || score > 9999) return res.status(400).json({ error: 'That score looks off' });
      // Jars arrive at most about every 0.8s even late in a run, so anything faster is not a real run.
      if (!(duration >= score * 0.75 && duration < 7200)) return res.status(400).json({ error: 'That run looks off' });

      // a player keeps the name they already have (a late save can't undo a rename); a new name must be free,
      // and that is checked before the rate limit so a taken name can be retried straight away
      const stored = pid ? await redis.hget(PNAME, pid) : null, had = shown(stored);
      const name = had || initials;
      const holder = await redis.hget(NAMES, name.toLowerCase());
      if (name !== SHARED && holder && holder !== pid) return res.status(409).json({ error: TAKEN, taken: true });
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
      const fresh = await redis.set(`pickle:rl:${ip}`, 1, { nx: true, ex: 5 });
      if (!fresh) return res.status(429).json({ error: 'Slow down a sec and try again' });

      if (pid && !had && !(await claim(redis, pid, name))) return res.status(409).json({ error: TAKEN, taken: true });
      if (pid && stored && had !== stored) await claim(redis, pid, SHARED);
      const id = pid ? `p:${pid}` : `${initials}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const wear = pid ? cleanWear(body.wear) : null;
      if (wear) await redis.hset(PWEAR, { [pid]: JSON.stringify(wear) });
      await redis.zadd(key, { score, member: id }, { gt: true }); // a player's entry only ever goes up
      await redis.zremrangebyrank(key, 0, -201); // keep the best 200 (old duplicate entries collapse when read)
      if (mode === 'daily') await redis.expire(key, DAY_KEEP);
      const board = await top(key), at = board.findIndex(r => r.id === id);
      return res.status(200).json({ id, name, rank: at < 0 ? null : at + 1, top: board });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Leaderboard is having a nap, try again' });
    }
  };
}
