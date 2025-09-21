'use client';

import React, { useState, useEffect } from 'react';
import { ContainerMetrics, SystemStats as SystemStatsType, WebSocketMessage } from '@/types';
import { useWebSocket } from '@/hooks/useWebSocket';
import { apiClient } from '@/utils/api';
import ContainerGrid from '@/components/ContainerGrid';
import SystemStats from '@/components/SystemStats';

const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws';

export default function Dashboard() {
  const [containers, setContainers] = useState<ContainerMetrics[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStatsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedContainer, setSelectedContainer] = useState<ContainerMetrics | null>(null);

  const { isConnected, lastMessage, reconnect } = useWebSocket(WEBSOCKET_URL);

  // Charger les données initiales
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [metricsResponse, statsResponse] = await Promise.all([
          apiClient.getMetrics(),
          apiClient.getSystemStats()
        ]);

        if (metricsResponse.success) {
          setContainers(metricsResponse.data);
        }

        if (statsResponse.success) {
          setSystemStats(statsResponse.data);
        }
      } catch (err) {
        console.error('Error loading initial data:', err);
        setError('Erreur lors du chargement des données. Vérifiez que le backend est démarré.');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Traiter les messages WebSocket
  useEffect(() => {
    if (!lastMessage) return;

    try {
      switch (lastMessage.type) {
        case 'metrics':
          const metricsData = lastMessage.data as ContainerMetrics[];
          setContainers(metricsData);
          break;

        case 'system_stats':
          const statsData = lastMessage.data as SystemStatsType;
          setSystemStats(statsData);
          break;

        case 'container_event':
          console.log('Container event received:', lastMessage.data);
          // Recharger les données lors d'événements de conteneur
          apiClient.getMetrics().then(response => {
            if (response.success) {
              setContainers(response.data);
            }
          });
          break;

        default:
          console.log('Unknown message type:', lastMessage.type);
      }
    } catch (err) {
      console.error('Error processing WebSocket message:', err);
    }
  }, [lastMessage]);

  const handleContainerClick = (container: ContainerMetrics) => {
    setSelectedContainer(container);
    // Ici vous pourriez ouvrir un modal avec plus de détails
    console.log('Container clicked:', container);
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    reconnect();
    
    // Recharger les données
    setTimeout(async () => {
      try {
        const [metricsResponse, statsResponse] = await Promise.all([
          apiClient.getMetrics(),
          apiClient.getSystemStats()
        ]);

        if (metricsResponse.success) {
          setContainers(metricsResponse.data);
        }

        if (statsResponse.success) {
          setSystemStats(statsResponse.data);
        }
      } catch (err) {
        console.error('Error retrying:', err);
        setError('Impossible de se connecter au backend.');
      } finally {
        setLoading(false);
      }
    }, 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold text-gray-500 mb-2">
                Chargement du Dashboard Docker
              </h2>
              <p className="text-gray-500">
                Connexion au backend en cours...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center bg-white rounded-lg shadow-md p-8 max-w-md">
              <div className="text-6xl mb-4">⚠️</div>
              <h2 className="text-xl font-semibold text-red-600 mb-2">
                Erreur de Connexion
              </h2>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={handleRetry}
                className="bg-purple text-white px-6 py-2 rounded-lg hover:bg-purple/90 transition-colors"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-gray">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-purple-700">
                🪐 Saturne - Watch Over
              </h1>
              <p className="text-gray-600 mt-1">
                🐳 Surveillance en temps réel du Cosmos
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`
                px-3 py-1 rounded-full text-sm font-medium
                ${isConnected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
                }
              `}>
                {isConnected ? '🟢 En ligne' : '🔴 Hors ligne'}
              </div>
              <button
                onClick={handleRetry}
                className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-700/90 transition-colors text-sm"
              >
                🔄 Actualiser
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* System Stats */}
          <SystemStats stats={systemStats} isConnected={isConnected} />

          {/* Container Grid */}
          <ContainerGrid 
            containers={containers} 
            onContainerClick={handleContainerClick}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-gray-500 text-sm">
            <p>
              Saturne - Surveillance en temps réel du Cosmos | 
              Dernière mise à jour: {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

