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
- `app/(tabs)/index.tsx` — Game screen with phase-based screen switching (menu/briefing/playing/results/gameover/settings)
- `app/_layout.tsx` — Root layout with providers (Input, GameState, Query)
- `components/game/GameCanvas.tsx` — Main Skia Canvas with scope, hit detection, splats, screen shake, contract timer, win/lose detection
- `components/game/EnvironmentRenderer.tsx` — Renders premade city background image (city-background.png) with grayscale ColorMatrix filter
- `components/game/NpcLayer.tsx` — NPC sprite rendering with spritesheet animation, grayscale toggle, viewport culling
- `components/game/ScopeOverlay.tsx` — ScopeVignette + ScopeCrosshair; exports getScopeRadius/getScopeMagnification
- `components/game/SplatEffect.tsx` — Blood splat decals, screen shake, haptic feedback
- `components/hud/DossierCard.tsx` — Target portrait thumbnail + expandable modal with descriptors
- `components/hud/TouchControls.tsx` — Mobile buttons (fire, breath hold, zoom) + web keyboard hints (WASD pan)
- `components/screens/TitleScreen.tsx` — Main menu with animated tactical UI, Start Mission + Settings buttons
- `components/screens/BriefingScreen.tsx` — Contract briefing with target dossier, difficulty, time limit, reward
- `components/screens/ResultsScreen.tsx` — Post-contract stats: outcome, rating (S/A/B/C/F), score, accuracy
- `components/screens/GameOverScreen.tsx` — Run failed screen with summary, Try Again + Main Menu
- `components/screens/SettingsScreen.tsx` — Sensitivity slider with AsyncStorage persistence
- `contexts/InputContext.tsx` — Abstract input system (touch PanResponder + web keyboard/mouse + WASD panning + sensitivity persistence)
- `contexts/GameStateContext.tsx` — Full game state machine: gamePhase transitions, contract management, scoring, time tracking
- `engine/contractManager.ts` — Contract generation with difficulty scaling, scoring/rating calculation
- `engine/gameLoop.ts` — 60fps requestAnimationFrame loop
- `engine/camera.ts` — 480x270 internal resolution, scaling/letterboxing, world<->screen transforms
- `engine/npcManager.ts` — NPC spawning, path-network movement, flee/scatter AI states
- `engine/scopePhysics.ts` — Perlin noise sway, breath hold (3s stamina, 70% reduction), zoom
- `engine/hitDetection.ts` — Point-in-rect collision, z-ordered front-to-back
- `engine/spriteSheet.ts` — Frame extraction from spritesheets (32x32 frames, 3x render scale)
- `engine/assetRegistry.ts` — Typed asset registry + target names/descriptors (10 targets, 30 env assets incl. 8 ground tile variants)
- `engine/levelLayout.ts` — Organic city scene generator (3200x2400 world, zone-based building placement, irregular roads, scattered props, path network)
- `lib/perlin.ts` — 2D Perlin noise for crosshair sway
- `tools/retrodiffusion/` — Offline asset generation scripts
- `server/index.ts` — Express backend with /canvaskit/:fileName route for WASM serving

## Architecture Notes
- Game world renders on a Skia Canvas at 480xDynamic internal resolution (3200x1786 world), scaled to fill screen width; viewport height adapts to device aspect ratio
- City background: premade pixel art image (pixelcitytopdown.png, 5504x3072) rendered as single Skia Image scaled to world dimensions; replaces procedural tiled ground/buildings/props
- NPCs placed randomly on road/sidewalk areas defined in levelLayout.ts; road rectangles map to visible streets in the background image
- Canvas fills entire available screen (no letterboxing); getCanvasScale returns dynamic viewportW/viewportH
- Viewport culling: NpcLayer renders elements near the camera; EnvironmentRenderer renders full background image
- UI (HUD, menus, shops) is standard React Native above the canvas — always full color
- Grayscale applied via Skia ColorMatrix on background image and per-NPC sprite; toggled off on target hit (color reveal)
- All game assets are pre-generated and bundled as static PNGs
- No RetroDiffusion API calls at runtime
- CanvasKit WASM served from Express backend at /canvaskit/:fileName with correct MIME types
- Web: Uses WithSkiaWeb + React.lazy() to defer Skia imports until CanvasKit is loaded
- NPC spritesheets: 160x128 (5 cols x 4 rows of 32x32 frames, 4 directional rows)
- NPCs rendered at 96px (3x scale) with Group clip for frame extraction
- NPCs are STATIONARY — placed on 80px-spaced grid across road areas (150+ NPCs), animate in place with random facing direction
- Target is randomly placed among crowd NPCs; no path-based movement for walking state
- Animation: 3-frame ping-pong at 4fps for idle animation; NPCs only move when scattered/fleeing (after shots)
- Scope toggle system: game starts in MAP VIEW (0.18x zoom, full city visible), press Z / tap scope button to enter SCOPE VIEW (vignette + magnified crosshair)
- Fire and breath buttons only appear when scope is active; firing is blocked in map view
- Scope overlay uses EvenOdd fill path for vignette (dark rect with circle hole)
- Scope magnification: world rendered twice — normal (dimmed outside scope) + magnified inside scope circle (1.8x at zoom 1, 2.6x at zoom 2)
- Camera/scope sync: toggling scope ON syncs scope position to current map camera position (no jumping)
- Target NPC rendered 12% larger (TARGET_SCALE_BOOST=1.12) with subtle brightness boost in grayscale matrix for visual distinction
- Input abstracted through InputContext: touch (PanResponder + buttons) on all platforms + web (mouse + keyboard + WASD + touch events)
- Camera position driven by scope pan (scope on) or map pan (scope off); crosshair world pos = camera + viewport center + sway
- Game state machine: menu → briefing → playing → results → next contract OR gameover (3 failures)
- Contract system: 10 targets cycling, difficulty scales (crowd density 150→250, time limit 90→40s, reward 1000→3250+)
- Scoring: base reward + time bonus (30%) + accuracy bonus (50% for one-shot) - civilian penalty (500 each)
- Rating: S (1 shot, fast) / A (2 shots, good time) / B (≤4 shots) / C (many shots or 1-2 civs) / F (fail or 3+ civs)
- Escape detection: snapshot fleeing state before NPC update, check if target transitioned to dead after update

## Phase Status
- Phase 1 (Asset Generation): COMPLETE — 63 assets via RetroDiffusion
- Phase 2 (Core Engine): COMPLETE — Canvas, environment, NPCs rendering, CanvasKit WASM loading
- Phase 3 (Core Gameplay): COMPLETE — Scope, input, hit detection, color shatter, dossier, touch controls
- Phase 4 (Game State & Contracts): COMPLETE — Contract system, scoring, win/lose, screen transitions
- Phase 5 (Menus & Polish): COMPLETE — Title screen, briefing, results, game over, settings, timer HUD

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
- WASD/Arrow keys for panning (no mouse capture needed); keys tracked via Set in InputContext
- Settings sensitivity persisted in AsyncStorage at @scope_it_out_sensitivity
