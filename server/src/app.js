import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { env, isProduction } from './config/env.js';
import { uploadsDir } from './middleware/upload.js';
import { notFoundHandler, errorHandler } from './middleware/error.js';

import authRoutes from './routes/auth.routes.js';
import announcementRoutes from './routes/announcements.routes.js';
import eventRoutes from './routes/events.routes.js';
import applicationRoutes from './routes/applications.routes.js';
import bookingRoutes from './routes/bookings.routes.js';
import reviewRoutes from './routes/reviews.routes.js';
import galleryRoutes from './routes/gallery.routes.js';
import enquiryRoutes from './routes/enquiries.routes.js';
import parentRoutes from './routes/parents.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import settingsRoutes from './routes/settings.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const createApp = () => {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  if (!isProduction) {
    app.use(morgan('dev'));
  }

  // Throttle abuse on public write endpoints.
  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
  });

  // Static uploads
  app.use('/uploads', express.static(uploadsDir));

  // Health check
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/announcements', announcementRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/applications', writeLimiter, applicationRoutes);
  app.use('/api/bookings', writeLimiter, bookingRoutes);
  app.use('/api/reviews', writeLimiter, reviewRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/enquiries', writeLimiter, enquiryRoutes);
  app.use('/api/parents', parentRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/settings', settingsRoutes);

  // Serve the built SPA in production (client/dist), with history fallback.
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
};
