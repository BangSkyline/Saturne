import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { ContainerMetrics, WebSocketMessage } from './types';

export class WebSocketManager {
  private wss: WebSocketServer;
  private clients: Set<WebSocket> = new Set();

  constructor(server: Server) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws'
    });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket connection established');
      this.clients.add(ws);

      ws.on('close', () => {
        console.log('WebSocket connection closed');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });

      // Envoyer un message de bienvenue
      this.sendToClient(ws, {
        type: 'system_stats',
        data: {
          totalContainers: 0,
          runningContainers: 0,
          stoppedContainers: 0,
          totalCpuUsage: 0,
          totalMemoryUsage: 0,
          timestamp: new Date()
        },
        timestamp: new Date()
      });
    });
  }

  private sendToClient(ws: WebSocket, message: WebSocketMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(message));
      } catch (error) {
        console.error('Error sending message to client:', error);
        this.clients.delete(ws);
      }
    }
  }

  broadcastMetrics(metrics: ContainerMetrics[]): void {
    const message: WebSocketMessage = {
      type: 'metrics',
      data: metrics,
      timestamp: new Date()
    };

    this.clients.forEach((client) => {
      this.sendToClient(client, message);
    });
  }

  broadcastContainerEvent(container: any, eventType: 'start' | 'stop' | 'die' | 'create' | 'destroy'): void {
    const message: WebSocketMessage = {
      type: 'container_event',
      data: {
        ...container,
        eventType
      },
      timestamp: new Date()
    };

    this.clients.forEach((client) => {
      this.sendToClient(client, message);
    });
  }

  broadcastSystemStats(stats: any): void {
    const message: WebSocketMessage = {
      type: 'system_stats',
      data: stats,
      timestamp: new Date()
    };

    this.clients.forEach((client) => {
      this.sendToClient(client, message);
    });
  }

  getConnectedClientsCount(): number {
    return this.clients.size;
  }

  close(): void {
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.close();
      }
    });
    this.wss.close();
  }
}

