import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import { DockerClient } from './docker';
import { DatabaseClient } from './db';
import { WebSocketManager } from './ws';
import { ContainerMetrics, SystemStats } from './types';

const app = express();
const server = createServer(app);
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
if (isNaN(port)) {
  console.warn('Invalid PORT value, defaulting to 3001');
}

// Middleware
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json());

// Initialisation des clients
const dockerClient = new DockerClient();
const dbClient = new DatabaseClient();
const wsManager = new WebSocketManager(server);

// Variables globales pour le cache
let lastMetrics: ContainerMetrics[] = [];
let metricsCollectionInterval: NodeJS.Timeout;

// Routes API
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date(),
    connectedClients: wsManager.getConnectedClientsCount()
  });
});

app.get('/metrics', async (req, res) => {
  try {
    const metrics = await dockerClient.getAllContainerMetrics();
    res.json({
      success: true,
      data: metrics,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error getting metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get container metrics',
      timestamp: new Date()
    });
  }
});

app.get('/metrics/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { timeRange = '1h' } = req.query;
    
    // Obtenir les métriques actuelles
    const currentMetrics = await dockerClient.getContainerStats(id);
    
    // Obtenir l'historique depuis InfluxDB
    const history = await dbClient.getContainerHistory(id, timeRange as string);
    
    res.json({
      success: true,
      data: {
        current: currentMetrics,
        history: history
      },
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error getting container details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get container details',
      timestamp: new Date()
    });
  }
});

app.get('/containers', async (req, res) => {
  try {
    const containers = await dockerClient.listContainers();
    res.json({
      success: true,
      data: containers,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error listing containers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to list containers',
      timestamp: new Date()
    });
  }
});

app.get('/system/stats', async (req, res) => {
  try {
    const containers = await dockerClient.listContainers();
    const runningContainers = containers.filter(c => c.state === 'running');
    const stoppedContainers = containers.filter(c => c.state !== 'running');
    
    // Calculer les statistiques système
    const totalCpuUsage = lastMetrics.reduce((sum, metric) => sum + metric.cpuPercent, 0);
    const totalMemoryUsage = lastMetrics.reduce((sum, metric) => sum + metric.memoryPercent, 0);
    
    const systemStats: SystemStats = {
      totalContainers: containers.length,
      runningContainers: runningContainers.length,
      stoppedContainers: stoppedContainers.length,
      totalCpuUsage: totalCpuUsage / Math.max(runningContainers.length, 1),
      totalMemoryUsage: totalMemoryUsage / Math.max(runningContainers.length, 1),
      timestamp: new Date()
    };
    
    res.json({
      success: true,
      data: systemStats,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error getting system stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get system stats',
      timestamp: new Date()
    });
  }
});

// Fonction de collecte périodique des métriques
async function collectMetrics(): Promise<void> {
  try {
    console.log('Collecting container metrics...');
    const metrics = await dockerClient.getAllContainerMetrics();
    
    // Mettre à jour le cache
    lastMetrics = metrics;
    
    // Sauvegarder en base de données
    await dbClient.writeMetrics(metrics);
    
    // Diffuser via WebSocket
    wsManager.broadcastMetrics(metrics);
    
    // Calculer et diffuser les statistiques système
    const containers = await dockerClient.listContainers();
    const runningContainers = containers.filter(c => c.state === 'running');
    const stoppedContainers = containers.filter(c => c.state !== 'running');
    
    const totalCpuUsage = metrics.reduce((sum, metric) => sum + metric.cpuPercent, 0);
    const totalMemoryUsage = metrics.reduce((sum, metric) => sum + metric.memoryPercent, 0);
    
    const systemStats: SystemStats = {
      totalContainers: containers.length,
      runningContainers: runningContainers.length,
      stoppedContainers: stoppedContainers.length,
      totalCpuUsage: totalCpuUsage / Math.max(runningContainers.length, 1),
      totalMemoryUsage: totalMemoryUsage / Math.max(runningContainers.length, 1),
      timestamp: new Date()
    };
    
    wsManager.broadcastSystemStats(systemStats);
    
  } catch (error) {
    console.error('Error collecting metrics:', error);
  }
}

// Démarrage du serveur
async function startServer(): Promise<void> {
  try {
    // Initialiser la base de données
    await dbClient.initialize();
    
    // Démarrer la collecte périodique des métriques (toutes les 5 secondes)
    metricsCollectionInterval = setInterval(collectMetrics, 5000);
    
    // Collecter les métriques immédiatement
    await collectMetrics();
    
    server.listen(port, '0.0.0.0', () => {
      console.log(`Docker Monitor Backend running on port ${port}`);
      console.log(`WebSocket endpoint: ws://localhost:${port}/ws`);
      console.log(`Health check: http://localhost:${port}/health`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
}

// Gestion de l'arrêt propre
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  
  if (metricsCollectionInterval) {
    clearInterval(metricsCollectionInterval);
  }
  
  wsManager.close();
  await dbClient.close();
  
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  
  if (metricsCollectionInterval) {
    clearInterval(metricsCollectionInterval);
  }
  
  wsManager.close();
  await dbClient.close();
  
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Démarrer le serveur
startServer();

