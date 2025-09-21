export interface ContainerMetrics {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'paused' | 'restarting';
  cpuPercent: number;
  memoryPercent: number;
  memoryUsage: number;
  memoryLimit: number;
  networkRx: number;
  networkTx: number;
  timestamp: Date;
}

export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  status: string;
  state: string;
  created: Date;
  ports: Array<{
    privatePort: number;
    publicPort?: number;
    type: string;
  }>;
}

export interface SystemStats {
  totalContainers: number;
  runningContainers: number;
  stoppedContainers: number;
  totalCpuUsage: number;
  totalMemoryUsage: number;
  timestamp: Date;
}

export interface WebSocketMessage {
  type: 'metrics' | 'container_event' | 'system_stats';
  data: ContainerMetrics[] | ContainerInfo | SystemStats;
  timestamp: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: Date;
  error?: string;
}

