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
- `app/(tabs)/index.tsx` — Game screen with HUD overlays (dossier, breath meter, touch controls)
- `app/_layout.tsx` — Root layout with providers (Input, GameState, Query)
- `components/game/GameCanvas.tsx` — Main Skia Canvas with scope, hit detection, splats, screen shake
- `components/game/EnvironmentRenderer.tsx` — Grayscale tiled city environment
- `components/game/NpcLayer.tsx` — NPC sprite rendering with spritesheet animation + grayscale toggle
- `components/game/ScopeOverlay.tsx` — Split into ScopeVignette + ScopeCrosshair; exports getScopeRadius/getScopeMagnification
- `components/game/SplatEffect.tsx` — Blood splat decals, screen shake, haptic feedback
- `components/hud/DossierCard.tsx` — Target portrait thumbnail + expandable modal with descriptors
- `components/hud/TouchControls.tsx` — Mobile buttons (fire, breath hold, zoom) + web keyboard hints
- `contexts/InputContext.tsx` — Abstract input system (touch PanResponder + web keyboard/mouse)
- `contexts/GameStateContext.tsx` — Shared game state (scope state, target index) via context
- `engine/gameLoop.ts` — 60fps requestAnimationFrame loop
- `engine/camera.ts` — 480x270 internal resolution, scaling/letterboxing, world<->screen transforms
- `engine/npcManager.ts` — NPC spawning, waypoint movement, flee/scatter AI states
- `engine/scopePhysics.ts` — Perlin noise sway, breath hold (3s stamina, 70% reduction), zoom
- `engine/hitDetection.ts` — Point-in-rect collision, z-ordered front-to-back
- `engine/spriteSheet.ts` — Frame extraction from spritesheets (32x32 frames, 3x render scale)
- `engine/assetRegistry.ts` — Typed asset registry + target names/descriptors
- `engine/levelLayout.ts` — Procedural city grid generator (2496x1920 world, 12 blocks, road grid, path network)
- `lib/perlin.ts` — 2D Perlin noise for crosshair sway
- `tools/retrodiffusion/` — Offline asset generation scripts
- `server/index.ts` — Express backend with /canvaskit/:fileName route for WASM serving

## Architecture Notes
- Game world renders on a Skia Canvas at 480x270 internal resolution, scaled to fill screen; world is 2496x1920 (~5x viewport)
- Viewport culling: EnvironmentRenderer, NpcLayer, and props only render elements near the camera (192-200px margin)
- UI (HUD, menus, shops) is standard React Native above the canvas — always full color
- Grayscale applied per-sprite via Skia ColorMatrix; toggled off on target hit (color reveal)
- All game assets are pre-generated and bundled as static PNGs (63 assets)
- No RetroDiffusion API calls at runtime
- CanvasKit WASM served from Express backend at /canvaskit/:fileName with correct MIME types
- Web: Uses WithSkiaWeb + React.lazy() to defer Skia imports until CanvasKit is loaded
- NPC spritesheets: 160x128 (5 cols x 4 rows of 32x32 frames, 4 directional rows)
- NPCs rendered at 96px (3x scale) with Group clip for frame extraction
- NPC path network: PathNodes + PathSegments define walkable routes (streets, sidewalks); NPCs generate waypoints along connected nodes
- Animation: 3-frame ping-pong at 4fps for smooth walk cycles; NPCs auto-generate new routes when path completes
- Scope overlay uses EvenOdd fill path for vignette (dark rect with circle hole)
- Scope magnification: world rendered twice — normal (dimmed outside scope) + magnified inside scope circle (1.8x at zoom 1, 2.6x at zoom 2)
- Target NPC rendered 12% larger (TARGET_SCALE_BOOST=1.12) with subtle brightness boost in grayscale matrix for visual distinction
- Input abstracted through InputContext: touch (PanResponder + buttons) and web (mouse + keyboard)
- Camera position driven by scope pan; crosshair world pos = camera + viewport center + sway

## Phase Status
- Phase 1 (Asset Generation): COMPLETE — 63 assets via RetroDiffusion
- Phase 2 (Core Engine): COMPLETE — Canvas, environment, NPCs rendering, CanvasKit WASM loading
- Phase 3 (Core Gameplay): COMPLETE — Scope, input, hit detection, color shatter, dossier, touch controls
- Phase 4+ (HUD/Game State, Menus, etc.): NOT STARTED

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
- Android bundling shows canvaskit-wasm "fs" error — expected, only affects native bundling (not web)
- Use `style.pointerEvents` instead of `pointerEvents` prop (React Native Web deprecation)
