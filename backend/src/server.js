import { createServer } from 'node:http';
import app from './app.js';
import { environment } from './config/environment.js';
import { createSocketServer } from './config/socket.js';
import { setSocketServer } from './sockets/socketServer.js';

const httpServer = createServer(app);

const io = createSocketServer(httpServer);

setSocketServer(io);

httpServer.listen(environment.port, () => {
  console.log(
    `Handicap Assistance API prête sur http://localhost:${environment.port}`,
  );
  console.log('Socket.IO prêt sur /api/socket.io');
});
