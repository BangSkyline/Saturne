'use client';

import React from 'react';
import { ContainerMetrics } from '@/types';
import { formatBytes, formatBitsPerSecond, formatPercentage, getStatusBadgeColor } from '@/utils/api';

interface ContainerCardProps {
  metrics: ContainerMetrics;
  onClick?: () => void;
}

const ContainerCard: React.FC<ContainerCardProps> = ({ metrics, onClick }) => {
  const isRunning = metrics.status === 'running';
  
  const getProgressBarColor = (percentage: number): string => {
    if (percentage < 50) return 'bg-green-500';
    if (percentage < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const ProgressBar: React.FC<{ value: number; max?: number; label: string }> = ({ 
    value, 
    max = 100, 
    label 
  }) => {
    const percentage = Math.min((value / max) * 100, 100);
    
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-600">
          <span>{label}</span>
          <span>{formatPercentage(value)}</span>
        </div>
        <div className="w-full bg-light-gray rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor(percentage)}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  const MetricItem: React.FC<{ label: string; value: string; icon?: string }> = ({ 
    label, 
    value, 
    icon 
  }) => (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-600 flex items-center">
        {icon && <span className="mr-1">{icon}</span>}
        {label}
      </span>
      <span className="text-xs font-medium text-gray-800">{value}</span>
    </div>
  );

  return (
    <div
      className={`
        bg-white rounded-lg shadow-md border border-gray-200 p-4 
        transition-all duration-300 hover:shadow-lg hover:scale-105 
        cursor-pointer relative overflow-hidden
        ${isRunning ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'}
      `}
      onClick={onClick}
    >
      {/* Status indicator */}
      <div className="absolute top-2 right-2">
        <div className={`
          w-3 h-3 rounded-full 
          ${isRunning ? 'bg-green-500 animate-pulse-slow' : 'bg-red-500'}
        `} />
      </div>

      {/* Header */}
      <div className="mb-3">
        <h3 className="font-bold text-purple-600 text-lg truncate pr-6">
          {metrics.name}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500 font-mono">
            {metrics.id}
          </span>
          <span className={`
            px-2 py-1 rounded-full text-xs font-medium
            ${getStatusBadgeColor(metrics.status)}
          `}>
            {metrics.status}
          </span>
        </div>
      </div>

      {/* Metrics */}
      {isRunning ? (
        <div className="space-y-3">
          {/* CPU Usage */}
          <ProgressBar 
            value={metrics.cpuPercent} 
            label="CPU" 
          />

          {/* Memory Usage */}
          <ProgressBar 
            value={metrics.memoryPercent} 
            label="Mémoire" 
          />

          {/* Network Stats */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
            <MetricItem
              label="↓ RX"
              value={formatBitsPerSecond(metrics.networkRx)}
              icon="📥"
            />
            <MetricItem
              label="↑ TX"
              value={formatBitsPerSecond(metrics.networkTx)}
              icon="📤"
            />
          </div>

          {/* Memory Details */}
          <div className="grid grid-cols-2 gap-2">
            <MetricItem
              label="RAM Utilisé :"
              value={formatBytes(metrics.memoryUsage)}
            />
            <MetricItem
              label="RAM Disponible :"
              value={formatBytes(metrics.memoryLimit)}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center py-8 text-gray-500">
          <div className="text-center">
            <div className="text-2xl mb-2">⏸️</div>
            <p className="text-sm">Conteneur arrêté</p>
          </div>
        </div>
      )}

      {/* Last updated */}
      <div className="mt-3 pt-2 border-t border-gray-100">
        <p className="text-xs text-gray-400 text-center">
          Mis à jour: {new Date(metrics.timestamp).toLocaleTimeString()}
        </p>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-light-gold/10 to-gold/10 opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
};

export default ContainerCard;

