import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import url from 'url';
import db from '../config/db.js';

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'access-secret-key';

const clients = new Map<number, WebSocket[]>();

export class NotificationService {
  static init(server: Server) {
    const wss = new WebSocketServer({ noServer: true });

    server.on('upgrade', (request, socket, head) => {
      const parsedUrl = url.parse(request.url || '', true);
      const token = parsedUrl.query.token as string;

      if (!token) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }

      try {
        const payload = jwt.verify(token, JWT_ACCESS_SECRET) as any;
        request.headers['user-payload'] = JSON.stringify(payload);
        
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
      } catch (err) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
      }
    });

    wss.on('connection', (ws: WebSocket, request) => {
      const payloadStr = request.headers['user-payload'] as string;
      if (!payloadStr) {
        ws.close(1008, 'Unauthorized');
        return;
      }
      const payload = JSON.parse(payloadStr);
      const userId = payload.userId;

      if (!clients.has(userId)) {
        clients.set(userId, []);
      }
      clients.get(userId)!.push(ws);

      ws.on('close', () => {
        const userSockets = clients.get(userId);
        if (userSockets) {
          const index = userSockets.indexOf(ws);
          if (index !== -1) {
            userSockets.splice(index, 1);
          }
          if (userSockets.length === 0) {
            clients.delete(userId);
          }
        }
      });

      ws.send(JSON.stringify({ type: 'welcome', message: 'Connected to notification service' }));
    });
  }

  static async sendNotification(userId: number, payload: { title: string; message: string; type: string }) {
    try {
      const result = await db.query(
        `INSERT INTO notifications (user_id, title, message, type, is_read)
         VALUES ($1, $2, $3, $4, false)
         RETURNING id, user_id, title, message, type, is_read, created_at`,
        [userId, payload.title, payload.message, payload.type || 'system']
      );
      const notification = result.rows[0];

      const userSockets = clients.get(userId);
      if (userSockets && userSockets.length > 0) {
        const messageStr = JSON.stringify({ type: 'notification', data: notification });
        userSockets.forEach((ws) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(messageStr);
          }
        });
      }

      return notification;
    } catch (err) {
      console.error('Failed to send notification:', err);
    }
  }

  static async broadcastNotification(payload: { title: string; message: string; type: string }) {
    try {
      const usersResult = await db.query('SELECT id FROM users');
      const userIds = usersResult.rows.map((row: any) => row.id);

      for (const userId of userIds) {
        await this.sendNotification(userId, payload);
      }
    } catch (err) {
      console.error('Failed to broadcast notification:', err);
    }
  }

  static async broadcastNewEvent(event: any) {
    try {
      const result = await db.query(
        `SELECT id FROM users 
         WHERE (notification_settings->>'newEvents')::boolean = true`
      );
      const userIds = result.rows.map((r: any) => r.id);
      
      for (const userId of userIds) {
        if (userId === event.organizer_id) continue;

        await this.sendNotification(userId, {
          title: 'New Event Available!',
          message: `A new event "${event.title}" is now open for bookings!`,
          type: 'event'
        });
      }
    } catch (err) {
      console.error('Failed to broadcast new event notification:', err);
    }
  }
}
