'use client';

import React, { useState, useEffect } from 'react';
import { ContainerMetrics } from '@/types';
import ContainerCard from './ContainerCard';

interface ContainerGridProps {
  containers: ContainerMetrics[];
  onContainerClick?: (container: ContainerMetrics) => void;
}

const ContainerGrid: React.FC<ContainerGridProps> = ({ containers, onContainerClick }) => {
  const [animatingContainers, setAnimatingContainers] = useState<Set<string>>(new Set());
  const [previousContainers, setPreviousContainers] = useState<ContainerMetrics[]>([]);

  useEffect(() => {
    // Détecter les nouveaux conteneurs pour l'animation
    const currentIds = new Set(containers.map(c => c.id));
    const previousIds = new Set(previousContainers.map(c => c.id));
    
    const newContainers = containers.filter(c => !previousIds.has(c.id));
    const removedContainers = previousContainers.filter(c => !currentIds.has(c.id));

    if (newContainers.length > 0) {
      const newIds = new Set(newContainers.map(c => c.id));
      setAnimatingContainers(newIds);
      
      // Retirer l'animation après un délai
      setTimeout(() => {
        setAnimatingContainers(new Set());
      }, 1000);
    }

    setPreviousContainers(containers);
  }, [containers, previousContainers]);

  const getGridColumns = (count: number): string => {
    if (count === 0) return 'grid-cols-1';
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-1 md:grid-cols-2';
    if (count <= 4) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4';
    if (count <= 6) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3';
    if (count <= 9) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3';
    return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
  };

  const sortedContainers = [...containers].sort((a, b) => {
    // Trier par statut (running en premier) puis par nom
    if (a.status === 'running' && b.status !== 'running') return -1;
    if (a.status !== 'running' && b.status === 'running') return 1;
    return a.name.localeCompare(b.name);
  });

  if (containers.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Aucun conteneur détecté
          </h3>
          <p className="text-gray-500">
            Démarrez des conteneurs Docker pour voir leurs métriques ici.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header avec compteurs */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-black-700">
          Conteneurs ({containers.length})
        </h2>
        <div className="flex space-x-4 text-sm">
          <span className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            En cours: {containers.filter(c => c.status === 'running').length}
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            Arrêtés: {containers.filter(c => c.status !== 'running').length}
          </span>
        </div>
      </div>

      {/* Grille de conteneurs */}
      <div className={`grid gap-4 ${getGridColumns(containers.length)}`}>
        {sortedContainers.map((container) => (
          <div
            key={container.id}
            className={`
              transition-all duration-500 ease-out
              ${animatingContainers.has(container.id) 
                ? 'animate-bounce-slow scale-105' 
                : 'scale-100'
              }
            `}
          >
            <ContainerCard
              metrics={container}
              onClick={() => onContainerClick?.(container)}
            />
          </div>
        ))}
      </div>

      {/* Légende */}
      <div className="bg-light-gray rounded-lg p-4">
        <h4 className="font-medium text-gray-700 mb-2">Légendes :</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-xs text-gray-600">
          <div className="flex items-center">
            <span className="mr-2">📥</span>
            RX : Données reçues
          </div>
          <div className="flex items-center">
            <span className="mr-2">📤</span>
            TX : Données envoyées
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
            CPU/RAM &lt; 50%
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded mr-2"></div>
            CPU/RAM 50-80%
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded mr-2"></div>
            CPU/RAM &gt; 80%
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContainerGrid;

