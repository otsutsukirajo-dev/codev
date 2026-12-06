
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import conversationRoutes from './routes/conversation.routes.js';
import invitationRoutes from './routes/invitation.routes.js';
import requestRoutes from './routes/request.routes.js';
import workerRoutes from './routes/worker.routes.js';

import { environment } from './config/environment.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

const app = express();

// Configuration du proxy Nginx dans Docker
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: environment.clientOrigins,
  credentials: true,
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api', (request, response, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return next();
  }

  if (environment.clientOrigins.includes(request.get('origin'))) {
    return next();
  }

  return response.status(403).json({
    error: 'ORIGIN_NOT_ALLOWED',
    message: 'Cette origine n’est pas autorisée.',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/invitations', invitationRoutes);

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'ouvrier-api',
  });
});

app.use((_request, response) => {
  response.status(404).json({
    error: 'Route introuvable.',
  });
});

app.use(errorMiddleware);

export default app;
