'use client';
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

let socketInstance: Socket | null = null;

export function useSocket(isAdmin = false) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      });
    }

    socketRef.current = socketInstance;

    socketInstance.on('connect', () => {
      console.log('🔌 Socket connected:', socketInstance?.id);
      if (isAdmin) {
        socketInstance?.emit('join_admin');
      }
    });

    socketInstance.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    return () => {
      // Don't disconnect on unmount — keep shared instance alive
    };
  }, [isAdmin]);

  const on = (event: string, callback: (...args: any[]) => void) => {
    socketInstance?.on(event, callback);
    return () => { socketInstance?.off(event, callback); };
  };

  const emit = (event: string, data?: any) => {
    socketInstance?.emit(event, data);
  };

  return { socket: socketRef.current, on, emit };
}
