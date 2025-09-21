import { ContainerMetrics, ContainerInfo, SystemStats, ApiResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async getMetrics(): Promise<ApiResponse<ContainerMetrics[]>> {
    return this.request<ContainerMetrics[]>('/metrics');
  }

  async getContainerDetails(id: string, timeRange: string = '1h'): Promise<ApiResponse<{
    current: ContainerMetrics;
    history: ContainerMetrics[];
  }>> {
    return this.request(`/metrics/${id}?timeRange=${timeRange}`);
  }

  async getContainers(): Promise<ApiResponse<ContainerInfo[]>> {
    return this.request<ContainerInfo[]>('/containers');
  }

  async getSystemStats(): Promise<ApiResponse<SystemStats>> {
    return this.request<SystemStats>('/system/stats');
  }

  async getHealth(): Promise<ApiResponse<{
    status: string;
    timestamp: Date;
    connectedClients: number;
  }>> {
    return this.request('/health');
  }
}

export const apiClient = new ApiClient();

// Utilitaires de formatage
export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatBitsPerSecond = (bytes: number): string => {
  const bits = bytes * 8;
  if (bits === 0) return '0 bps';
  const k = 1000;
  const sizes = ['bps', 'Kbps', 'Mbps', 'Gbps'];
  const i = Math.floor(Math.log(bits) / Math.log(k));
  return parseFloat((bits / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatPercentage = (value: number): string => {
  return `${Math.round(value * 100) / 100}%`;
};

export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'running':
      return 'text-green-600';
    case 'stopped':
    case 'exited':
      return 'text-red-600';
    case 'paused':
      return 'text-yellow-600';
    case 'restarting':
      return 'text-blue-600';
    default:
      return 'text-gray-600';
  }
};

export const getStatusBadgeColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'running':
      return 'bg-green-100 text-green-800';
    case 'stopped':
    case 'exited':
      return 'bg-red-100 text-red-800';
    case 'paused':
      return 'bg-yellow-100 text-yellow-800';
    case 'restarting':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

