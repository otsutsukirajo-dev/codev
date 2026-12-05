import { Server } from 'socket.io';
import cookie from 'cookie';
import { environment } from './environment.js';
import { findAuthenticatedUser } from '../services/user.service.js';
import { registerSocketHandlers } from '../sockets/socketHandler.js';

export function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    path: '/api/socket.io',

    cors: {
      origin: environment.clientOrigins,
      credentials: true,
      methods: ['GET', 'POST'],
    },

    allowRequest(request, callback) {
      const origin = request.headers.origin;

      if (!origin || !environment.clientOrigins.includes(origin)) {
        return callback('ORIGIN_NOT_ALLOWED', false);
      }

      return callback(null, true);
    },

    maxHttpBufferSize: 16 * 1024,
  });

  io.use(async (socket, next) => {
    try {
      const cookies = cookie.parse(
        socket.handshake.headers.cookie ?? '',
      );

      const token = cookies[environment.authCookieName];

      socket.data.user = await findAuthenticatedUser(token);

      return next();
    } catch (error) {
      const authError = new Error('Authentification requise.');

      authError.data = {
        code: error?.code ?? 'AUTH_REQUIRED',
      };

      return next(authError);
    }
  });

  registerSocketHandlers(io);

  return io;
}
