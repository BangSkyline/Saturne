'use client';

import React from 'react';
import { SystemStats as SystemStatsType } from '@/types';
import { formatPercentage } from '@/utils/api';

interface SystemStatsProps {
  stats: SystemStatsType | null;
  isConnected: boolean;
}

const SystemStats: React.FC<SystemStatsProps> = ({ stats, isConnected }) => {
  const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    icon: string; 
    color: string;
    subtitle?: string;
  }> = ({ title, value, icon, color, subtitle }) => (
    <div className={`bg-white rounded-lg shadow-md p-4 border-l-4 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );

  const ConnectionStatus: React.FC = () => (
    <div className={`
      flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium
      ${isConnected 
        ? 'bg-green-100 text-green-800' 
        : 'bg-red-100 text-red-800'
      }
    `}>
      <div className={`
        w-2 h-2 rounded-full 
        ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}
      `} />
      <span>
        {isConnected ? 'Connecté' : 'Déconnecté'}
      </span>
    </div>
  );

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-purple-500">Statistiques Système</h2>
          <ConnectionStatus />
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple"></div>
          <span className="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-purple-700">Statistiques Système</h2>
        <ConnectionStatus />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total de Conteneurs"
          value={stats.totalContainers}
          icon="📦"
          color="border-l-blue-500"
        />
        
        <StatCard
          title="Actifs"
          value={stats.runningContainers}
          icon="🟢"
          color="border-l-green-500"
          subtitle={`${Math.round((stats.runningContainers / Math.max(stats.totalContainers, 1)) * 100)}% actifs`}
        />
        
        <StatCard
          title="Arrêtés"
          value={stats.stoppedContainers}
          icon="🔴"
          color="border-l-red-500"
          subtitle={`${Math.round((stats.stoppedContainers / Math.max(stats.totalContainers, 1)) * 100)}% inactifs`}
        />
        
        <StatCard
          title="Utilisation CPU Moyenne"
          value={formatPercentage(stats.totalCpuUsage)}
          icon="⚡"
          color="border-l-yellow-500"
          subtitle="Utilisation moyenne"
        />
        
        <StatCard
          title="Utilisation de RAM Moyenne"
          value={formatPercentage(stats.totalMemoryUsage)}
          icon="💾"
          color="border-l-purple-500"
          subtitle="Utilisation moyenne"
        />
      </div>

      <div className="mt-4 text-xs text-gray-500 text-center">
        Dernière mise à jour: {new Date(stats.timestamp).toLocaleString()}
      </div>
    </div>
  );
};

export default SystemStats;

