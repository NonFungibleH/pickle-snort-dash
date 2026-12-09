import { makeHandler } from '../lib/leaderboard.js';
import { redis } from '../lib/redis.js';

export default makeHandler(redis);
