import { getRedisClient } from '../database/redis.js';

export function createRateLimitMiddleware({ maxRequests = 60, windowSeconds = 60 } = {}) {
  return async function rateLimit(req, res, next) {
    const client = getRedisClient();
    if (!client) {
      return next();
    }

    try {
      const key = `ratelimit:${req.ip || 'unknown'}`;
      const count = await client.incr(key);

      if (count === 1) {
        await client.expire(key, windowSeconds);
      }

      if (count > maxRequests) {
        return res.status(429).json({
          error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Muitas requisições. Tente novamente em instantes.',
          },
        });
      }

      return next();
    } catch (err) {
      console.error('Erro no middleware de rate limit:', err.message);
      return next();
    }
  };
}
