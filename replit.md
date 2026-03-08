# Scope It Out — Replit Project

## Overview
"Scope It Out" is a tactical puzzle / hidden object sniper game with Balatro-inspired roguelite progression. The player is a colorblind assassin who must identify targets in a grayscale world by matching pixel shapes and silhouettes. Built with Expo (React Native) targeting iOS, Android, and PC (Steam via Electron).

## Core Game Loop (Balatro-Inspired)
- 8 levels → endless mode
- Each level has a score threshold (like Balatro blinds)
- Multiple bounties per level (like hands) — find and eliminate targets
- Limited bullets per bounty (like discards) — every shot costs a bullet
- Base Cash × Multiplier scoring with Balatro-style score animation
- Shop between levels: buy permanent items (jokers) and consumables
- Items modify multipliers, add bullets/bounties, improve scope mechanics

## Stack
- **Frontend:** Expo (React Native) with file-based routing (Expo Router)
- **Game Rendering:** @shopify/react-native-skia for 2D canvas with ColorMatrix grayscale filters
- **Backend:** Express.js (TypeScript) for API and CanvasKit WASM serving
- **Local Storage:** AsyncStorage for offline game state persistence
- **Audio:** expo-av for sound effects and ambient loops (planned)
- **Art Pipeline:** RetroDiffusion API (offline asset generation only)

## Key Files
- `GDD.md` — Full Game Design Document (Balatro-inspired v2.0)
- `ROADMAP.md` — Development roadmap with phases
- `app/(tabs)/index.tsx` — Game screen with phase-based screen switching (menu/levelStart/briefing/playing/bountyResult/levelComplete/levelFailed/shop/gameover/settings)
- `app/_layout.tsx` — Root layout with providers (Input, GameState, Query)
- `components/game/GameCanvas.tsx` — Main Skia Canvas with scope, hit detection, splats, screen shake, bullet tracking, win/lose detection
- `components/game/EnvironmentRenderer.tsx` — Renders city background image with grayscale ColorMatrix filter
- `components/game/NpcLayer.tsx` — NPC sprite rendering with spritesheet animation, grayscale toggle, viewport culling
- `components/game/ScopeOverlay.tsx` — ScopeVignette + ScopeCrosshair; exports getScopeRadius/getScopeMagnification
- `components/game/SplatEffect.tsx` — Blood splat decals, screen shake, haptic feedback
- `components/hud/DossierCard.tsx` — (UNUSED — dossier modal now integrated into LevelHud)
- `components/hud/TouchControls.tsx` — Mobile buttons (fire, breath hold, zoom) + bullet display + web keyboard hints
- `components/hud/ScorePopup.tsx` — Balatro-style score animation (base cash → multiplier → total)
- `components/hud/LevelHud.tsx` — Balatro-style centered HUD: scoring pills (blue base × red mult), weapon card + item cards in loadout row (like Balatro jokers), level badge, bounty counter, bullet icons, score threshold progress bar, tappable target portrait row with dossier modal. Uses `calculateScoringPower()` for real-time mult preview.
- `components/screens/TitleScreen.tsx` — Main menu with animated tactical UI
- `components/screens/LevelStartScreen.tsx` — Level "blind" reveal with threshold, bounty count, items display
- `components/screens/BriefingScreen.tsx` — Bounty briefing with target dossier, bullets, time limit, level progress
- `components/screens/BountyResultScreen.tsx` — Per-bounty results with Balatro score animation, progress bar toward threshold
- `components/screens/ShopScreen.tsx` — Black Market between levels: buy items, reroll, sell
- `components/screens/GameOverScreen.tsx` — Run failed screen with level reached, total score, items collected
- `components/screens/SettingsScreen.tsx` — Sensitivity slider with AsyncStorage persistence
- `contexts/InputContext.tsx` — Abstract input system (touch PanResponder + web keyboard/mouse + WASD panning)
- `contexts/GameStateContext.tsx` — Full game state machine: level/bounty phases, item management, scoring, Balatro-style multipliers
- `engine/levelManager.ts` — Level configs with thresholds, bounty generation, difficulty scaling (8 levels + endless), targetsPerBounty, locationId
- `engine/locationManager.ts` — 8 themed location layouts (Downtown, Old Quarter, Embassy Row, Market District, Financial Center, Waterfront, Transit Hub, Industrial Zone)
- `engine/scoreCalculator.ts` — Balatro-style scoring: base cash × multiplier with item effects, performance bonuses, and `calculateScoringPower()` for passive mult/estimated score previews
- `engine/itemSystem.ts` — Item catalog (23 items), categories, effects, inventory management, shop generation
- `engine/gameLoop.ts` — 60fps requestAnimationFrame loop
- `engine/camera.ts` — 480x270 internal resolution, scaling/letterboxing, world<->screen transforms
- `engine/npcManager.ts` — NPC spawning, path-network movement, flee/scatter AI states
- `engine/scopePhysics.ts` — Perlin noise sway, breath hold (3s stamina, 70% reduction), zoom
- `engine/hitDetection.ts` — Point-in-rect collision, z-ordered front-to-back
- `engine/spriteSheet.ts` — Frame extraction from sprites (96x96, handles single-frame and multi-frame)
- `engine/assetRegistry.ts` — Typed asset registry + target names (50 targets, 10 crowd NPCs, 30 env assets)
- `engine/levelLayout.ts` — City scene generator with parameterized city generation (variable world size, road layout, crowd density)
- `lib/perlin.ts` — 2D Perlin noise for crosshair sway

## Architecture Notes
- Game world renders on a Skia Canvas at 480xDynamic internal resolution (variable world size per location)
- 8 themed locations with different world sizes, road patterns, and crowd densities
- City background: premade pixel art image scaled to world dimensions with grayscale ColorMatrix
- Multiple targets per bounty (3-5): all must be eliminated to complete a bounty
- NPCs placed on road/sidewalk areas; all face south (toward player); scatter on shots
- Canvas fills entire screen; viewport height adapts to device aspect ratio
- UI (HUD, menus, shops) is standard React Native above the canvas — always full color
- Grayscale via Skia ColorMatrix on background and per-NPC; toggled off on target hit
- All game assets are pre-generated and bundled as static PNGs
- CanvasKit WASM served from Express backend
- Web: Uses WithSkiaWeb + React.lazy() to defer Skia imports until CanvasKit loaded
- NPC sprites: single-frame 96x96 PNGs with transparent backgrounds (south-facing idle)
- Generated via RetroDiffusion API (rd_pro__default style, remove_bg: true)
- Target NPC rendered 12% larger with brightness boost for visual distinction
- 50 unique target characters (Flamingo through Judge) with distinct pixel art designs
- Per-kill Balatro-style score popup (base × mult = total) with running level total
- LevelHud shows targets remaining counter, active items, weapon badge, running score

## Item System
- 23 items across 5 categories: Multiplier (6), Resource (4), Scope (4), Score (4), Consumable (5)
- Each item has a unique 32x32 pixel art icon generated via RetroDiffusion API (`assets/game/ui/icons/item-*.png`)
- Icon filenames match item IDs: e.g. `item-hollow-points.png`, `item-blood-money.png`, `item-reroll.png`
- Permanent items: max 5 slots, kept for entire run (like Balatro jokers)
- Consumables: max 3 slots, single-use, activated from BriefingScreen before each bounty
  - Intel Package: highlights target NPC with red border glow for 5 seconds
  - Time Freeze: adds +30s to bounty timer
  - Ammo Crate: adds +3 bullets for the bounty
  - Score Boost: 1x temporary multiplier (wired in scoreCalculator)
- Items modify: multiplier bonuses, bullets per bounty, bounties per level, scope sway, breath hold, zoom, base cash
- Shop offers 4 random items between levels, reroll available
- Level config is centralized in `engine/levelManager.ts` (single source of truth, re-exported from GameStateContext)
- Shared icon maps in `constants/iconMap.ts` (ITEM_ICON_MAP + WEAPON_ICON_MAP)

## Weapon System
- 10 weapons across 4 classes: sidearm (2), SMG (3), rifle (3), sniper (2)
- Default weapon: Service Pistol (free, baseline 1.0x stats)
- Weapon stats: swayMultiplier, maxZoom, bulletBonus, scoreMultiplier, breathDurationMod, scopeSpeedMult
- Higher-tier weapons: less sway, more zoom, better score mult, but may have fewer bullets
- Weapon icons in `assets/game/ui/weapons/weapon-{id}.png`
- `engine/weaponSystem.ts` — weapon catalog, stat functions, tier-weighted shop generation, stat comparison
- Equipped weapon shown in: BriefingScreen, LevelHud, LevelStartScreen loadout
- Shop: "Arms Dealer" section shows 2 weapon offerings per visit with stat comparison vs current
- Weapon stats feed into scope physics via `applyWeaponModifiers()` in `engine/scopePhysics.ts`
- Buying a weapon replaces current (equip-on-buy, no weapon inventory)

## Game Phases
menu → levelStart → briefing → playing → bountyResult → (next bounty or level end) → levelComplete → shop → next levelStart OR levelFailed → gameover

## Level Scaling
- Level 1: threshold $1,500, 3 bounties, 3 bullets, base $400
- Level 8: threshold $50,000, 5 bounties, 3 bullets, base $3,000
- Endless (9+): threshold +30%/level, base cash +$500/level

## Phase Status
- Phase 1 (Asset Generation): COMPLETE
- Phase 2 (Core Engine): COMPLETE
- Phase 3 (Core Gameplay): COMPLETE
- Phase 4 (Game State & Screens): COMPLETE
- Phase 5 (Balatro Loop): COMPLETE — Level/bounty system, items, shop, score animation, HUD
- Phase 6 (Audio & Polish): NOT STARTED
- Phase 7 (Platform Builds): NOT STARTED

## Platform Targets
- iOS: Expo native build via EAS
- Android: Expo native build via EAS
- Steam/PC: Expo web export wrapped in Electron

## Typography
- Pixel font: PressStart2P_400Regular from @expo-google-fonts/press-start-2p
- Font loaded in `app/_layout.tsx` with `useFonts()` — app blocks render until font is loaded
- Font constant: `PIXEL_FONT` exported from `constants/fonts.ts`
- Applied to ALL game UI text: TitleScreen, LevelStartScreen, BriefingScreen, ShopScreen, BountyResultScreen, GameOverScreen, SettingsScreen, LevelHud, DossierCard, ScorePopup, TouchControls, GameCanvas countdown, index.tsx timer
- Press Start 2P has no weight variants — fontWeight is NOT used with this font
- Font sizes reduced ~30-40% from standard (pixel fonts render larger at equivalent pt sizes)

## Important Technical Notes
- metro.config.js: wasm added to assetExts for Metro bundler
- @shopify/react-native-skia@2.4.21 (Expo expects 2.2.12 but works)
- WebGL test tools (Playwright headless) cannot screenshot WebGL canvas content
- Use `style.pointerEvents` instead of `pointerEvents` prop (React Native Web deprecation)
- WASD/Arrow keys for panning; keys tracked via Set in InputContext
- Settings sensitivity persisted in AsyncStorage at @scope_it_out_sensitivity
