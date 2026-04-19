import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { db } from './config/database';
import authRoutes       from './routes/auth.routes';
import serverRoutes     from './routes/server.routes';
import vmRoutes         from './routes/vm.routes';
import credentialRoutes from './routes/credential.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

const app = express();

// ── Security ──────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc:   ["'self'", "'unsafe-inline'"],
      scriptSrc:  ["'self'"],
      imgSrc:     ["'self'", 'data:'],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: env.ALLOWED_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Strict rate limit on auth
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Demasiados intentos, espera 15 minutos' },
  standardHeaders: true,
  legacyHeaders: false,
}));

// General rate limit
app.use('/api', rateLimit({
  windowMs: env.RATE_LIMIT.windowMs,
  max: env.RATE_LIMIT.max,
  standardHeaders: true,
  legacyHeaders: false,
}));

// ── Body / misc ───────────────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Health ────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', version: '1.0.0' }));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/servers',     serverRoutes);
app.use('/api/vms',         vmRoutes);
app.use('/api/credentials', credentialRoutes);

// ── Error handling ────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await db.connect();
  app.listen(env.PORT, () => {
    console.log(`[API] ServerManager running on http://localhost:${env.PORT}`);
    console.log(`[API] Environment: ${env.NODE_ENV}`);
  });
}

bootstrap().catch((err) => {
  console.error('[API] Bootstrap error:', err);
  process.exit(1);
});

export default app;
