'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const alertWsUrl =
      process.env.NEXT_PUBLIC_ALERT_WS_URL ||
      (process.env.NEXT_PUBLIC_ALERT_API_URL && !process.env.NEXT_PUBLIC_ALERT_API_URL.includes(':8080')
        ? process.env.NEXT_PUBLIC_ALERT_API_URL
        : 'http://localhost:3007');

    socket = io(alertWsUrl, {
      path: '/alerts',
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 1000,
    });
  }
  return socket;
}

export function connectAlertFeed(token: string) {
  const s = getSocket();
  s.auth = { token };
  if (!s.connected) {
    s.connect();
  }
  return s;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
