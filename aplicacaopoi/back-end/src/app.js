import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { createRateLimitMiddleware } from './middlewares/rateLimit.js';
import poiRouter from './routes/poi.routes.js';

export function createApp({
  corsOrigin = '*',
  rateLimitMax = 60,
  rateLimitWindowSeconds = 60,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((origin) => origin.trim()),
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(
    '/pois',
    createRateLimitMiddleware({
      maxRequests: rateLimitMax,
      windowSeconds: rateLimitWindowSeconds,
    }),
    poiRouter
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
