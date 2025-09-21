import * as fs from "fs";
import * as http from "http";
import { ContainerMetrics, ContainerInfo } from "./types";

export class DockerClient {
  private socketPath = "/var/run/docker.sock";
  private apiUrl = process.env.DOCKER_API_URL || null;

  constructor() {
    if (!this.apiUrl && !fs.existsSync(this.socketPath)) {
      console.warn("⚠️ Docker socket not found. Running in mock mode.");
    } else if (this.apiUrl) {
      console.log(`🔌 Using Docker API via proxy: ${this.apiUrl}`);
    } else {
      console.log("🔌 Using local Docker socket");
    }
  }

  private async makeRequest(path: string, method: string = "GET"): Promise<any> {
    // Mode proxy HTTP
    if (this.apiUrl) {
      const res = await fetch(`${this.apiUrl}${path}`, { method });
      if (!res.ok) {
        throw new Error(`Docker API error: ${res.status} ${res.statusText}`);
      }
      return res.json();
    }

    // Mode socket Unix
    return new Promise((resolve, reject) => {
      const options = {
        socketPath: this.socketPath,
        path,
        method,
        headers: { "Content-Type": "application/json" },
      };

      const req = http.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const result = data ? JSON.parse(data) : {};
            resolve(result);
          } catch (error) {
            reject(new Error(`Failed to parse JSON: ${error}`));
          }
        });
      });

      req.on("error", (error) => reject(error));
      req.end();
    });
  }

  async listContainers(): Promise<ContainerInfo[]> {
    try {
      const containers = await this.makeRequest("/containers/json?all=true");
      return containers.map((container: any) => ({
        id: container.Id.substring(0, 12),
        name: container.Names[0].replace("/", ""),
        image: container.Image,
        status: container.Status,
        state: container.State,
        created: new Date(container.Created * 1000),
        ports: container.Ports.map((port: any) => ({
          privatePort: port.PrivatePort,
          publicPort: port.PublicPort,
          type: port.Type,
        })),
      }));
    } catch (error) {
      console.error("Error listing containers:", error);
      return this.getMockContainers();
    }
  }

  async getContainerStats(containerId: string): Promise<ContainerMetrics | null> {
    try {
      const stats = await this.makeRequest(`/containers/${containerId}/stats?stream=false`);
      const container = await this.makeRequest(`/containers/${containerId}/json`);
      return this.parseContainerStats(stats, container);
    } catch (error) {
      console.error(`Error getting stats for container ${containerId}:`, error);
      return null;
    }
  }

  async getAllContainerMetrics(): Promise<ContainerMetrics[]> {
    try {
      const containers = await this.listContainers();
      const metrics: ContainerMetrics[] = [];

      for (const container of containers) {
        if (container.state === "running") {
          const stats = await this.getContainerStats(container.id);
          if (stats) metrics.push(stats);
        } else {
          metrics.push({
            id: container.id,
            name: container.name,
            status: container.state as any,
            cpuPercent: 0,
            memoryPercent: 0,
            memoryUsage: 0,
            memoryLimit: 0,
            networkRx: 0,
            networkTx: 0,
            timestamp: new Date(),
          });
        }
      }

      return metrics;
    } catch (error) {
      console.error("Error getting all container metrics:", error);
      return this.getMockMetrics();
    }
  }

  private parseContainerStats(stats: any, container: any): ContainerMetrics {
    const cpuDelta =
      stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
    const systemDelta =
      stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
    const cpuPercent =
      systemDelta > 0
        ? (cpuDelta / systemDelta) * stats.cpu_stats.online_cpus * 100
        : 0;

    const memoryUsage = stats.memory_stats.usage || 0;
    const memoryLimit = stats.memory_stats.limit || 0;
    const memoryPercent = memoryLimit > 0 ? (memoryUsage / memoryLimit) * 100 : 0;

    let networkRx = 0;
    let networkTx = 0;
    if (stats.networks) {
      Object.values(stats.networks).forEach((network: any) => {
        networkRx += network.rx_bytes || 0;
        networkTx += network.tx_bytes || 0;
      });
    }

    return {
      id: container.Id.substring(0, 12),
      name: container.Name.replace("/", ""),
      status: container.State.Status,
      cpuPercent: Math.round(cpuPercent * 100) / 100,
      memoryPercent: Math.round(memoryPercent * 100) / 100,
      memoryUsage,
      memoryLimit,
      networkRx,
      networkTx,
      timestamp: new Date(),
    };
  }

  // Mock methods pour dev
  private getMockContainers(): ContainerInfo[] {
    return [
      { id: "mock1234567", name: "nginx-proxy", image: "nginx:latest", status: "Up 2 hours", state: "running", created: new Date(), ports: [] },
      { id: "mock2345678", name: "redis-cache", image: "redis:alpine", status: "Up 1 hour", state: "running", created: new Date(), ports: [] },
      { id: "mock3456789", name: "postgres-db", image: "postgres:13", status: "Exited", state: "exited", created: new Date(), ports: [] },
    ];
  }

  private getMockMetrics(): ContainerMetrics[] {
    return [
      { id: "mock1234567", name: "nginx-proxy", status: "running", cpuPercent: 10, memoryPercent: 30, memoryUsage: 100, memoryLimit: 1000, networkRx: 1000, networkTx: 500, timestamp: new Date() },
      { id: "mock2345678", name: "redis-cache", status: "running", cpuPercent: 5, memoryPercent: 20, memoryUsage: 50, memoryLimit: 500, networkRx: 500, networkTx: 200, timestamp: new Date() },
    ];
  }
}

