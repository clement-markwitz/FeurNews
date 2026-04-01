# 🚀 FeurNews

**FeurNews** est une application web moderne de type réseau social ou plateforme d'actualités interactive. Le projet est construit avec une architecture **Fullstack** moderne, mettant l'accent sur la performance, le typage rigoureux et l'expérience utilisateur en temps réel.

## 🛠 Stack Technique

  - **Frontend :** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/).
  - **Style :** [Tailwind CSS 4](https://tailwindcss.com/) & [PrimeReact](https://primereact.org/) pour les composants UI.
  - **Temps Réel :** Communication bidirectionnelle via **WebSockets** avec [SockJS](https://github.com/sockjs/sockjs-client) et le protocole [STOMP](https://www.google.com/search?q=https://stomp-js.github.io/stomp-js/).
  - **Gestion d'État & Routage :** React Router 7 et Hooks React (useState, useEffect).
  - **DevOps :** Conteneurisation avec **Docker** (image multi-stage avec Nginx).

## ✨ Fonctionnalités Principales

  - **Authentification complète :** Inscription et connexion sécurisées avec gestion de tokens JWT.
  - **Fil d'actualité (Feed) :** Consultation de posts et de détails de publications.
  - **Messagerie Instantanée :** Système de chat en temps réel avec notifications Toast interactives pour les nouveaux messages.
  - **Profils Utilisateurs :** Pages profils personnalisées, système de "Following" et gestion du profil propre.
  - **Recherche :** Barre de recherche globale et suggestions d'utilisateurs.
  - **Interface Adaptative :** -   Mode Sombre / Clair via un `ThemeSwitcher`.
      - Navigation optimisée pour Mobile (`MobileNavbar`) et Desktop (`Navbar` latérale).
  - **Administration :** Dashboard dédié protégé par des routes privées (`AdminRoute`).

## 📦 Installation et Lancement

### Pré-requis

  - Node.js (version 20+ recommandée)
  - npm

### Développement local

1.  Cloner le repository.
2.  Installer les dépendances :
    ```bash
    npm install
    ```
3.  Lancer le serveur de développement :
    ```bash
    npm run dev
    ```

### Production avec Docker

Le projet inclut un `Dockerfile` optimisé pour la production :

```bash
docker build -t feurnews .
docker run -p 80:80 feurnews
```

## 🏗 Structure du Projet

  - `/src/components` : Composants UI réutilisables (Navbar, SearchBar, Post, etc.).
  - `/src/pages` : Vues principales de l'application (Auth, Admin, Profile, Conversation).
  - `/src/services` : Logique d'appels API et services (Auth, Users, Posts).
  - `/src/types` : Définitions TypeScript pour garantir la sécurité du typage.

-----

### 💡 Note pour le recruteur

Ce projet démontre ma capacité à :

1.  Gérer une application React complexe avec **TypeScript**.
2.  Implémenter des fonctionnalités **temps réel** (WebSockets).
3.  Utiliser des bibliothèques de composants professionnelles (**PrimeReact**).
4.  Déployer une application via **Docker**.
