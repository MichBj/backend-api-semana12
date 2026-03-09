import { Request, Response, NextFunction } from 'express';
import { redisClient } from '../config/redis';

export const cacheMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const key = `cache:${req.originalUrl || req.url}`;  // Incluye query params automáticamente

  try {
    const cached = await redisClient.get(key);
    if (cached) {
      console.log(`[CACHE HIT] ${key}`);
      return res.json(JSON.parse(cached));
    }

    // Sobreescribe res.json para cachear después
    const originalJson = res.json;
    res.json = function (body: any) {
      // Cachea solo respuestas exitosas (status 200)
      if (res.statusCode === 200) {
        redisClient.setEx(key, 60, JSON.stringify(body)); // 60 segundos TTL
        console.log(`[CACHE SET] ${key}`);
      }
      return originalJson.call(this, body);
    };

    next();
  } catch (err) {
    console.error('Redis error in cache:', err);
    next(); // Si Redis falla, sigue sin caché
  }
};
