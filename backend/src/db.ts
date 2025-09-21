import { InfluxDB, Point, WriteApi, QueryApi } from '@influxdata/influxdb-client';
import { ContainerMetrics } from './types';

export class DatabaseClient {
  private influxDB: InfluxDB;
  private writeApi: WriteApi;
  private queryApi: QueryApi;
  private bucket = 'docker-metrics';
  private org = 'Saturne';

  constructor() {
    const url = process.env.INFLUXDB_URL || 'http://0.0.0.0:8086';
    const token = process.env.INFLUXDB_TOKEN || '4z9z3k8m2p7q1w6e5r4t9y2u0i3o8a2s';
    
    this.influxDB = new InfluxDB({ url, token });
    this.writeApi = this.influxDB.getWriteApi(this.org, this.bucket);
    this.queryApi = this.influxDB.getQueryApi(this.org);

    // Configuration des options d'écriture
    this.writeApi.useDefaultTags({ application: 'Saturne' });
  }

  async writeMetrics(metrics: ContainerMetrics[]): Promise<void> {
    try {
      for (const metric of metrics) {
        const point = new Point('container_metrics')
          .tag('container_id', metric.id)
          .tag('container_name', metric.name)
          .tag('status', metric.status)
          .floatField('cpu_percent', metric.cpuPercent)
          .floatField('memory_percent', metric.memoryPercent)
          .intField('memory_usage', metric.memoryUsage)
          .intField('memory_limit', metric.memoryLimit)
          .intField('network_rx', metric.networkRx)
          .intField('network_tx', metric.networkTx)
          .timestamp(metric.timestamp);

        this.writeApi.writePoint(point);
      }

      await this.writeApi.flush();
    } catch (error) {
      console.error('Error writing metrics to InfluxDB:', error);
    }
  }

  async getContainerHistory(containerId: string, timeRange: string = '1h'): Promise<ContainerMetrics[]> {
    try {
      const query = `
        from(bucket: "${this.bucket}")
          |> range(start: -${timeRange})
          |> filter(fn: (r) => r._measurement == "container_metrics")
          |> filter(fn: (r) => r.container_id == "${containerId}")
          |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
          |> sort(columns: ["_time"], desc: false)
      `;

      const result = await this.queryApi.collectRows(query);
      return result.map((row: any) => ({
        id: row.container_id,
        name: row.container_name,
        status: row.status,
        cpuPercent: row.cpu_percent || 0,
        memoryPercent: row.memory_percent || 0,
        memoryUsage: row.memory_usage || 0,
        memoryLimit: row.memory_limit || 0,
        networkRx: row.network_rx || 0,
        networkTx: row.network_tx || 0,
        timestamp: new Date(row._time)
      }));
    } catch (error) {
      console.error('Error querying container history:', error);
      return [];
    }
  }

  async getAggregatedMetrics(timeRange: string = '1h'): Promise<any[]> {
    try {
      const query = `
        from(bucket: "${this.bucket}")
          |> range(start: -${timeRange})
          |> filter(fn: (r) => r._measurement == "container_metrics")
          |> filter(fn: (r) => r._field == "cpu_percent" or r._field == "memory_percent")
          |> aggregateWindow(every: 1m, fn: mean, createEmpty: false)
          |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
          |> sort(columns: ["_time"], desc: false)
      `;

      return await this.queryApi.collectRows(query);
    } catch (error) {
      console.error('Error querying aggregated metrics:', error);
      return [];
    }
  }

  async close(): Promise<void> {
    try {
      await this.writeApi.close();
    } catch (error) {
      console.error('Error closing InfluxDB connection:', error);
    }
  }

  // Méthode pour initialiser la base de données (création du bucket si nécessaire)
  async initialize(): Promise<void> {
    try {
      console.log('Database client initialized');
    } catch (error) {
      console.error('Error initializing database:', error);
    }
  }
}

