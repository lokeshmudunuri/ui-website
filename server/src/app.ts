import express from 'express';
import { env } from './config/env.js';

export function createApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      data: {
        status: 'ok',
        service: 'chiranjeevi-dhaba-api',
        environment: env.NODE_ENV,
        time: new Date().toISOString(),
      },
    });
  });

  return app;
}
