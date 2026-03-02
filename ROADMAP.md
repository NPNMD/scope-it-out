# Scope It Out — Development Roadmap

Each phase builds directly on the previous one. Nothing in a later phase can be started until its dependencies in earlier phases are complete.

---

## Phase 1: Asset Pipeline & Foundation

*Before anything can be rendered, we need art. Before art, we need the tools to generate it.*

**Depends on:** Nothing (this is ground zero)

### 1.1 RetroDiffusion Client
- Build `tools/retrodiffusion/rdClient.ts` — shared API client
- Validate connection with the API using the stored key
- Support `txt2img` and `img2img` calls
- Support all required `prompt_style` values (`animation__small_sprites`, `rd_tile__tileset`, `rd_plus__topdown_asset`, `rd_plus__isometric_asset`, `rd_plus__skill_icon`, `rd_pro__default`)
- Handle `remove_bg`, `return_spritesheet`, `input_image`, `strength` parameters
- Save outputs as PNGs to `assets/game/`

### 1.2 Crowd NPC Generation
- Build `tools/retrodiffusion/generateCrowd.ts`
- Generate 2–3 archetype spritesheets per biome (City Block first)
- Output: transparent 32x32 animated spritesheets in `assets/game/npcs/`
- Generate 8–10 crowd NPC variants for City Block biome

### 1.3 Target & Decoy Generation
- Build `tools/retrodiffusion/generateTarget.ts`
- Use `img2img` pipeline with crowd NPC as base
- Generate first 10 targets (Tier A roster: The Flamingo through The Mime)
- Build `tools/retrodiffusion/generateDecoys.ts`
- Generate 2–3 decoys per target (share one visual trait)
- Output to `assets/game/targets/` and `assets/game/decoys/`

### 1.4 Environment Asset Generation
- Build `tools/retrodiffusion/generateEnvironment.ts`
- Generate City Block biome: ground tiles (32x32 seamless), buildings (128x128), street props (32x32–64x64)
- Generate blood splat decals (64x64)
- Generate UI panel frames for dossier and shop
- Generate upgrade icons (32x32)

### 1.5 Project Skeleton
- Set up color palette in `constants/colors.ts` (grayscale world + vibrant UI accent colors)
- Install required font (pixel-style font via `@expo-google-fonts`)
- Install `@shopify/react-native-skia` and `expo-av`
- Wire font loading into `app/_layout.tsx`
- Update `app.json` with game name, icons
- Generate app icon and splash screen

**Phase 1 Deliverable:** A library of pixel art assets on disk and a configured project skeleton. Nothing is rendered yet.

---

## Phase 2: Core Engine

*With assets in hand, build the rendering and game loop infrastructure. No gameplay yet — just the ability to draw a world and move things in it.*

**Depends on:** Phase 1 (assets exist, project configured)

### 2.1 Game Loop
- Build `engine/gameLoop.ts` — `requestAnimationFrame` loop with fixed delta time
- Expose `useGameLoop` hook that provides `update(dt)` and `draw(canvas)` callbacks
- Target 60fps with frame skip protection

### 2.2 Skia Canvas Renderer
- Build `components/game/GameCanvas.tsx` — Skia `<Canvas>` at 480x270 internal resolution
- Implement scaling transform to fill device screen with letterboxing
- Nearest-neighbor sampling for pixel-crisp rendering
- Set up draw layer ordering: environment → NPCs → splats → scope overlay

### 2.3 Spritesheet Renderer
- Build sprite loading utilities — parse spritesheets into individual frames
- Build `components/game/NpcRenderer.tsx` — draw a single animated sprite on the Skia canvas
- Frame stepping driven by game loop delta time
- Support directional animation (4-direction walk + idle)

### 2.4 Grayscale Shader
- Implement Skia `RuntimeEffect` grayscale shader (Section 3.3 of GDD)
- Per-sprite `isGrayscale` uniform toggle
- Verify that toggling a single sprite to color works while the rest stay gray

### 2.5 Environment Renderer
- Build `components/game/EnvironmentRenderer.tsx`
- Tile-based ground rendering from generated tilesets
- Building and prop placement from a simple level layout data structure
- All environment passes through grayscale shader

### 2.6 Camera / World Space
- Implement world-space coordinate system (world is larger than viewport)
- Camera position tracks the scope — panning the scope moves the camera
- World-to-screen and screen-to-world coordinate transforms

**Phase 2 Deliverable:** A Skia canvas that renders a tiled grayscale city block with animated NPC sprites walking around. No scope, no shooting, no UI — just a living world you can look at.

---

## Phase 3: Core Gameplay

*Now that the world renders, build the mechanics that make it a game: the scope, the crosshair, the shot, the hit.*

**Depends on:** Phase 2 (canvas renders, sprites animate, world exists)

### 3.1 Scope Overlay
- Build `components/game/ScopeOverlay.tsx`
- Circular viewport with darkened/blurred vignette (80% screen darken)
- Scope position drives camera position (pan the scope = pan the world)
- Two zoom levels (1x, 2x)

### 3.2 Scope Physics
- Build `engine/scopePhysics.ts`
- Perlin noise sway on crosshair (build `lib/perlin.ts`)
- Breath hold mechanic: reduces sway 70%, 3-second stamina bar, recharge
- Crosshair rendering (centered in scope circle)

### 3.3 Input Manager
- Build `engine/inputManager.ts`
- Touch: PanResponder for scope pan, dedicated buttons for breath hold + fire + zoom
- Web/PC: mouse move for pan, keyboard for breath hold / fire / zoom
- Abstract all input into named actions via React context
- Build `components/hud/TouchControls.tsx` — on-screen buttons (mobile only)

### 3.4 NPC Manager
- Build `engine/npcManager.ts`
- Spawn NPCs from archetype pool based on crowd density parameter
- Waypoint-based movement (random paths through the scene)
- Target placement with 85% occlusion check
- Flee state: target moves at increased speed toward nearest edge
- Scatter behavior: nearby NPCs run briefly on miss/civilian hit

### 3.5 Hit Detection
- Build `engine/hitDetection.ts`
- Point-in-rect collision at crosshair world position on fire
- Z-ordered front-to-back check (topmost NPC hit first)
- Return hit type: `target`, `civilian`, or `miss`

### 3.6 Color Shatter Effect
- Build `components/game/SplatEffect.tsx`
- On target hit: toggle `isGrayscale` to false on target sprite
- Particle burst animation (reanimated shared values)
- Persistent splat decal at hit position
- Screen shake (0.15s) + haptic feedback

### 3.7 Dossier Card
- Build `components/hud/DossierCard.tsx`
- Shows target portrait in full color (always visible in HUD corner)
- Lists 2–4 visual descriptors
- Tap to enlarge/dismiss

**Phase 3 Deliverable:** A fully playable single contract. You can pan the scope over a grayscale crowd, find the target by matching the dossier, hold your breath, fire, and see the color shatter effect. No menus, no progression, no economy — just the core loop.

---

## Phase 4: HUD & Game State

*The core loop works. Now add the information layer: heat, cash, timers, and the data structures that track a run.*

**Depends on:** Phase 3 (scope, shooting, and hit detection work)

### 4.1 Run State Context
- Build `contexts/RunContext.tsx`
- Track: day number, heat (0–100), run cash, total multiplier, active upgrades, is_endless, consecutive hits
- Heat gain logic (+25% civilian, +50% escape)
- Cash penalty logic (−$200 per civilian)
- Run-end detection (heat >= 100%)

### 4.2 Game State Context
- Build `contexts/GameContext.tsx`
- Track: NPC list, target ref, scope position, zoom level, breath state, time remaining, splats, contract config
- Wire into game loop and input manager

### 4.3 Game HUD
- Build `components/hud/GameHud.tsx`
- Breath stamina meter (animated bar)
- Heat level bar (animated, color-coded: green → yellow → red)
- Run cash display (animated counter)
- Day number indicator
- Contract timer (when time limit active)
- All HUD is React Native views above the canvas — always full color

### 4.4 Contract Config
- Build `engine/contractGenerator.ts`
- Generate contract configs with: payout base, crowd density, time limit, hazard flags, tier, venue
- Respect tier rules from GDD Section 5 (day-based tier availability)
- 3 contracts per board (A/B/C risk tiers)

### 4.5 Payout Calculator
- Build `engine/multiplierEngine.ts`
- `Contract Payout = Base Cash × Total Multiplier`
- Multiplicative stacking (2x and 3x = 6x)
- Clean shot bonus (+$200), speed bonus (+$100)
- Apply all active Category A/C/D upgrade effects per shot

### 4.6 Aftermath Screen
- Build `app/aftermath.tsx`
- Show hit result: target eliminated / civilian hit / target escaped
- Show payout breakdown (base cash, bonuses, multiplier, total)
- Heat change indicator
- Continue button → Black Market (Roguelite) or next contract (Standard)

**Phase 4 Deliverable:** A contract plays out with full HUD feedback. You see your heat rise, cash earned, and get an aftermath breakdown. The game tracks your run state across contracts.

---

## Phase 5: Menus & Progression Screens

*The gameplay loop is complete for a single contract. Now build the screens that wrap it: menus, contract board, shops, and the meta-progression layer.*

**Depends on:** Phase 4 (run state, contract generation, and payout math work)

### 5.1 Persistence Layer
- Build `lib/storage.ts` — AsyncStorage helpers
- Save/load: Blood Money, hideout unlocks, settings, Standard Mode progress, stats
- Build `contexts/ProgressionContext.tsx` — persistent state provider
- Build `contexts/SettingsContext.tsx` — sensitivity, handedness, volume

### 5.2 Main Menu
- Build `app/index.tsx` — main menu screen
- Pixel art styled title screen
- New Run / Continue / Standard Mode / Hideout / Settings buttons
- Blood Money balance display

### 5.3 Mode Select
- Build `app/mode-select.tsx`
- Roguelite Run vs Standard Mode with descriptions
- Hardcore Mode toggle (if unlocked)

### 5.4 Contract Board
- Build `app/contract-board.tsx`
- Display 3 contract cards (risk/reward breakdown)
- Build `components/ui/ContractCard.tsx`
- Show: tier, payout, crowd density, hazards, time limit
- Risk color coding (green/yellow/red)
- Select → Briefing

### 5.5 Briefing Screen
- Build `app/briefing.tsx`
- Full-size dossier card with target portrait and descriptors
- Contract flavor text
- Accept → Hunt

### 5.6 Black Market (In-Run Shop)
- Build `app/black-market.tsx`
- Random selection of upgrades from all 4 categories
- Build `components/ui/UpgradeCard.tsx` with tooltips (Section 17 format)
- Synergy and warning text
- Buy/cancel with run cash deduction

### 5.7 Day 10 Choice Screen
- Build `app/day10-choice.tsx`
- Total earnings display
- Retire vs Burn Identity choice
- Retirement tier preview (which tier you'd earn)

### 5.8 Hideout (Meta Shop)
- Build `app/hideout.tsx`
- Permanent unlocks purchased with Blood Money
- Categories: Black Market Stock, Starting Gear, Venues, Cosmetic, Target Variety
- Unlocked items visually marked

### 5.9 Settings Screen
- Build `app/settings.tsx`
- Pan sensitivity slider (per platform)
- Handedness toggle (left/right button layout)
- Audio volume sliders
- Persisted via AsyncStorage

### 5.10 Full Game Flow
- Wire all screens together with Expo Router navigation
- Roguelite loop: Menu → Mode Select → Contract Board → Briefing → Hunt → Aftermath → Black Market → (repeat or Day 10 Choice) → Retirement / Endless → Hideout
- Standard loop: Menu → Mode Select → Briefing → Hunt → Aftermath → Shop → next contract

**Phase 5 Deliverable:** The complete game loop is playable from main menu to retirement. You can start a Roguelite Run, choose contracts, play them, buy upgrades, retire or enter Endless Mode, and spend Blood Money at the Hideout.

---

## Phase 6: Environmental Hazards & Biomes

*The game works for City Block. Now expand the world with additional biomes and the hazard system.*

**Depends on:** Phase 5 (full game loop works end-to-end)

### 6.1 Hazard System
- Implement hazard overlay framework in `components/game/HazardOverlay.tsx`
- Nighttime: darken pass on canvas + flashlight cone following scope
- Rain + Umbrellas: umbrella sprites above 50% of NPCs, occluding their features
- Nightclub: max density + periodic white flash overlay
- Time Limit: countdown timer in HUD, auto-flee at 0
- C+ Compound: two hazards active simultaneously

### 6.2 Additional Biome Assets
- Generate assets for remaining biomes via RetroDiffusion scripts:
  - Subway Station
  - Casino Floor
  - Rooftop Party
  - Street Market
- Generate biome-specific crowd archetypes (Section 15.1)

### 6.3 Biome Renderer
- Extend `EnvironmentRenderer.tsx` to load different tilesets/prop sets per venue type
- Each biome has its own layout data structure
- Biome unlocks gated by Hideout progression

### 6.4 Hazard Audio
- Add ambient audio layers per hazard (rain loop, crickets, bass music, ticking)
- Layer on top of base ambient track

**Phase 6 Deliverable:** All 5 biomes playable with all environmental hazards functional. Contracts in rain, nighttime, and nightclub venues add meaningful challenge variety.

---

## Phase 7: Audio & Polish

*The game is feature-complete. Now make it feel right: audio, animations, haptics, juice.*

**Depends on:** Phase 6 (all content exists)

### 7.1 Audio System
- Build `lib/audioManager.ts` — preload, play, loop, volume control
- Source or generate all SFX: gunshot, hit (wet impact + musical sting), civilian hit (thud), crowd murmur, scatter, wind, scope raise, inhale/exhale, heartbeat, dossier reveal, cash register, mission failed
- Ambient loops per biome
- Heartbeat tempo increases as breath hold depletes

### 7.2 Animations & Micro-Interactions
- Menu transitions (screen-to-screen slide/fade)
- Cash counter roll-up animation
- Heat meter pulse on gain
- Upgrade card flip/reveal in Black Market
- Contract card selection animation
- Dossier "slap down" animation on briefing

### 7.3 Retirement Cinematics
- Build `components/ui/RetirementScene.tsx`
- 6 pixel art scenes (one per tier), rendered with Skia
- Tier 6 special: animated grayscale-to-color shader transition over 8 seconds
- Cinematic text overlay

### 7.4 Haptic Feedback
- Fire: medium impact
- Target hit: heavy impact + success notification
- Civilian hit: warning notification
- Menu selections: light impact
- Cash earned: light impact

### 7.5 Performance Optimization
- NPC object pooling (recycle off-screen NPCs)
- Off-screen culling (don't draw NPCs outside viewport)
- Sprite atlas batching on Skia canvas
- Profile and optimize for 200 NPCs at 60fps on target devices
- Memory budget enforcement (< 200MB)

### 7.6 Final Polish
- Empty states for all screens
- Loading states / skeleton screens
- Error handling and recovery
- Edge case testing (0 cash, max heat, max day, etc.)

**Phase 7 Deliverable:** The game feels polished, sounds great, runs smoothly, and handles all edge cases. Feature-complete and content-complete.

---

## Phase 8: Platform Builds & Distribution

*The game is done. Now ship it.*

**Depends on:** Phase 7 (game is polished and optimized)

### 8.1 iOS Build
- Configure EAS build for iOS
- App Store assets (screenshots, description, metadata)
- TestFlight beta distribution
- App Store submission

### 8.2 Android Build
- Configure EAS build for Android
- Google Play assets (screenshots, description, metadata)
- Internal testing track
- Google Play submission

### 8.3 Steam / PC Build
- Set up Electron wrapper project
- Integrate Steamworks SDK (achievements, leaderboards)
- Package with electron-builder (Windows, macOS, Linux)
- Steam store page assets
- Steamworks submission

### 8.4 Backend Deployment
- Deploy Express backend via Replit
- Set up leaderboard API routes
- Cloud save sync API (optional)
- Landing page with app store links

### 8.5 Leaderboards
- Global leaderboard: highest total cash at retirement
- Endless Mode leaderboard: highest day reached
- Hardcore Mode leaderboard: separate ranking
- Server-side validation to prevent cheating

**Phase 8 Deliverable:** Game is live on iOS App Store, Google Play, and Steam. Backend serves leaderboards and landing page.

---

## Phase Summary

| Phase | What It Builds | Key Deliverable |
|---|---|---|
| **1** | Assets + project skeleton | Pixel art on disk, configured project |
| **2** | Engine + rendering | Grayscale world with animated NPCs on Skia canvas |
| **3** | Gameplay mechanics | Playable single contract (scope, shoot, hit) |
| **4** | HUD + game state | Full contract with feedback (heat, cash, aftermath) |
| **5** | Menus + progression | Complete game loop (menu → play → shop → repeat) |
| **6** | Hazards + biomes | All 5 venues, all weather/hazard types |
| **7** | Audio + polish | Sounds, animations, haptics, performance |
| **8** | Platform builds | Live on iOS, Android, and Steam |

---

## Estimated Scope

| Phase | Relative Effort |
|---|---|
| Phase 1 | Small (tooling + API calls) |
| Phase 2 | Medium (engine foundation) |
| Phase 3 | Large (core gameplay, most complex) |
| Phase 4 | Medium (state management + UI) |
| Phase 5 | Large (many screens, full flow) |
| Phase 6 | Medium (content expansion) |
| Phase 7 | Medium (polish pass) |
| Phase 8 | Medium (platform-specific work) |
