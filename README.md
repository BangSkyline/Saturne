# 🐳 Saturne | Docker Monitor

Une application de monitoring Docker complète avec surveillance en temps réel des conteneurs, développée avec Express.js, Next.js, TypeScript et InfluxDB.

![Saturne](https://img.shields.io/badge/Docker-Monitor-blue?style=for-the-badge&logo=docker)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express&logoColor=white)
![InfluxDB](https://img.shields.io/badge/InfluxDB-22ADF6?style=for-the-badge&logo=influxdb&logoColor=white)

## 📋 Table des Matières

- [Vue d'ensemble](#vue-densemble)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [API Documentation](#api-documentation)

---

## 🎯 Vue d'ensemble

Docker Monitor est une solution complète de surveillance en temps réel pour les environnements Docker. Cette application offre une interface web moderne et intuitive pour monitorer les performances, l'utilisation des ressources et l'état de vos conteneurs Docker.

L'application se compose de quatre composants principaux qui travaillent ensemble pour fournir une expérience de monitoring complète et fluide. Le backend Express.js se connecte au socket proxy, qui est directement connecté via le socket Unix pour collecter les métriques en temps réel, tandis que le frontend Next.js présente ces données dans un dashboard interactif et responsive. InfluxDB sert de base de données time-series pour stocker l'historique des métriques, permettant ainsi l'analyse des tendances et la création de rapports détaillés.

TypeScript pour la sécurité des types, Tailwind CSS pour un design responsive et élégant, et WebSockets/InfluxDB pour les mises à jour en temps réel. socket proxy pour la sécurité et limiter les accès au socket unix. L'architecture modulaire permet une maintenance facile et une extensibilité future, tandis que la containerisation avec Docker assure une portabilité et un déploiement simplifiés.

---

## ✨ Fonctionnalités

### 🔍 Monitoring en Temps Réel :
- **Surveillance continue** : Collecte automatique des métriques toutes les 5 secondes
- **Mises à jour instantanées** : Interface utilisateur mise à jour en temps réel via WebSockets
- **Détection d'événements** : Notification immédiate lors du démarrage/arrêt de conteneurs
- **Indicateurs visuels** : Statut en direct avec animations et codes couleur intuitifs

### 📊 Métriques Détaillées :
- **Utilisation CPU** : Pourcentage d'utilisation avec historique et tendances
- **Consommation mémoire** : Usage et limites avec visualisation graphique
- **Trafic réseau** : Données reçues/envoyées en temps réel (RX/TX en Mbps)
- **État des conteneurs** : Statut détaillé (running, stopped, paused, restarting)
- **Informations système** : Vue d'ensemble des ressources globales

### 🎨 Interface Utilisateur Moderne :
- **Dashboard adaptatif** : Grille auto-scalable selon le nombre de conteneurs
- **Thème personnalisé** : Palette de couleurs cohérente (Light Gray, Gold, Light Gold, Purple)
- **Animations fluides** : Transitions et micro-interactions pour une expérience utilisateur optimale
- **Cartes interactives** : Hover effects et indicateurs visuels pour chaque conteneur

### 📈 Historique et Analyse :
- **Base de données time-series** : Stockage des métriques avec InfluxDB
- **Agrégation des données** : Moyennes et tendances calculées automatiquement

### 🔧 Configuration et Déploiement :
- **Docker Compose** : Orchestration complète des services
- **Variables d'environnement (.env)** : Configuration flexible et sécurisée
- **Mode développement** : Configuration séparée pour le développement local

---

## 🏗️ Architecture

### Vue d'ensemble de l'architecture

L'application Docker Monitor suit une architecture microservices moderne avec séparation claire des responsabilités. Cette approche garantit la scalabilité, la maintenabilité et la robustesse de la solution.

```
+-------------------+
|   Frontend (Next) |
|   Dashboard live  |
+---------+---------+
          ^
          |
          | WebSocket (metrics JSON)
          v
+---------+---------+
| Backend (Express) |
|  - Scrap proxy    |
|  - Envoie metrics |
+---------+---------+
          ^
          |
          | HTTP API (REST JSON)
          v
+---------+---------+
| docker-socket-proxy |
|  (accès filtré)     |
+---------+---------+
          ^
          |
          | UNIX socket sécurisé
          v
+---------+---------+
| Docker Engine     |
| (containers, stats)|
+-------------------+

```

---

# 🛗 Stack :

## 🎨 Frontend (Next.js + TypeScript)

Le frontend est développé avec Next.js App Router et TypeScript, offrant une expérience utilisateur moderne et performante.

**Technologies utilisées :**
- **Next.js 15** : Framework React avec rendu côté serveur et optimisations automatiques
- **TypeScript** : Typage statique pour une meilleure robustesse du code
- **Tailwind CSS** : Framework CSS utilitaire pour un design responsive et cohérent
- **WebSocket API native** : Communication bidirectionnelle en temps réel avec le backend

**Structure des composants :**
- `ContainerCard` : Affichage individuel des métriques de chaque conteneur
- `ContainerGrid` : Grille adaptative pour l'organisation des cartes de conteneurs
- `SystemStats` : Vue d'ensemble des statistiques système globales
- `useWebSocket` : Hook personnalisé pour la gestion des connexions WebSocket

## ⚙️ Backend (Express.js + TypeScript)

Le backend Express.js sert d'intermédiaire entre l'API Docker Engine et le frontend, tout en gérant la persistance des données dans InfluxDB. Il expose une API REST complète et maintient des connexions WebSocket pour les mises à jour en temps réel.

**Fonctionnalités principales :**
- **Scraping Docker API** : Connexion directe au socket proxy (firewall applicatif) qui limite l'accès au socket Unix `/var/run/docker.sock`
- **Collecte périodique** : Récupération automatique des métriques toutes les 5 secondes
- **API REST** : Endpoints pour l'accès aux données actuelles et historiques
- **WebSocket Server** : Diffusion en temps réel des mises à jour aux clients connectés
- **Gestion d'erreurs** : Fallback sur des données mockées en cas d'indisponibilité de Docker

**Modules principaux :**
- `docker.ts` : Interface avec l'API Docker Engine
- `db.ts` : Gestion de la base de données InfluxDB
- `ws.ts` : Serveur WebSocket pour les communications temps réel
- `server.ts` : Serveur Express principal avec routes API

## 📊 Base de Données (InfluxDB)

InfluxDB est utilisée comme base de données time-series pour stocker l'historique des métriques. Cette solution est optimisée pour les données temporelles et offre des performances excellentes pour les requêtes d'agrégation.

**Avantages d'InfluxDB :**
- **Optimisation time-series** : Stockage et requêtes optimisés pour les données temporelles
- **Compression automatique** : Réduction de l'espace disque utilisé
- **Rétention configurable** : Gestion automatique de la durée de vie des données
- **Requêtes Flux** : Langage de requête puissant pour l'analyse des données

## 🧱 Socket Proxy (firewall applicatif)

Pour permettre au backend Express.js de récupérer des métriques Docker (CPU, RAM, réseau, état des conteneurs) sans monter directement /var/run/docker.sock dans le container, ce qui est trop risqué.
Le proxy joue le rôle d’intermédiaire sécurisé entre le backend et le Docker Engine.

- **Sécurité** : Le socket Docker brut (/var/run/docker.sock) donne accès root complet au moteur Docker → extrêmement dangereux si exposé.
- **Avec docker-socket-proxy** : Chaque famille d’endpoint doit être explicitement activée (CONTAINERS=1, STATS=1, etc.). **Tout ce qui n’est pas activé est bloqué. Le proxy est un firewall applicatif pour l’API Docker.**

### 📡 Endpoints accessibles via proxy :

/containers/json?all=true → liste des conteneurs
/containers/{id}/stats?stream=false → stats CPU/RAM/réseau d’un conteneur
/info → infos globales (nombre total de conteneurs, running, stopped)
/version → version du Docker Engine

### ✅ Avantages :

- **Plus besoin de monter /var/run/docker.sock en direct dans le backend.**
- **Autorisations granulaires → seul ce dont tu as besoin est exposé.**
- **Évolutif → si ajout des images ou volumes, ajoute juste de IMAGES=1 ou VOLUMES=1 dans le compose.**

---

## 🔁 Flux de Données

1. **Collecte** : Le backend interroge l'API Docker Engine via le socket Unix
2. **Traitement** : Les données brutes sont transformées en métriques structurées
3. **Stockage** : Les métriques sont sauvegardées dans InfluxDB avec timestamp
4. **Diffusion** : Les données sont envoyées aux clients via WebSocket
5. **Affichage** : Le frontend met à jour l'interface utilisateur en temps réel

## 🪪🔐 Sécurité et Performance

L'architecture intègre plusieurs mesures de sécurité et d'optimisation :

- **Isolation des conteneurs** : Chaque service s'exécute dans son propre conteneur
- **Accès en lecture seule** : Le socket Docker est monté en mode lecture seule
- **Utilisateurs non-root** : Tous les conteneurs s'exécutent avec des utilisateurs dédiés (node, next...)
- **Gestion des erreurs** : Fallback et retry automatiques en cas de défaillance

---

## 📋 Prérequis :

### Logiciels requis
- **Docker** : Version 20.10+ avec Docker Compose V2
- **Node.js** : Version 18+ (pour le développement local si besoin)
- **Git** : Pour cloner le repo

### Ressources système recommandées
- **RAM** : Minimum 500MB
- **Stockage** : Minimum 2GB  d'espace libre pour les images et données

---

## 🚀 Installation

### Installation Rapide (Recommandée)

La méthode la plus simple pour démarrer Docker Monitor est d'utiliser Docker Compose/Portainer avec un réseau Docker MacVLAN (à créer) :

```bash
# 1. Cloner le repository
# 2. Céer un réseau docke MacVlan (cosmos.corp dans le compose portainer
# 2. Choisir le compose à executer (dev, ou spécial via portainer)
```
### ⚠️ ATTENTION
=> Le compose .dev n'installe que la base de donnée, l'app est à démarrer avec npm pour un environnemet de dev
=> Le compose .portainer installe la totalité des conteneurs (clé en main) à condition d'avoir créer le réseau MACVLAN (ici nommé cosmos.corp) ou d'avoir modifier le compose. ATTENTION à bien inclure le fichier caché .env au déploiement du stack.

L'application sera accessible sur navigateur à :
- **Frontend** : http://IP:3000
- **InfluxDB** : http://IP:8086

---

#### Personnalisation des Couleurs

Les couleurs du thème peuvent être modifiées dans `frontend/tailwind.config.ts` :

```typescript
colors: {
  'light-gray': '#e6e6e6',  // Arrière-plan et éléments neutres
  'gold': '#dbb979',        // Actions secondaires et accents
  'light-gold': '#ffdb8d',  // Highlights et états hover
  'purple': '#461044',      // Couleur principale pour headers et CTAs
}
```

## 📖 Utilisation

### Interface Utilisateur

#### Dashboard Principal

Le dashboard principal offre une vue d'ensemble complète de votre environnement Docker :

1. **En-tête** : Affiche le titre de l'application et l'état de connexion
2. **Statistiques Système** : Vue d'ensemble des conteneurs et ressources
3. **Grille de Conteneurs** : Cartes individuelles pour chaque conteneur
4. **Légende** : Explication des indicateurs visuels

#### Cartes de Conteneurs

Chaque conteneur est représenté par une carte interactive contenant :

- **Nom et ID** : Identification du conteneur
- **Statut** : État actuel avec indicateur coloré
- **Métriques CPU** : Pourcentage d'utilisation avec barre de progression
- **Métriques Mémoire** : Usage et limite avec visualisation
- **Trafic Réseau** : Données RX/TX en temps réel
- **Horodatage** : Dernière mise à jour des données

#### Codes Couleur

L'interface utilise un système de codes couleur intuitif :

- 🟢 **Vert** : Conteneur en cours d'exécution, ressources < 50%
- 🟡 **Jaune** : Utilisation modérée des ressources (50-80%)
- 🔴 **Rouge** : Utilisation élevée des ressources (> 80%) ou conteneur arrêté
- 🔵 **Bleu** : Conteneur en cours de redémarrage

### Fonctionnalités Interactives

#### Mises à Jour en Temps Réel

L'interface se met à jour automatiquement grâce aux WebSockets :
- Nouvelles métriques toutes les 5 secondes
- Détection instantanée des changements d'état
- Animations pour les nouveaux conteneurs

#### Navigation et Interaction

- **Bouton Actualiser** : Force la reconnexion et le rechargement des données
- **Indicateur de connexion** : Affiche l'état de la connexion WebSocket

### 🚨 Surveillance et Alertes

#### Détection d'Événements

L'application détecte automatiquement :
- Démarrage de nouveaux conteneurs
- Arrêt de conteneurs existants
- Changements d'état (pause, redémarrage)
- Variations importantes des ressources

---

## 📚 API Documentation

### Endpoints REST

Le backend expose une API REST complète pour accéder aux données de monitoring :

#### GET /health
Vérification de l'état du service backend.

**Réponse :**
```json
{
  "status": "ok",
  "timestamp": "2024-09-19T10:30:00.000Z",
  "connectedClients": 2
}
```

#### GET /metrics
Récupération des métriques actuelles de tous les conteneurs.

**Réponse :**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123456789",
      "name": "nginx-proxy",
      "status": "running",
      "cpuPercent": 15.5,
      "memoryPercent": 45.2,
      "memoryUsage": 134217728,
      "memoryLimit": 2147483648,
      "networkRx": 1048576,
      "networkTx": 524288,
      "timestamp": "2024-09-19T10:30:00.000Z"
    }
  ],
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

#### GET /metrics/:id
Récupération des détails et de l'historique d'un conteneur spécifique.

**Paramètres :**
- `id` : Identifiant du conteneur
- `timeRange` (query) : Période d'historique (1h, 24h, 7d) - défaut: 1h

**Réponse :**
```json
{
  "success": true,
  "data": {
    "current": {
      "id": "abc123456789",
      "name": "nginx-proxy",
      "status": "running",
      "cpuPercent": 15.5,
      "memoryPercent": 45.2,
      "memoryUsage": 134217728,
      "memoryLimit": 2147483648,
      "networkRx": 1048576,
      "networkTx": 524288,
      "timestamp": "2024-09-19T10:30:00.000Z"
    },
    "history": [
      // Array of historical metrics
    ]
  },
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

#### GET /containers
Liste de tous les conteneurs avec leurs informations de base.

**Réponse :**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123456789",
      "name": "nginx-proxy",
      "image": "nginx:latest",
      "status": "Up 2 hours",
      "state": "running",
      "created": "2024-09-19T08:30:00.000Z",
      "ports": [
        {
          "privatePort": 80,
          "publicPort": 8080,
          "type": "tcp"
        }
      ]
    }
  ],
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

#### GET /system/stats
Statistiques globales du système Docker.

**Réponse :**
```json
{
  "success": true,
  "data": {
    "totalContainers": 5,
    "runningContainers": 3,
    "stoppedContainers": 2,
    "totalCpuUsage": 25.7,
    "totalMemoryUsage": 60.3,
    "timestamp": "2024-09-19T10:30:00.000Z"
  },
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

### WebSocket API

#### Connexion
```javascript
const ws = new WebSocket('ws://IP:3001/ws');
```

#### Messages Reçus

**Type: metrics**
```json
{
  "type": "metrics",
  "data": [
    // Array of ContainerMetrics
  ],
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

**Type: system_stats**
```json
{
  "type": "system_stats",
  "data": {
    "totalContainers": 5,
    "runningContainers": 3,
    "stoppedContainers": 2,
    "totalCpuUsage": 25.7,
    "totalMemoryUsage": 60.3,
    "timestamp": "2024-09-19T10:30:00.000Z"
  },
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

**Type: container_event**
```json
{
  "type": "container_event",
  "data": {
    "id": "abc123456789",
    "name": "nginx-proxy",
    "eventType": "start",
    // Additional container info
  },
  "timestamp": "2024-09-19T10:30:00.000Z"
}
```

