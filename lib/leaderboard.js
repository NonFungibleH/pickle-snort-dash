import crypto from 'crypto';
// Leaderboard logic, kept separate from the Redis client so it can be tested.
// Boards: Standard (pickle:lb:1hit, one-hit death; the old 3-life board pickle:lb is left as it was), Easy (pickle:lb:easy),
// and one Daily Dash board per UTC day (pickle:lb:daily:YYYY-MM-DD, kept for 3 days; only today or yesterday take scores),
// plus an Easy Daily board per day (pickle:lb:dailyeasy:YYYY-MM-DD, mode 'dailyeasy', same rules).
const isDaily = (mode) => mode === 'daily' || mode === 'dailyeasy';
const keyFor = (mode, day) => (isDaily(mode) ? `pickle:lb:${mode}:${day}` : mode === 'easy' ? 'pickle:lb:easy' : 'pickle:lb:1hit');
const DAY_KEEP = 3 * 86400;
const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);
// A run that starts before midnight UTC and ends after it still posts to the day it started.
const openDay = (day, now) => typeof day === 'string' && (day === utcDay(now) || day === utcDay(now - 864e5));
const isDay = (day) => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);
// Names are seen by everyone, children included. BLOCKED is refused anywhere in a name; BLOCKED_WHOLE only on its own,
// because it turns up inside ordinary words (grape, spice, parsley). Digits standing in for letters are read as those letters.
const BLOCKED = ['ASS','FUK','FUC','FCK','FUQ','CUM','TIT','NOB','KKK','NIG','FAG','DIK','DIC','COK','COCK','PIS','VAG','ANL','SHT','SHIT','SEX','XXX','KYS','NAZ','CNT','CUNT','TWT','TWAT','WNK','WANK','POO','BITCH','WHORE','SLUT','PENIS','PORN','PAKI','CHINK','HITLER','RAPIST','BOOB'];
const BLOCKED_WHOLE = new Set(['RAPE','ARSE','SPIC','COON','DYKE','HOMO','GOOK','SPAZ','TRANNY','BUM','BUMS']);
const LETTER = { 0: 'O', 1: 'I', 3: 'E', 4: 'A', 5: 'S', 7: 'T', 8: 'B' };
const isRude = (n) => [n, n.replace(/[0134578]/g, d => LETTER[d])].some(v => BLOCKED.some(w => v.includes(w)) || BLOCKED_WHOLE.has(v.replace(/[0-9]+$/, '')));

// Players: each phone/browser sends a hidden id (pid). Its entry is member `p:<pid>` holding its best score,
// and its name lives in pickle:pname (pid -> NAME). Names are unique: pickle:names maps lower-case name -> pid.
// Entries from before player ids are `INITIALS:random` and show under those initials.
const NAMES = 'pickle:names', PNAME = 'pickle:pname', PWEAR = 'pickle:pwear';
// what a player's pug wears (shown when their board row is tapped): five slots of item ids, anything else dropped
const SLOTS = ['hat', 'specs', 'outfit', 'collar', 'trail'];
const cleanWear = (w) => (w && typeof w === 'object' ? Object.fromEntries(SLOTS.map(k => [k, typeof w[k] === 'string' && /^[a-z0-9_]{1,20}$/.test(w[k]) ? w[k] : null])) : null);
const isPid = (p) => typeof p === 'string' && /^[a-z0-9]{8,32}$/.test(p);
// A pid works like a password (whoever has it can post, rename and change the outfit as that player), so no answer may
// contain one. Boards and saves give out this one-way version instead; the game works out its own to find its row.
const pubId = (id) => (id.startsWith('p:') ? 'b:' + crypto.createHash('sha256').update('pickle-board:' + id.slice(2)).digest('hex').slice(0, 24) : id);
const cleanName = (n) => String(n || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const nameError = (n) => (!n || !/[A-Z]/.test(n) ? 'Type 1 to 6 letters' : isPup(n) ? 'Pick a name of your own' : isRude(n) ? 'Try different initials' : null);
const TAKEN = "That name's taken, try another";
// PUP was the name given to players who skipped naming (earlier PUP plus three random letters or digits).
// It is not a name any more: no score or rename can use it, PUP rows are left out of every board, and a
// player stored as PUP is asked for a real name; their row comes back under it with their next save.
const isPup = (n) => typeof n === 'string' && /^PUP([A-Z0-9]{3})?$/.test(n);

// a pid claims a name (freeing its old one); false if someone else owns it
async function claim(redis, pid, name) {
  const low = name.toLowerCase();
  let owner = await redis.hget(NAMES, low);
  if (!owner && !(await redis.hsetnx(NAMES, low, pid))) owner = await redis.hget(NAMES, low);
  if (owner && owner !== pid) return false;
  const old = await redis.hget(PNAME, pid);
  if (old && old !== name && (await redis.hget(NAMES, old.toLowerCase())) === pid) await redis.hdel(NAMES, old.toLowerCase());
  if (old !== name) await redis.hset(PNAME, { [pid]: name });
  return true;
}

// Settings > Delete my name and scores: takes a player off every board and frees their name. Rows from before player ids
// that fold into theirs go too, or they would come back under the same name. The count of today's Daily goes is left
// (it is gone in 3 days), so deleting isn't a way to get more goes.
async function forget(redis, pid, at) {
  const name = await redis.hget(PNAME, pid), keys = ['pickle:lb', keyFor('std'), keyFor('easy')];
  for (let i = -1; i <= 4; i++) for (const m of ['daily', 'dailyeasy']) keys.push(keyFor(m, utcDay(at - i * 864e5)));
  const owns = name && (await redis.hget(NAMES, name.toLowerCase())) === pid;
  for (const k of keys) {
    const gone = [`p:${pid}`];
    if (owns) gone.push(...(await redis.zrange(k, 0, -1)).map(String).filter(m => m.startsWith(name + ':')));
    await redis.zrem(k, gone);
  }
  if (owns) await redis.hdel(NAMES, name.toLowerCase());
  await redis.hdel(PWEAR, pid);
  await redis.hdel(PNAME, pid); // last, so a half-finished delete can be tried again
}

// Daily goes, counted per player per UTC day: 3, plus 1 once a rewarded ad is confirmed (kept 3 days like the boards).
// pickle:dgo:<day> player -> goes used, pickle:dext:<day> player -> 1 when the extra go is earned,
// pickle:dads:<day> player -> rewarded ads Google confirmed and not yet spent (the same ad unit also gives Continue and
// double pickles, so a confirmed ad only becomes the extra go when the game claims it after the Daily's own ad).
const GOES = 3, GO = 'pickle:dgo:', EXT = 'pickle:dext:', ADS = 'pickle:dads:';
async function goState(redis, pid, day) {
  const used = Number(await redis.hget(GO + day, pid)) || 0, extra = String(await redis.hget(EXT + day, pid)) === '1';
  return { used, extra, left: Math.max(0, GOES + (extra ? 1 : 0) - used) };
}
async function grantExtra(redis, pid, day) {
  await redis.hset(EXT + day, { [pid]: '1' });
  await redis.expire(EXT + day, DAY_KEEP);
}

// The apps run the game from their own address (capacitor://localhost, https://localhost), so the server has to let
// other addresses in. There are no cookies or sign-ins here to protect: the hidden id in each request is the only key.
function letAppsIn(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

// Limits. Phones on one mobile network or one school's wifi share an address, so each player is slowed down on their own
// and an address only when it sends far more than a crowd would: POSTs a minute, and new names an hour.
const IP_POSTS = 180, IP_NAMES = 60;
const ipOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
async function tooMany(redis, key, max, seconds) {
  await redis.set(key, 0, { nx: true, ex: seconds }); // the end time goes on first, so a count can never get stuck
  return (await redis.incr(key)) > max;
}
const SLOW = { error: 'Slow down a sec and try again' };
// A board is the same for everyone, so Vercel keeps each one for a few seconds and the database is asked once, not once per player.
const SHARED = 'public, max-age=0, s-maxage=10, stale-while-revalidate=20';

function query(req, name) {
  try { return new URL(req.url, 'http://local').searchParams.get(name); } catch { return null; }
}

export function makeHandler(redis, { now = () => Date.now(), ssvRequired = process.env.DAILY_SSV === '1' } = {}) {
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
    const nameOf = (r) => (r.id.startsWith('p:') ? byPid.get(r.id.slice(2)) || 'PUP' : r.id.split(':')[0]);
    // a player who owns a name owns its row: older entries under that name fold into it (best score shown)
    const owner = new Map();
    for (const r of rows) if (r.id.startsWith('p:') && !isPup(nameOf(r)) && !owner.has(nameOf(r))) owner.set(nameOf(r), r.id);
    const seen = new Set(), out = [];
    for (const r of rows) {
      const initials = nameOf(r), key = initials;
      if (isPup(initials) || seen.has(key)) continue;
      const id = owner.get(initials) || r.id, wear = id.startsWith('p:') ? wearOf.get(id.slice(2)) : null;
      seen.add(key); out.push({ initials, score: r.score, id: pubId(id), ...(wear && { wear }) });
      if (out.length === 100) break;
    }
    return out;
  };
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    letAppsIn(res);
    try {
      if (req.method === 'OPTIONS') return res.status(204).end();
      if (req.method === 'GET' && query(req, 'action') === 'daily') {
        const pid = query(req, 'pid'), day = query(req, 'day');
        if (!isPid(pid) || !openDay(day, now())) return res.status(400).json({ error: 'Try again' });
        return res.status(200).json(await goState(redis, pid, day));
      }
      if (req.method === 'GET') {
        const mode = query(req, 'mode'), day = query(req, 'day');
        if (isDaily(mode) && !isDay(day)) return res.status(400).json({ error: 'That day\'s board is closed' });
        const board = await top(keyFor(mode, day));
        res.setHeader('Cache-Control', SHARED);
        return res.status(200).json({ top: board });
      }
      if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST, OPTIONS'); return res.status(405).json({ error: 'Method not allowed' }); }

      const ip = ipOf(req);
      if (await tooMany(redis, `pickle:rlip:${ip}`, IP_POSTS, 60)) return res.status(429).json(SLOW);
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (body.action === 'name') {
        const name = cleanName(body.name), bad = nameError(name);
        if (!isPid(body.pid)) return res.status(400).json({ error: 'Try again' });
        if (bad) return res.status(400).json({ error: bad });
        // only a player already on a board can rename, and not too often: names can't be hoarded for free
        if (!(await redis.hget(PNAME, body.pid))) return res.status(400).json({ error: 'Get on the board first, then you can change your name' });
        const owner = await redis.hget(NAMES, name.toLowerCase());
        if (owner && owner !== body.pid) return res.status(409).json({ error: TAKEN, taken: true });
        if (!(await redis.set(`pickle:rln:${body.pid}`, 1, { nx: true, ex: 10 }))) return res.status(429).json(SLOW);
        if (!(await claim(redis, body.pid, name))) return res.status(409).json({ error: TAKEN, taken: true });
        return res.status(200).json({ name });
      }
      if (body.action === 'forget') {
        if (!isPid(body.pid)) return res.status(400).json({ error: 'Try again' });
        await forget(redis, body.pid, now());
        return res.status(200).json({ ok: true });
      }
      // a Daily go: used up front when the run starts; refused once today's goes are gone
      if (body.action === 'dailyGo' || body.action === 'dailyExtra') {
        const pid = body.pid, day = body.day;
        if (!isPid(pid) || !openDay(day, now())) return res.status(400).json({ error: 'Try again' });
        if (body.action === 'dailyExtra') {
          // until AdMob's server check is switched on (DAILY_SSV=1) the phone's word that it watched the ad is taken
          const had = String(await redis.hget(EXT + day, pid)) === '1';
          if (!had && !ssvRequired) await grantExtra(redis, pid, day);
          else if (!had && Number(await redis.hget(ADS + day, pid)) > 0) { await redis.hincrby(ADS + day, pid, -1); await grantExtra(redis, pid, day); }
          return res.status(200).json(await goState(redis, pid, day));
        }
        const st = await goState(redis, pid, day), n = await redis.hincrby(GO + day, pid, 1);
        await redis.expire(GO + day, DAY_KEEP);
        if (n > GOES + (st.extra ? 1 : 0)) {
          await redis.hincrby(GO + day, pid, -1);
          return res.status(403).json({ error: 'No goes left today', used: n - 1, extra: st.extra, left: 0 });
        }
        return res.status(200).json({ used: n, extra: st.extra, left: GOES + (st.extra ? 1 : 0) - n });
      }
      // a player on a board sends their outfit when it changes, so tapping their row shows it without a new best
      if (body.action === 'wear') {
        const wear = cleanWear(body.wear);
        if (!isPid(body.pid) || !wear || !(await redis.hget(PNAME, body.pid))) return res.status(400).json({ error: 'Try again' });
        if (!(await redis.set(`pickle:rlw:${body.pid}`, 1, { nx: true, ex: 2 }))) return res.status(429).json(SLOW);
        await redis.hset(PWEAR, { [body.pid]: JSON.stringify(wear) });
        return res.status(200).json({ ok: true });
      }
      const mode = body.mode || query(req, 'mode');
      if (isDaily(mode) && !openDay(body.day, now())) return res.status(400).json({ error: 'That day\'s board is closed' });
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
      // a Daily score counts only for a player who started a Daily that day
      if (isDaily(mode) && !(pid && Number(await redis.hget(GO + body.day, pid)) > 0)) return res.status(400).json({ error: 'Start the Daily from the game first' });

      // a player keeps the name they already have (a late save can't undo a rename); a new name must be free,
      // and that is checked before the rate limit so a taken name can be retried straight away
      const stored = pid ? await redis.hget(PNAME, pid) : null, had = isPup(stored) ? null : stored;
      const name = had || initials;
      const holder = await redis.hget(NAMES, name.toLowerCase());
      if (holder && holder !== pid) return res.status(409).json({ error: TAKEN, taken: true });
      const fresh = await redis.set(`pickle:rl:${pid || ip}`, 1, { nx: true, ex: 5 });
      if (!fresh) return res.status(429).json(SLOW);

      if (!had && await tooMany(redis, `pickle:rlnew:${ip}`, IP_NAMES, 3600)) return res.status(429).json(SLOW);
      if (pid && !had && !(await claim(redis, pid, name))) return res.status(409).json({ error: TAKEN, taken: true });
      const id = pid ? `p:${pid}` : `${initials}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const wear = pid ? cleanWear(body.wear) : null;
      if (wear) await redis.hset(PWEAR, { [pid]: JSON.stringify(wear) });
      await redis.zadd(key, { score, member: id }, { gt: true }); // a player's entry only ever goes up
      await redis.zremrangebyrank(key, 0, -201); // keep the best 200 (old duplicate entries collapse when read)
      if (isDaily(mode)) await redis.expire(key, DAY_KEEP);
      const mine = pubId(id), board = await top(key), at = board.findIndex(r => r.id === mine);
      return res.status(200).json({ id: mine, name, rank: at < 0 ? null : at + 1, top: board });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Leaderboard is having a nap, try again' });
    }
  };
}

// AdMob server-side verification: Google calls this (GET /api/ssv) when a rewarded ad has really been watched.
// The query up to &signature= is signed with one of Google's keys; user_id is the player, custom_data the day.
const KEYS_URL = 'https://www.gstatic.com/admob/reward/verifier-keys.json';
let keyCache = null, keyAt = 0;
async function googleKeys(fresh) {
  if (fresh || !keyCache || Date.now() - keyAt > 864e5) { const r = await fetch(KEYS_URL); keyCache = (await r.json()).keys || []; keyAt = Date.now(); }
  return keyCache;
}
export function makeSsvHandler(redis, { now = () => Date.now(), keys = googleKeys } = {}) {
  return async function ssv(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const raw = String(req.url || '').split('?')[1] || '', at = raw.indexOf('&signature=');
      if (at < 0) return res.status(200).json({ ok: true }); // AdMob's own reachability check sends no signature
      const p = new URLSearchParams(raw), sig = p.get('signature'), kid = p.get('key_id');
      let key = (await keys(false)).find(k => String(k.keyId) === kid);
      if (!key) key = (await keys(true)).find(k => String(k.keyId) === kid);
      const good = key && sig && crypto.verify('sha256', Buffer.from(raw.slice(0, at)), { key: key.pem, dsaEncoding: 'der' }, Buffer.from(sig, 'base64url'));
      if (!good) return res.status(403).json({ error: 'Bad signature' });
      const pid = p.get('user_id'), cd = p.get('custom_data'), tx = p.get('transaction_id') || '';
      if (!isPid(pid)) return res.status(200).json({ ok: true });
      if (!(await redis.set(`pickle:ssvtx:${tx}`, 1, { nx: true, ex: DAY_KEEP }))) return res.status(200).json({ ok: true });
      const day = isDay(cd) && openDay(cd, now()) ? cd : utcDay(now());
      await redis.hincrby(ADS + day, pid, 1);
      await redis.expire(ADS + day, DAY_KEEP);
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Try again' });
    }
  };
}
