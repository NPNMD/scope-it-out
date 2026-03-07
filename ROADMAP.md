# Scope It Out — Development Roadmap

Each phase builds on the previous one. Phases marked COMPLETE represent work already shipped.

---

## Phase 1: Asset Pipeline & Foundation ✅ COMPLETE

*Tools, art assets, and project skeleton.*

### Completed
- RetroDiffusion API client (`tools/retrodiffusion/rdClient.ts`)
- Crowd NPC generation (10 variants for City Block biome)
- Target generation (10 targets: The Flamingo through The Mime)
- Decoy generation (2 decoys per target)
- Environment assets (City Block: ground tiles, buildings, props, background)
- VFX assets (blood splats, gray splat)
- UI assets (dossier frame, shop panel, contract card, item icons)
- Project skeleton (colors, app config, font loading, app icon)

**Deliverable:** 63+ pixel art assets on disk, configured Expo project.

---

## Phase 2: Core Engine ✅ COMPLETE

*Rendering and game loop infrastructure.*

### Completed
- Game loop (`engine/gameLoop.ts`) — 60fps with fixed delta time
- Skia Canvas renderer (`components/game/GameCanvas.tsx`) — 480xDynamic internal resolution, full-screen scaling
- Spritesheet renderer (`engine/spriteSheet.ts`) — 32x32 frame extraction, 3x render scale
- Grayscale shader — Skia ColorMatrix with per-NPC toggle
- Environment renderer (`components/game/EnvironmentRenderer.tsx`) — premade city background with grayscale filter
- Camera system (`engine/camera.ts`) — world-to-screen transforms, viewport management
- NPC layer (`components/game/NpcLayer.tsx`) — sprite rendering with viewport culling
- Level layout (`engine/levelLayout.ts`) — 3200x2400 world, zone-based placement, path network
- CanvasKit WASM serving from Express backend

**Deliverable:** Grayscale city block with 150+ animated NPC sprites on Skia canvas.

---

## Phase 3: Core Gameplay ✅ COMPLETE

*Scope, shooting, hit detection, and the color shatter effect.*

### Completed
- Scope overlay (`components/game/ScopeOverlay.tsx`) — vignette, magnification, zoom levels
- Scope physics (`engine/scopePhysics.ts`) — Perlin noise sway, breath hold, stamina
- Input manager (`engine/inputManager.ts`, `contexts/InputContext.tsx`) — touch + keyboard/mouse, WASD panning
- Touch controls (`components/hud/TouchControls.tsx`) — fire, breath hold, zoom buttons
- NPC manager (`engine/npcManager.ts`) — spawning, crowd density, scatter/flee AI
- Hit detection (`engine/hitDetection.ts`) — point-in-rect collision, z-ordered
- Color shatter effect (`components/game/SplatEffect.tsx`) — color reveal, blood splat, screen shake, haptics
- Dossier card (`components/hud/DossierCard.tsx`) — target portrait, descriptors, expandable modal
- Map/scope toggle system

**Deliverable:** Fully playable single contract — scope, identify, shoot, color shatter.

---

## Phase 4: Game State & Screens ✅ COMPLETE

*Game state machine, contract flow, menus, and screen transitions.*

### Completed
- Game state context (`contexts/GameStateContext.tsx`) — phase machine, contract management, scoring
- Contract manager (`engine/contractManager.ts`) — difficulty scaling, scoring/rating
- Title screen (`components/screens/TitleScreen.tsx`) — animated menu, Start Mission + Settings
- Briefing screen (`components/screens/BriefingScreen.tsx`) — dossier, difficulty, time limit, reward
- Results screen (`components/screens/ResultsScreen.tsx`) — outcome, rating, score, accuracy
- Game over screen (`components/screens/GameOverScreen.tsx`) — run summary, retry
- Settings screen (`components/screens/SettingsScreen.tsx`) — sensitivity slider, persistence
- Timer HUD, contract cycling (10 targets), win/lose detection

**Deliverable:** Complete game loop from menu through multiple contracts to game over.

---

## Phase 5: Balatro Loop 🔨 IN PROGRESS

*Rework the game flow from linear contracts to Balatro-inspired level/bounty/shop structure.*

### 5.1 Item & Multiplier System
- Build `engine/itemSystem.ts` — item catalog with ~20 items across 5 categories
  - Category A: Multiplier items (Hollow Points, Blood Money, The Vulture, etc.)
  - Category B: Resource items (Extended Mag, Extra Contracts, Bulk Order, Second Wind)
  - Category C: Scope items (Steady Hands, Iron Lungs, Eagle Eye, Quick Draw)
  - Category D: Score items (Offshore Account, Speed Demon, Headhunter, Streak Bonus)
  - Category E: Consumables (Ammo Crate, Intel Package, Time Freeze, Score Boost, Reroll)
- Permanent items (max 5 slots) vs consumables (max 3 slots)
- Item effects modify multiplier, bullets, bounties, scope physics, base cash

### 5.2 Score Calculator
- Build `engine/scoreCalculator.ts` — Balatro-style scoring
- Formula: `Bounty Score = Base Cash × Total Multiplier`
- Performance bonuses: clean kill (+0.5), speed (+0.3), no collateral (+0.2), efficiency (+0.2)
- Apply all active item effects to calculation

### 5.3 Level Manager
- Build `engine/levelManager.ts` — replaces contract manager
- 8-level campaign with escalating thresholds (1,500 → 50,000)
- Per-level config: threshold, bounty count, bullets/bounty, base cash, crowd density, time limit
- Endless mode (level 9+): thresholds scale +30%/level, base cash increases linearly

### 5.4 Game State Rework
- Rewrite `contexts/GameStateContext.tsx` for level/bounty structure
- Track: current level, bounties remaining, bullets remaining, level score, threshold, run cash, owned items
- New phases: `menu → levelStart → briefing → playing → bountyResult → levelComplete/levelFailed → shop → next level`
- Remove: old contract cycling, fail count, MAX_FAILURES

### 5.5 Balatro Score Animation
- Build `components/hud/ScorePopup.tsx`
- Animation: base cash rolls up → pause → multiplier slams in → total flies to running score
- Color coding: base (white), mult (red/gold), total (green)
- react-native-reanimated for smooth number counting

### 5.6 New Screens
- `components/screens/LevelStartScreen.tsx` — level number, threshold, bounty count, items, "Begin" button
- `components/screens/BountyResultScreen.tsx` — score animation, progress bar, next bounty/level complete/failed
- `components/screens/ShopScreen.tsx` — 4 items offered, buy/reroll, cash display, owned items, "Next Level"

### 5.7 Screen Updates
- Update TitleScreen — "Start Run" begins at level 1
- Update BriefingScreen — show bounty X of Y, bullets, level score progress
- Update GameOverScreen — final level reached, total score, items collected
- Update GameCanvas — bullet tracking, HUD with level progress
- Update TouchControls — bullet count display
- Wire new phases into `app/(tabs)/index.tsx`

### 5.8 Level Progress HUD
- Show during gameplay: current level, bounty X of Y, bullets remaining, score/threshold progress bar
- Active item icons displayed
- Remove old heat-related displays

**Deliverable:** Full Balatro-inspired loop — levels with bounties, bullet resource, score thresholds, items, shop between levels, endless mode.

---

## Phase 6: Audio & Polish

*Sound design, animations, haptics, and performance tuning.*

**Depends on:** Phase 5

### 6.1 Audio System
- Build `lib/audioManager.ts` — preload, play, loop, volume control
- SFX: gunshot, target hit (wet impact + sting), civilian hit, crowd scatter, scope raise, breath, heartbeat, score ding, multiplier slam, shop purchase, level complete, game over
- Ambient: crowd murmur + city sounds, wind loop while scoped

### 6.2 Animations & Micro-Interactions
- Menu screen transitions (slide/fade)
- Cash counter roll-up animation
- Score threshold progress bar animation
- Item card reveal/flip in shop
- Dossier "slap down" on briefing
- Level start dramatic reveal

### 6.3 Haptic Feedback
- Fire: medium impact
- Target hit: heavy impact + success notification
- Civilian hit: warning notification
- Menu selections: light impact
- Cash earned: light impact
- Score animation: light pulses during number roll

### 6.4 Performance Optimization
- NPC object pooling (recycle off-screen NPCs)
- Off-screen culling refinement
- Sprite atlas batching
- Profile for 250 NPCs at 60fps
- Memory budget enforcement (< 200MB)

### 6.5 Final Polish
- Empty states for all screens
- Loading states / skeleton screens
- Error handling and recovery
- Edge case testing (0 cash, max level, 0 bullets, full item slots, etc.)

**Deliverable:** The game sounds great, feels responsive, runs smoothly, and handles all edge cases.

---

## Phase 7: Platform Builds & Distribution

*Ship the game.*

**Depends on:** Phase 6

### 7.1 iOS Build
- Configure EAS build for iOS
- App Store assets (screenshots, description, metadata)
- TestFlight beta → App Store submission

### 7.2 Android Build
- Configure EAS build for Android
- Google Play assets
- Internal testing → Google Play submission

### 7.3 Steam / PC Build
- Electron wrapper project
- Steamworks SDK (achievements, leaderboards)
- Package with electron-builder (Windows, macOS, Linux)

### 7.4 Backend & Leaderboards
- Deploy Express backend
- Leaderboard API (highest level, highest score, endless mode)
- Landing page with app store links

**Deliverable:** Game live on iOS App Store, Google Play, and Steam.

---

## Phase Summary

| Phase | What It Builds | Status |
|---|---|---|
| **1** | Asset pipeline + project skeleton | ✅ Complete |
| **2** | Core engine + rendering | ✅ Complete |
| **3** | Core gameplay (scope, shoot, hit) | ✅ Complete |
| **4** | Game state, contracts, menus | ✅ Complete |
| **5** | Balatro loop, items, shop, scoring | 🔨 In Progress |
| **6** | Audio, polish, performance | Planned |
| **7** | Platform builds & distribution | Planned |

---

## Estimated Scope

| Phase | Relative Effort |
|---|---|
| Phase 1 | Small (tooling + API calls) — Done |
| Phase 2 | Medium (engine foundation) — Done |
| Phase 3 | Large (core gameplay) — Done |
| Phase 4 | Medium (state + UI) — Done |
| Phase 5 | Large (Balatro rework, most new code) |
| Phase 6 | Medium (polish pass) |
| Phase 7 | Medium (platform-specific work) |
