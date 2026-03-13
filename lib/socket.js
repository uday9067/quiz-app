import { io } from 'socket.io-client';
import { createContext, useContext, useEffect, useState } from 'react';

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;

    const initSocket = async () => {
      try {
        // For Vercel, use the current origin
        const socketUrl = process.env.NODE_ENV === 'production' 
          ? window.location.origin 
          : 'http://localhost:3000';
        
        console.log('Connecting to socket at:', socketUrl);
        
        // Initialize socket server
        await fetch('/api/socket');
        
        const socketConnection = io(socketUrl, {
          path: '/api/socket',
          transports: ['websocket', 'polling'],
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          timeout: 20000
        });
        
        socketConnection.on('connect', () => {
          console.log('Socket connected:', socketConnection.id);
          setIsConnected(true);
        });
        
        socketConnection.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          setIsConnected(false);
        });
        
        socketConnection.on('disconnect', () => {
          console.log('Socket disconnected');
          setIsConnected(false);
        });
        
        setSocket(socketConnection);
      } catch (error) {
        console.error('Failed to initialize socket:', error);
      }
    };

    initSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};