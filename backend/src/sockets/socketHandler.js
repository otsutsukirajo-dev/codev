import { registerMessageSocket } from './message.socket.js';

export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    registerMessageSocket(io, socket);

    socket.emit('socket:ready', {
      status: 'connected',
    });

    console.log(`Socket connecté : utilisateur ${socket.data.user.id}`);
  });
}
