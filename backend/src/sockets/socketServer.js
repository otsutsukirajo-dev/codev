let io = null;

export function setSocketServer(server) {
  io = server;
}

export function getSocketServer() {
  return io;
}
