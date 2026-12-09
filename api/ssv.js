// AdMob rewarded-ad server-side verification callback (set this URL on the rewarded ad unit in AdMob).
import { makeSsvHandler } from '../lib/leaderboard.js';
import { redis } from '../lib/redis.js';

export default makeSsvHandler(redis);
