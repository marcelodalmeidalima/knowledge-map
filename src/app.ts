import express from 'express';
import cors from 'cors';
import { errorHandler } from '@/shared/middlewares/errorHandler';
import { sendSuccess } from '@/shared/utils/response';
import router from '@/routes/index';

const app = express();

// Global middlewares
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check — no auth required (infra probe)
app.get('/health', (_req, res) => {
  sendSuccess(res, { status: 'ok' }, 'Service is running');
});

// Domain routes
app.use('/api', router);

// Error handler — must be last middleware
app.use(errorHandler);

export default app;
