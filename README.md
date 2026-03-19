<div align="center">

# 🤖 ROBOT ARENA

### ⚔️ Application Décentralisée de Combat de Robots NFT

<br/>

[![Solidity](https://img.shields.io/badge/Solidity-^0.8.0-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r128-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Web3.js](https://img.shields.io/badge/Web3.js-4.x-F16822?style=for-the-badge&logo=web3dotjs&logoColor=white)](https://web3js.readthedocs.io/)
[![Ethereum](https://img.shields.io/badge/Ethereum-ERC--721-3C3C3D?style=for-the-badge&logo=ethereum&logoColor=white)](https://ethereum.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-5dcaa5?style=for-the-badge)](LICENSE)

<br/>

**Créez votre robot NFT, entraînez-le, combattez d'autres joueurs et échangez-le sur la marketplace — le tout sur la blockchain Ethereum.**

<br/>

<img src="https://api.dicebear.com/7.x/bottts/svg?seed=RobotArena&size=120" width="120" />
&nbsp;&nbsp;&nbsp;
<img src="https://api.dicebear.com/7.x/bottts/svg?seed=Dragon&size=120" width="120" />
&nbsp;&nbsp;&nbsp;
<img src="https://api.dicebear.com/7.x/bottts/svg?seed=Goblin&size=120" width="120" />
&nbsp;&nbsp;&nbsp;
<img src="https://api.dicebear.com/7.x/bottts/svg?seed=Titan&size=120" width="120" />

<br/>
<br/>

[Fonctionnalités](#-fonctionnalités) •
[Stack Technique](#-stack-technique) •
[Installation](#-installation) •
[Smart Contract](#-smart-contract) •
[Architecture](#-architecture) •
[Pages du site](#-pages-du-site) •
[Auteur](#-auteur)

</div>

---

<br/>

## ✨ Fonctionnalités

<table>
<tr>
<td width="50%">

### 🎮 Gameplay
- 🤖 **Créer un robot NFT** unique (0.01 ETH)
- 💪 **Entraîner ses stats** — HP, ATK, DEF, SPD (0.005 ETH)
- ⚔️ **Défier d'autres joueurs** avec mise en ETH
- 🏆 **Gagner de l'XP** et monter de niveau automatiquement
- 📊 **Voir ses stats** avec un robot 3D dont la tête suit le curseur

</td>
<td width="50%">

### 💰 Blockchain
- 🔗 **NFT ERC-721** — chaque robot est un token unique
- 🦊 **Connexion MetaMask** — pas de compte à créer
- 🏪 **Marketplace** — acheter et vendre des robots entre joueurs
- 📜 **Combats on-chain** — résultat calculé sur la blockchain, impossible de tricher
- 🔐 **Page Admin** — visible uniquement par le propriétaire du contrat

</td>
</tr>
</table>

<br/>

## 🛠 Stack Technique

<div align="center">

| Couche | Technologie | Rôle |
|--------|------------|------|
| 🎨 **Frontend** | React 18, Three.js, CSS | Interface utilisateur, scènes 3D |
| 🔌 **Connexion** | Web3.js v4, MetaMask | Communication avec la blockchain |
| 📝 **Smart Contract** | Solidity 0.8, OpenZeppelin 4.9 | Logique métier, NFTs, combats |
| ⛓️ **Blockchain** | Ethereum (Ganache en local) | Stockage décentralisé |
| 🛠 **Outils** | Remix IDE, Ganache, Node.js | Développement et tests |

</div>

<br/>

## 🚀 Installation

### Prérequis

> ⚠️ **Tous ces outils doivent être installés avant de commencer**

| Outil | Lien | Rôle |
|-------|------|------|
| 🟢 **Node.js** (v16+) | [nodejs.org](https://nodejs.org/) | Environnement JavaScript |
| 🦊 **MetaMask** | [metamask.io](https://metamask.io/) | Extension navigateur - wallet Ethereum |
| 🍫 **Ganache** | [trufflesuite.com/ganache](https://trufflesuite.com/ganache/) | Blockchain locale de test |
| 💎 **Remix IDE** | [remix.ethereum.org](https://remix.ethereum.org/) | Compilateur et déploiement Solidity |

---

### Étape 1 — Lancer Ganache

```bash
# Ouvrir Ganache et créer un workspace
# Le réseau tourne par défaut sur :
http://127.0.0.1:7545
```

> 📌 Notez le **port** (7545) et le **Chain ID** (1337 ou 5777 selon votre version)

---

### Étape 2 — Configurer MetaMask

1. Ouvrir MetaMask dans le navigateur
2. **Ajouter un réseau manuellement** :

| Champ | Valeur |
|-------|--------|
| Nom du réseau | `Ganache Local` |
| URL RPC | `http://127.0.0.1:7545` |
| Chain ID | `1337` (ou `5777`) |
| Symbole | `ETH` |

3. **Importer un compte Ganache** : copier une clé privée depuis Ganache → MetaMask → "Importer un compte"

---

### Étape 3 — Déployer le Smart Contract

1. Ouvrir [Remix IDE](https://remix.ethereum.org/)
2. Créer un fichier `RobotArena.sol` et y coller le contenu de `src/contracts/RobotArena.sol`
3. **Configurer le compilateur** :

| Paramètre | Valeur |
|-----------|--------|
| Compiler | `0.8.x` |
| EVM Version | **`paris`** ⚠️ (obligatoire pour Ganache) |
| Optimization | ✅ activé, **runs = 200** |

4. Compiler le contrat
5. Dans l'onglet **Deploy** :
   - Environment → `Injected Provider - MetaMask`
   - Vérifier que MetaMask est sur le réseau Ganache
   - Cliquer **Deploy**
6. **Copier l'adresse du contrat déployé** (elle ressemble à `0x1234...abcd`)
7. **Copier l'ABI** : dans le compilateur, cliquer le bouton "ABI" en bas

---

### Étape 4 — Configurer le Frontend

```bash
# Cloner le repo
git clone https://github.com/tulipey/RobotArena.git
cd RobotArena
```

```bash
# Installer les dépendances
npm install
```

**Mettre à jour la connexion au contrat :**

📁 **`src/contracts/Web3Context.js`** — remplacer l'adresse :
```javascript
const CONTRACT_ADDRESS = '0xVOTRE_ADRESSE_ICI';
```

📁 **`src/contracts/abi.json`** — coller la nouvelle ABI copiée depuis Remix

---

### Étape 5 — Lancer l'application

```bash
npm start
```

> 🌐 L'application se lance sur **http://localhost:3000**

```
✅ Ganache tourne sur le port 7545
✅ MetaMask connecté au réseau Ganache
✅ Contrat déployé et adresse mise à jour
✅ ABI à jour dans abi.json
→ Ouvrir http://localhost:3000 et connecter MetaMask !
```

<br/>

## 📝 Smart Contract

Le contrat `RobotArena.sol` est un **ERC-721** (OpenZeppelin 4.9.0) qui gère toute la logique du jeu.

### Fonctions principales

| Fonction | Coût | Description |
|----------|------|-------------|
| `createRobot(name)` | 0.01 ETH | Crée un robot NFT avec des stats de base |
| `trainRobot(stat)` | 0.005 ETH | Améliore une stat (0=HP, 1=ATK, 2=DEF, 3=SPD) |
| `challengeFight(opponent)` | 0.01 ETH | Envoie un défi à un autre joueur |
| `acceptFight(challenger)` | 0.01 ETH | Accepte un défi et lance le combat on-chain |
| `cancelChallenge(opponent)` | — | Annule un défi (remboursement) |
| `listRobot(price)` | — | Met son robot en vente sur la marketplace |
| `delistRobot()` | — | Retire son robot de la vente |
| `buyRobot(tokenId)` | Prix fixé | Achète un robot (l'ancien est détruit) |
| `withdraw()` | — | Owner uniquement — retire les fonds du contrat |

### Système de combat

```
⚔️ Résolution entièrement on-chain :

1. Le robot le plus rapide (speed) attaque en premier
2. Dégâts = (attack × 100) / (100 + defense adverse)
3. Jusqu'à 50 rounds maximum
4. Le gagnant reçoit 90% du pot (10% = commission)
5. +100 XP pour le gagnant
6. Level up à 300 XP × level actuel
```

### Commissions

| Action | Commission |
|--------|-----------|
| Combat | 10% du pot reste dans le contrat |
| Vente marketplace | 5% du prix de vente |

<br/>

## 🏗 Architecture

```
┌─────────────────────────────────────────────┐
│              🎨 Frontend React              │
│       Three.js · CSS · React Router         │
├─────────────────────────────────────────────┤
│          🔌 Web3.js + MetaMask              │
│    Connexion wallet · Signature TX          │
├─────────────────────────────────────────────┤
│       📝 Smart Contract Solidity            │
│   ERC-721 · Combats · Marketplace           │
├─────────────────────────────────────────────┤
│        ⛓️ Blockchain Ethereum               │
│     Ganache (local) · Immuable              │
└─────────────────────────────────────────────┘
```

### Structure des fichiers

```
RobotArena/
├── public/
│   └── models/              # Modèles 3D (optionnel)
├── src/
│   ├── contracts/
│   │   ├── Web3Context.js   # Provider React — MetaMask + Web3
│   │   ├── abi.json         # ABI du contrat
│   │   └── RobotArena.sol   # Code source Solidity
│   ├── components/
│   │   ├── LandingScene.js  # Scène 3D page d'accueil
│   │   ├── HoloRobotCard.js # Robot 3D + tête DiceBear (suit le curseur)
│   │   ├── ProceduralRobot.js # Robot procédural style Tesla Optimus
│   │   ├── CombatScene.js   # Scène 3D combat (2 robots)
│   │   └── Sidebar.js       # Menu hamburger + navigation
│   ├── pages/
│   │   ├── LandingPage.js   # Page connexion (scroll + robot 3D)
│   │   ├── RobotPage.js     # Page mon robot (création / stats)
│   │   ├── CombatPage.js    # Page combat (défier / accepter / historique)
│   │   ├── MarketplacePage.js # Marketplace (acheter / vendre)
│   │   └── AdminPage.js     # Page admin (owner only)
│   ├── App.js               # Router + routes protégées
│   └── App.css              # Thème sombre global
└── package.json
```

<br/>

## 📸 Pages du site

### 🏠 Page de Connexion
> Titre "ROBOT ARENA" avec un bouton START. En scrollant, un robot 3D style Tesla Optimus apparaît et tient le bouton "Connect MetaMask" entre ses mains.

### 🤖 Page Mon Robot
> Si pas de robot : formulaire de création avec aperçu en temps réel. Si robot existant : modèle 3D dont la **tête DiceBear suit le curseur**, barres de stats colorées, boutons d'entraînement.

### ⚔️ Page Combat
> Scène 3D avec 2 robots face à face. Liste des joueurs à défier, défis reçus (accepter/refuser), animation de combat avec particules, overlay VICTOIRE/DÉFAITE, historique lu depuis les events blockchain.

### 🏪 Marketplace
> Grille de cartes avec avatar, stats, prix. Vendre son robot (input prix + calcul commission), acheter un robot listé (confirmation si remplacement).

### 🔐 Page Admin
> Visible uniquement pour l'owner du contrat. Balance en temps réel, nombre de joueurs, historique complet de toutes les transactions, bouton "Retirer les fonds".

<br/>

## ⚠️ Notes importantes

> **EVM Version Paris** — Ganache ne supporte pas Cancun. Toujours compiler avec `paris` dans Remix.

> **BigInt Web3.js v4** — Web3.js v4 retourne des `BigInt`. Toujours convertir avec `.toString()` avant manipulation.

> **À chaque redéploiement** — Mettre à jour l'adresse dans `Web3Context.js` ET l'ABI dans `abi.json`.

> **Réseau MetaMask** — Vérifier que MetaMask est sur Ganache Local avant chaque transaction.

<br/>

## 🎨 Design

| Élément | Détail |
|---------|--------|
| **Thème** | Arène holographique — fond noir-bleu `#080c18` |
| **Couleur principale** | Teal `#5dcaa5` / `#1d9e75` |
| **Typographies** | Orbitron (titres) + Rajdhani (texte) |
| **Robots 3D** | Style Tesla Optimus — corps blanc `#e8e8e8`, articulations grises, visière noire |
| **Avatars** | DiceBear Bottts API — générés à partir du nom du robot |

<br/>

## 👤 Auteur

<div align="center">

Fait par [**tulipey**](https://github.com/tulipey)

Projet Blockchain — 2026

<br/>

⭐ **Si ce projet vous plaît, n'hésitez pas à laisser une étoile !** ⭐

</div>
