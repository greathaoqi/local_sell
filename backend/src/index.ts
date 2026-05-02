import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { WebSocketServer, WebSocket } from 'ws';
import { config } from 'dotenv';
import { pool, query } from './config/database.js';
import { connectRedis } from './config/redis.js';
import routes from './routes/index.js';
import { env } from './config/index.js';

config();

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// 中间件
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// 路由
app.use('/api', routes);

// 404处理
app.use((req, res) => {
  res.status(404).json({ success: false, error: '接口不存在' });
});

// 错误处理
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ success: false, error: '服务器内部错误' });
});

// Socket.io连接处理
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-order', (orderId: string) => {
    socket.join(`order:${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Native WebSocket for mini program (Socket.io not compatible)
const wss = new WebSocketServer({ server, path: '/ws' });
const wsClients = new Map<WebSocket, Set<string>>();

wss.on('connection', (ws) => {
  console.log('WebSocket client connected');

  if (!wsClients.has(ws)) {
    wsClients.set(ws, new Set());
  }

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'join' && msg.room) {
        wsClients.get(ws)?.add(msg.room);
        console.log(`Client joined room: ${msg.room}`);
      }
      if (msg.type === 'leave' && msg.room) {
        wsClients.get(ws)?.delete(msg.room);
      }
      if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
    } catch (e) {
      console.error('WebSocket message parse error:', e);
    }
  });

  ws.on('close', () => {
    wsClients.delete(ws);
    console.log('WebSocket client disconnected');
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    wsClients.delete(ws);
  });
});

// Broadcast function for order services to use
export function broadcastToRoom(room: string, event: string, data: any) {
  const message = JSON.stringify({ type: event, room, data });
  wsClients.forEach((rooms, ws) => {
    if (rooms.has(room) && ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

// 导出io供其他模块使用
export { io };

// 启动服务器
async function start() {
  try {
    // 连接数据库
    await pool.query('SELECT NOW()');
    console.log('Database connected');

    // 连接Redis
    await connectRedis();

    // 启动HTTP服务器
    server.listen(env.port, '0.0.0.0', () => {
      console.log(`Server running at http://0.0.0.0:${env.port}`);
      console.log(`Environment: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
