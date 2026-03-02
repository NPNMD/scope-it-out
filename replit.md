# Scope It Out — Replit Project

## Overview
"Scope It Out" is a tactical puzzle / hidden object sniper game with roguelite progression. The player is a colorblind assassin who must identify targets in a grayscale world by matching pixel shapes and silhouettes. Built with Expo (React Native) targeting iOS, Android, and PC (Steam via Electron).

## Stack
- **Frontend:** Expo (React Native) with file-based routing (Expo Router)
- **Game Rendering:** @shopify/react-native-skia for 2D canvas with ColorMatrix grayscale filters
- **Backend:** Express.js (TypeScript) for API, leaderboards, cloud saves, and CanvasKit WASM serving
- **Database:** PostgreSQL via Drizzle ORM (for leaderboards/cloud saves)
- **Local Storage:** AsyncStorage for offline game state persistence
- **Audio:** expo-av for sound effects and ambient loops
- **Art Pipeline:** RetroDiffusion API (offline asset generation only)

## Key Files
- `GDD.md` — Full Game Design Document (adapted for Replit/Expo stack)
- `ROADMAP.md` — Development roadmap with phases
- `app/(tabs)/index.tsx` — Game screen entry point with WithSkiaWeb for web CanvasKit loading
- `components/game/GameCanvas.tsx` — Main Skia Canvas component (480x270 internal res, letterboxed)
- `components/game/EnvironmentRenderer.tsx` — Grayscale tiled city environment
- `components/game/NpcLayer.tsx` — NPC sprite rendering with spritesheet animation + grayscale
- `engine/gameLoop.ts` — 60fps requestAnimationFrame loop
- `engine/camera.ts` — 480x270 internal resolution, scaling/letterboxing
- `engine/npcManager.ts` — NPC spawning, waypoint movement, AI
- `engine/spriteSheet.ts` — Frame extraction from spritesheets (32x32 frames, 3x render scale)
- `engine/assetRegistry.ts` — Typed asset registry with require() for all game sprites
- `engine/levelLayout.ts` — Level data (city block: 960x540 world, buildings, props)
- `tools/retrodiffusion/` — Offline asset generation scripts
- `server/index.ts` — Express backend with /canvaskit/:fileName route for WASM serving

## Architecture Notes
- Game world renders on a Skia Canvas at 480x270 internal resolution, scaled to fill screen
- UI (HUD, menus, shops) is standard React Native above the canvas
- Grayscale applied per-sprite via Skia ColorMatrix (not GLSL RuntimeEffect)
- All game assets are pre-generated and bundled as static PNGs (63 assets)
- No RetroDiffusion API calls at runtime
- CanvasKit WASM served from Express backend at /canvaskit/:fileName with correct MIME types
- Web: Uses WithSkiaWeb + React.lazy() to defer Skia imports until CanvasKit is loaded
- NPC spritesheets: 160x128 (5 cols x 4 rows of 32x32 frames, 4 directional rows)
- NPCs rendered at 96px (3x scale) with Group clip for frame extraction

## Phase Status
- Phase 1 (Asset Generation): COMPLETE — 63 assets via RetroDiffusion
- Phase 2 (Core Engine): IN PROGRESS — Canvas, environment, NPCs rendering. CanvasKit WASM loading fixed.
- Phase 3+ (Gameplay, Scope, HUD, etc.): NOT STARTED

## Platform Targets
- iOS: Expo native build via EAS
- Android: Expo native build via EAS
- Steam/PC: Expo web export wrapped in Electron

## Important Technical Notes
- metro.config.js: wasm added to assetExts for Metro bundler
- @shopify/react-native-skia@2.4.21 (Expo expects 2.2.12 but works)
- Never include `"model"` key in RetroDiffusion API payloads
- RuntimeShaderImageFilter doesn't exist in this Skia version — use RuntimeShader or ColorMatrix
- WebGL test tools (Playwright headless) cannot screenshot WebGL canvas content
