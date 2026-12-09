import app from './app';
import { createServer } from 'node:http';
import { env } from './config/env';
import { initSocketServer } from './sockets/socket';

console.log(
  '1. Env loaded, PORT =',
  env.PORT,
  'isProduction =',
  env.isProduction,
);

const server = createServer(app);

// Initialize Socket.IO
initSocketServer(server);

console.log('2. Socket.IO initialized');

server.listen(env.PORT, '0.0.0.0', () => {
  console.log(`Server is running on 0.0.0.0:${env.PORT}`);
});

// Capture startup errors (e.g., EADDRINUSE)
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${env.PORT} is already in use.`);
  } else {
    console.error('Failed to start server:', error.message);
  }
  process.exit(1);
});
