import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../services/api.js';

export function useSocket(userId) {
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('disconnected');

  useEffect(() => {
    if (!userId) {
      setSocket(null);
      setStatus('disconnected');
      return;
    }

    const connection = io(API_BASE_URL || window.location.origin, {
      path: '/api/socket.io',
      withCredentials: true,
      transports: ['websocket'],
      reconnection: true,
    });

    setSocket(connection);
    setStatus('connecting');

    connection.on('connect', () => setStatus('connected'));
    connection.on('disconnect', () => setStatus('disconnected'));
    connection.on('connect_error', () => setStatus('error'));

    return () => connection.disconnect();
  }, [userId]);

  return { socket, status };
}
