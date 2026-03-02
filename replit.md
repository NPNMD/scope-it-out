# Scope It Out — Replit Project

## Overview
"Scope It Out" is a tactical puzzle / hidden object sniper game with roguelite progression. The player is a colorblind assassin who must identify targets in a grayscale world by matching pixel shapes and silhouettes. Built with Expo (React Native) targeting iOS, Android, and PC (Steam via Electron).

## Stack
- **Frontend:** Expo (React Native) with file-based routing (Expo Router)
- **Game Rendering:** @shopify/react-native-skia for 2D canvas with GLSL shaders
- **Backend:** Express.js (TypeScript) for API, leaderboards, cloud saves
- **Database:** PostgreSQL via Drizzle ORM (for leaderboards/cloud saves)
- **Local Storage:** AsyncStorage for offline game state persistence
- **Audio:** expo-av for sound effects and ambient loops
- **Art Pipeline:** RetroDiffusion API (offline asset generation only)

## Key Files
- `GDD.md` — Full Game Design Document (adapted for Replit/Expo stack)
- `app/` — Expo Router screens (menu, hunt, shop, etc.)
- `components/game/` — Skia canvas game components
- `engine/` — Game logic (NPC management, hit detection, scope physics)
- `tools/retrodiffusion/` — Offline asset generation scripts
- `server/` — Express backend

## Architecture Notes
- Game world renders on a Skia Canvas at 480x270 internal resolution
- UI (HUD, menus, shops) is standard React Native above the canvas
- Grayscale shader applied per-sprite via Skia RuntimeEffect
- All game assets are pre-generated and bundled as static PNGs
- No RetroDiffusion API calls at runtime

## Platform Targets
- iOS: Expo native build via EAS
- Android: Expo native build via EAS
- Steam/PC: Expo web export wrapped in Electron
