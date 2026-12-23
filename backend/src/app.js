import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import academicsRoutes from './routes/academicsRoutes.js';
import cmsRoutes from './routes/cmsRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import materialRoutes from './routes/materialRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'school-os-mern', version: 'v1', timestamp: new Date().toISOString() });
});

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', service: 'school-os-mern', version: 'v1', timestamp: new Date().toISOString() });
});

const mountV1 = (prefix) => {
  app.use(`${prefix}/auth`, authLimiter, authRoutes);
  app.use(`${prefix}/students`, studentRoutes);
  app.use(`${prefix}/attendance`, attendanceRoutes);
  app.use(`${prefix}/fees`, feeRoutes);
  app.use(`${prefix}/agents`, agentRoutes);
  app.use(`${prefix}/dashboard`, dashboardRoutes);
  app.use(`${prefix}/leads`, leadRoutes);
  app.use(`${prefix}/academics`, academicsRoutes);
  app.use(`${prefix}/cms`, cmsRoutes);
  app.use(`${prefix}/audit`, auditRoutes);
  app.use(`${prefix}/public`, publicRoutes);
  app.use(`${prefix}/materials`, materialRoutes);
  app.use(`${prefix}/notifications`, notificationRoutes);
};

mountV1('/api/v1');
mountV1('/api');

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
