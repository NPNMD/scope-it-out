# Game Design Document: Scope It Out
### *Project Codename: Colorblind Hitman*

**Version:** 2.0 — Balatro-Inspired Redesign
**Engine:** Expo (React Native) + react-native-skia + Express Backend
**Genre:** Tactical Puzzle / Hidden Object Sniper / Roguelite
**Inspiration:** Balatro's scoring loop — base × multiplier, items as build-crafting, escalating thresholds
**Art Pipeline:** RetroDiffusion API (offline asset generation only)
**Platform Targets:** iOS, Android, PC/Steam (Electron)

---

## Table of Contents

1. [Concept & Elevator Pitch](#1-concept--elevator-pitch)
2. [Core Loop — The Balatro Model](#2-core-loop--the-balatro-model)
3. [Level Structure](#3-level-structure)
4. [Bounty Mechanics](#4-bounty-mechanics)
5. [Scoring System](#5-scoring-system)
6. [Item System](#6-item-system)
7. [The Shop](#7-the-shop)
8. [Game Mechanics — Scope & Shooting](#8-game-mechanics--scope--shooting)
9. [Failure States](#9-failure-states)
10. [Endless Mode](#10-endless-mode)
11. [Input & Platform Strategy](#11-input--platform-strategy)
12. [Art Pipeline](#12-art-pipeline)
13. [Audio Design](#13-audio-design)
14. [Technical Architecture](#14-technical-architecture)
15. [Target Roster & Crowd Design](#15-target-roster--crowd-design)
16. [Business Model](#16-business-model)

---

## 1. Concept & Elevator Pitch

You are an assassin who sees the world in black and white. At the start of every bounty, you are handed a full-color dossier of your target. Looking down your sniper scope at a chaotic, grayscale city block, you cannot rely on color to find them. You must scan the crowd, matching pixel shapes, haircuts, and clothing silhouettes. When you finally pull the trigger, a successful hit shatters the grayscale illusion, exploding the target into a satisfying, permanent splatter of vibrant color.

**Core Hook:** The player's challenge is not aim — it is *identification*. Color is the red herring. Shape is the truth.

**Balatro Hook:** Each kill scores base cash × your multiplier. Items compound your multiplier across a run. Hit the score threshold to advance. Build absurd combos. Chase the highest score.

---

## 2. Core Loop — The Balatro Model

The game follows Balatro's proven loop: escalating score thresholds, limited actions per round, and items that compound into powerful builds.

```
LEVEL START (show threshold)
  ↓
BOUNTY 1 → HUNT → IDENTIFY → SHOOT → SCORE ANIMATION
  ↓
BOUNTY 2 → HUNT → IDENTIFY → SHOOT → SCORE ANIMATION
  ↓
BOUNTY 3 → HUNT → IDENTIFY → SHOOT → SCORE ANIMATION
  ↓
LEVEL END (score vs threshold)
  ↓
  ├── Score ≥ Threshold → SHOP → NEXT LEVEL
  └── Score < Threshold → GAME OVER
```

### Balatro → Scope It Out Mapping

| Balatro | Scope It Out | Description |
|---|---|---|
| **Blind** | **Level Threshold** | Score you must reach to advance |
| **Hands** | **Bounties** | Number of targets to hunt per level (default 3) |
| **Discards** | **Bullets** | Shots allowed per bounty (default 3) |
| **Playing a hand** | **Completing a bounty** | Find and eliminate the target |
| **Chips × Mult** | **Base Cash × Multiplier** | Shown with animated score popup |
| **Jokers** | **Permanent Items** | Kept for the entire run, modify scoring |
| **Consumables** | **Consumable Items** | Single-use, activated between bounties or levels |
| **Shop** | **Black Market** | Buy items between levels |

---

## 3. Level Structure

### 3.1 The 8-Level Campaign

Each level has a score threshold the player must reach by completing their bounties. Difficulty and rewards scale together.

| Level | Threshold | Bounties | Bullets/Bounty | Base Cash/Bounty | Crowd Density | Time Limit | Difficulty Label |
|---|---|---|---|---|---|---|---|
| 1 | 1,500 | 3 | 3 | 400 | 100 | 90s | Routine |
| 2 | 3,000 | 3 | 3 | 600 | 120 | 85s | Routine |
| 3 | 6,000 | 3 | 3 | 900 | 140 | 75s | Standard |
| 4 | 10,000 | 4 | 3 | 1,200 | 160 | 70s | Standard |
| 5 | 16,000 | 4 | 3 | 1,500 | 180 | 60s | Challenging |
| 6 | 24,000 | 4 | 3 | 2,000 | 200 | 55s | Dangerous |
| 7 | 35,000 | 5 | 3 | 2,500 | 220 | 50s | Dangerous |
| 8 | 50,000 | 5 | 3 | 3,000 | 250 | 45s | Lethal |

### 3.2 Level Start Screen

Before each level, the player sees:
- Level number and difficulty label
- Score threshold to beat (the "blind")
- Number of bounties available
- Bullets per bounty
- Currently owned items (loadout display)
- "Begin" button

### 3.3 Level End

After all bounties are completed (or no bounties remain):
- If running score ≥ threshold → Level Complete → Shop → Next Level
- If running score < threshold → Game Over (run ends)

---

## 4. Bounty Mechanics

### 4.1 Bounty Flow

Each bounty is a self-contained hunt:

1. **Briefing:** Target dossier shown (portrait, name, 2-4 visual descriptors)
2. **Hunt:** Grayscale city scene loads with crowd. Target is hidden among NPCs.
3. **Shoot:** Player finds target, steadies scope, fires.
4. **Score:** Balatro-style score animation plays. Points add to level running total.

### 4.2 Bullets (The "Discard" Resource)

Each bounty gives the player a limited number of bullets (default: 3).

- Every shot costs 1 bullet — hit or miss, target or civilian
- **Bullets = 0:** Bounty ends as failed. Target escapes. No score earned.
- Items can increase bullets per bounty (e.g., "Extended Mag" → +2 bullets)
- Bullets reset each bounty (they do not carry between bounties)

### 4.3 Bounty Outcomes

| Outcome | Effect |
|---|---|
| **Target eliminated** | Base cash earned × multiplier. Score animation plays. |
| **Civilian killed** | Bullet spent. Civilian collapses (gray particle burst, no color). Crowd scatters. Target may flee. |
| **Miss** | Bullet spent. Crowd scatters briefly. Target does not flee on clean miss. |
| **Bullets exhausted** | Bounty failed. No score earned. Bounty is consumed (count decreases). |

### 4.4 Bounty Count (The "Hands" Resource)

Each level gives the player N bounties (see Level Structure table).

- Completing or failing a bounty consumes it
- When all bounties are used, the level ends
- Items can add bounties per level (e.g., "Extra Contracts" → +1 bounty)
- More bounties = more chances to hit the threshold

---

## 5. Scoring System

### 5.1 The Balatro Formula

Every successful bounty kill scores:

```
Bounty Score = Base Cash × Total Multiplier
```

Where:
- **Base Cash** = the level's base cash value (see table in Section 3.1)
- **Total Multiplier** = 1.0 + sum of all active multiplier bonuses from items and performance

### 5.2 Performance Bonuses (Added to Multiplier)

| Bonus | Condition | Effect |
|---|---|---|
| **Clean Kill** | Target killed with first bullet | +0.5 mult |
| **Speed Bonus** | Bounty completed in < 30% of time limit | +0.3 mult |
| **No Collateral** | Zero civilians hit during bounty | +0.2 mult |
| **Efficiency** | ≤ 2 shots fired total | +0.2 mult |

These performance bonuses stack with item bonuses.

### 5.3 Score Animation (The Balatro Moment)

After each successful kill, a dramatic score animation plays:

1. **Base Cash** rolls up (white text, counting animation)
2. Brief pause
3. **"×"** symbol appears
4. **Multiplier** value slams in (red/gold text, scale-up animation)
5. **Total** for this bounty calculates and displays (green text, large)
6. Total flies to the running score counter and adds in

This animation is the core dopamine hit. It must feel as satisfying as Balatro's chip×mult reveal.

### 5.4 Running Score Display

During a level, the player always sees:
- Current level score (running total from bounties completed)
- Score threshold (the target)
- Progress bar (score / threshold)

---

## 6. Item System

Items are the build-crafting heart of the game. Like Balatro's jokers, they define your strategy and create exponential scoring combos.

### 6.1 Item Categories

#### Category A: Multiplier Items (Permanent)

These modify the multiplier applied to every bounty score.

| Item | Effect | Cost | Description |
|---|---|---|---|
| **Hollow Points** | +0.5 mult per clean kill | $800 | "One shot. Maximum impact." |
| **Blood Money** | +0.3 mult flat (always active) | $600 | "Every job pays a little better when you know the right people." |
| **The Vulture** | +0.15 mult per civilian in the crowd (scales with density) | $1,000 | "More witnesses, more thrill, more pay." |
| **Double Tap** | +1.0 mult if target killed with exactly 2 shots | $700 | "The first shot says hello. The second says goodbye." |
| **Adrenaline Rush** | +0.5 mult if bounty completed in < 20s | $900 | "The clock is your best friend." |
| **Perfectionist** | +2.0 mult if entire level completed with zero misses | $1,500 | "Perfection has a price. So does imperfection." |

#### Category B: Resource Items (Permanent)

These give the player more actions per level.

| Item | Effect | Cost | Description |
|---|---|---|---|
| **Extended Mag** | +2 bullets per bounty | $500 | "More lead, more chances." |
| **Extra Contracts** | +1 bounty per level | $1,200 | "There's always one more name on the list." |
| **Bulk Order** | +2 bounties per level | $2,500 | "When it rains, it pours." |
| **Second Wind** | If a bounty fails, get 1 retry (once per level) | $1,000 | "Everyone deserves a second chance. Even you." |

#### Category C: Scope & Aim Items (Permanent)

These modify the shooting mechanics.

| Item | Effect | Cost | Description |
|---|---|---|---|
| **Steady Hands** | -30% scope sway | $600 | "Like a surgeon with a rifle." |
| **Iron Lungs** | Breath hold lasts 5s instead of 3s | $700 | "Inhale. Hold. Forever." |
| **Eagle Eye** | Scope zoom 3x available (normally max 2x) | $800 | "See the sweat on their brow." |
| **Quick Draw** | Scope raises 50% faster | $400 | "Time is money. Speed is survival." |

#### Category D: Score Items (Permanent)

These modify base cash or provide conditional bonuses.

| Item | Effect | Cost | Description |
|---|---|---|---|
| **Offshore Account** | +25% base cash on all bounties | $1,000 | "The taxman can't find what doesn't exist." |
| **Speed Demon** | +50% to speed bonus value | $600 | "Fast and lethal." |
| **Headhunter** | +$500 flat bonus per bounty completed | $800 | "Every head has a price." |
| **Streak Bonus** | +0.2 mult for each consecutive successful bounty in a level | $900 | "Momentum is everything." |

#### Category E: Consumables (Single-Use)

These are used once and discarded.

| Item | Effect | Cost | Description |
|---|---|---|---|
| **Ammo Crate** | +3 bullets for next bounty only | $200 | "Special delivery." |
| **Intel Package** | Target is highlighted with a subtle glow for 5s at bounty start | $300 | "A friend on the inside." |
| **Time Freeze** | +30s added to next bounty timer | $250 | "Bought yourself some time." |
| **Score Boost** | +1.0 mult for next bounty only | $500 | "One-time deal. Make it count." |
| **Reroll** | Reroll the shop offerings (3 new items) | $100 | "Let's see what else you've got." |

### 6.2 Item Slots

- **Permanent items:** Maximum 5 slots (like Balatro's joker slots). Items can be sold back at 50% value.
- **Consumables:** Maximum 3 held at once. Used from inventory between bounties or at level start.

### 6.3 Item Synergies

Items are designed to create meaningful combos:
- **Extended Mag + Double Tap:** More bullets means you can intentionally take 2 shots for the Double Tap bonus
- **Extra Contracts + Streak Bonus:** More bounties = longer streaks = higher mult
- **Hollow Points + Steady Hands:** Easier clean kills with less sway
- **The Vulture + higher levels:** Crowd density scales up, so Vulture's mult scales naturally
- **Perfectionist + Iron Lungs + Steady Hands:** The "no miss" build

---

## 7. The Shop (Black Market)

### 7.1 When It Appears

The shop appears between levels, after the player meets the score threshold. It does not appear on game over.

### 7.2 Shop Layout

```
┌─────────────────────────────────────────────────────┐
│  BLACK MARKET                          Cash: $X,XXX │
│  ─────────────────────────────────────────────────  │
│                                                     │
│  [ITEM 1]    [ITEM 2]    [ITEM 3]    [ITEM 4]     │
│   $XXX        $XXX        $XXX        $XXX         │
│                                                     │
│  ─────────────────────────────────────────────────  │
│  YOUR ITEMS: [icon] [icon] [icon] [icon] [icon]    │
│  CONSUMABLES: [icon] [icon] [icon]                  │
│                                                     │
│  [REROLL $100]                    [NEXT LEVEL →]   │
└─────────────────────────────────────────────────────┘
```

### 7.3 Shop Rules

- 4 items offered (random selection from catalog, weighted by level)
- Player can buy any number they can afford and have slots for
- Reroll replaces all 4 offerings (costs $100, increases by $50 each reroll)
- Permanent items go into the 5 item slots (must sell one if full)
- Consumables go into the 3 consumable slots
- "Next Level" exits the shop and starts the next level

### 7.4 Item Pricing Scaling

Shop item costs do not change between levels. The player earns more cash at higher levels, making expensive items accessible later in the run.

---

## 8. Game Mechanics — Scope & Shooting

These are unchanged from the original design. The shooting mechanic is the core of the game.

### 8.1 The Scope & Sensory Deprivation

| Property | Detail |
|---|---|
| **Vignette** | 80% of the screen is darkened outside the scope circle |
| **Scope FOV** | Narrow. Player must actively pan to scan the crowd. |
| **Scope Pan** | Scope moves via pan action (touch drag / mouse move) |
| **Weapon Sway** | Crosshair drifts on a Perlin-noise path |
| **Breath Hold** | Reduces sway by 70% for 3 seconds. Stamina depletes and recharges. |
| **Zoom Levels** | Two levels: standard and 2x. Items can unlock 3x. |
| **Fire** | Dedicated fire action (on-screen button / left click) |
| **Map/Scope Toggle** | Toggle between full map view and scoped view |

### 8.2 The "Color Shatter" Hit Effect

On target hit:
1. Grayscale shader removed from target sprite (full color reveal)
2. Colorful pixel blood splat decal at hit position
3. Brief screen shake (0.15s) + haptic feedback
4. Score animation triggers

### 8.3 The Grayscale Shader

All world sprites pass through a Skia ColorMatrix that desaturates to grayscale. Per-NPC toggle allows individual color reveal on hit. UI is always full color (React Native views above the canvas).

### 8.4 NPC Crowd System

- NPCs spawned from archetype sprite pool
- Crowd density configurable per level (100–250 NPCs)
- NPCs are stationary with idle animation (placed on grid across road areas)
- Target placed randomly among crowd with occlusion check
- Scatter behavior on shots (brief flee animation)

---

## 9. Failure States

### 9.1 Bounty Failure

A bounty fails when:
- All bullets are exhausted without killing the target
- Time limit expires (target escapes)

Failed bounty: no score earned, bounty count decremented.

### 9.2 Level Failure (Game Over)

A level fails when:
- All bounties are used and running score < threshold
- This ends the run

### 9.3 Game Over Screen

Shows:
- Final level reached
- Total score across the run
- Items collected
- "Try Again" and "Main Menu" buttons

---

## 10. Endless Mode

### 10.1 Entry

After completing Level 8, the player enters Endless Mode. The run continues with no cap.

### 10.2 Endless Scaling

| Endless Level | Threshold | Bounties | Bullets | Base Cash | Crowd |
|---|---|---|---|---|---|
| 9 | 70,000 | 5 | 3 | 3,500 | 250 |
| 10 | 95,000 | 5 | 3 | 4,000 | 250 |
| 11+ | +30% per level | 5 | 3 | +500/level | 250 (max) |

### 10.3 Endless Mode Design

- Score thresholds increase by ~30% each level beyond 8
- Base cash increases linearly
- Crowd density stays at maximum
- Time limits continue to decrease (floor: 30s)
- The only way to survive is through strong item builds
- Run ends when the player fails a level threshold

---

## 11. Input & Platform Strategy

All input is routed through an InputManager. No component reads raw gestures directly.

| Abstract Action | Mobile (Touch) | PC (Keyboard/Mouse) |
|---|---|---|
| `scopePan` | Single-finger drag | Mouse move / WASD |
| `breathHold` | Hold on-screen button | Hold Space/Shift |
| `fire` | Tap fire button | Left click |
| `zoomToggle` | Tap zoom button | Scroll wheel / Z |
| `scopeToggle` | Tap scope button | Right click / Tab |

Touch targets minimum 48x48 logical pixels.

---

## 12. Art Pipeline

All assets are pre-generated via RetroDiffusion API at build time. No runtime API calls.

- **NPC spritesheets:** 160x128 (5 cols × 4 rows of 32x32 frames), 4 directional rows
- **Target assets:** 10 targets with unique silhouettes + descriptors
- **Decoy assets:** 2 decoys per target (share visual traits)
- **Item icons:** 32x32 pixel art icons per item (generated via RetroDiffusion)
- **Environment:** Premade city background image
- **VFX:** Blood splat decals (64x64)
- **UI:** Shop panel, dossier frame, contract card frames

---

## 13. Audio Design

Audio handled via expo-av with a centralized AudioManager.

### 13.1 Sound Effects

| Sound | Trigger |
|---|---|
| **Gunshot** | Fire action |
| **Target Hit** | Wet impact + musical sting (major chord) |
| **Civilian Hit** | Dull thud, no sting |
| **Crowd Scatter** | Gasps/footsteps on shot |
| **Scope Raise** | Mechanical click |
| **Breath Inhale/Exhale** | Breath hold start/end |
| **Heartbeat** | While scope active (tempo increases as stamina depletes) |
| **Score Ding** | Each digit rolling in score animation |
| **Multiplier Slam** | When multiplier kicks in during score animation |
| **Shop Purchase** | Cash register sound |
| **Level Complete** | Triumphant fanfare |
| **Game Over** | Low dissonant tone |

### 13.2 Ambient

- Looping crowd murmur + city sounds
- Wind loop while scope active

---

## 14. Technical Architecture

### 14.1 Stack

- **Frontend:** Expo (React Native) with Expo Router
- **Rendering:** @shopify/react-native-skia for 2D canvas
- **Backend:** Express.js (TypeScript)
- **Local Storage:** AsyncStorage for run state
- **Audio:** expo-av

### 14.2 Key Engine Modules

```
engine/
├── levelManager.ts       — Level configs, thresholds, scaling, bounty generation
├── scoreCalculator.ts    — Base × mult calculation with item effects
├── itemSystem.ts         — Item catalog, categories, effects, inventory management
├── scopePhysics.ts       — Perlin sway, breath hold, zoom
├── hitDetection.ts       — Point-in-rect collision
├── npcManager.ts         — NPC spawning, crowd, scatter
├── camera.ts             — Viewport, scaling, transforms
├── spriteSheet.ts        — Frame extraction from spritesheets
├── assetRegistry.ts      — Asset loading and registry
├── gameLoop.ts           — 60fps requestAnimationFrame loop
└── levelLayout.ts        — City scene generator
```

### 14.3 Game State

```
RunState (persisted per run)
├── currentLevel: number (1-8, 9+ for endless)
├── totalRunScore: number
├── runCash: number (for shop spending)
├── ownedItems: Item[] (permanent, max 5)
├── consumables: ConsumableItem[] (max 3)
├── levelsCompleted: number
└── isEndless: boolean

LevelState (in-memory, per level)
├── levelConfig: LevelConfig
├── bountiesRemaining: number
├── currentBountyIndex: number
├── levelScore: number (running total for this level)
├── scoreThreshold: number
└── bountyResults: BountyResult[]

BountyState (in-memory, per bounty)
├── target: NPC
├── bulletsRemaining: number
├── shotsFired: number
├── civiliansKilled: number
├── timeRemaining: number
└── isComplete: boolean
```

### 14.4 Game Phases

```
menu → levelStart → briefing → playing → bountyResult → 
  ├── (more bounties) → briefing → playing → bountyResult → ...
  ├── (threshold met) → levelComplete → shop → levelStart → ...
  ├── (threshold not met) → gameover
  └── (level 8 complete) → endless continues with levelStart
```

---

## 15. Target Roster & Crowd Design

### 15.1 Crowd NPCs

- 2-3 visual archetypes per biome (City Block: business suit, hoodie, casual dress)
- Intentionally boring — visual noise, not a puzzle
- Same silhouette within archetype, minor surface variation

### 15.2 Targets

10 pre-authored targets with unique silhouettes:

| # | Codename | Key Visual Traits |
|---|---|---|
| 1 | The Flamingo | Pink feathered outfit, tall headdress |
| 2 | The Consul | Dark formal suit, diplomatic sash |
| 3 | The Canary | Bright yellow coat, small hat |
| 4 | The Lumberjack | Red flannel, thick beard, axe |
| 5 | The Tourist | Hawaiian shirt, camera, sunhat |
| 6 | The Nun | Black/white habit, rosary |
| 7 | The Sailor | Navy peacoat, sailor cap |
| 8 | The Cowboy | Wide-brim hat, leather boots |
| 9 | The Surgeon | Blue scrubs, surgical mask |
| 10 | The Mime | Black/white stripes, beret |

---

## 16. Business Model

| Platform | Model | Price |
|---|---|---|
| Steam | Premium | $9.99–$14.99 |
| iOS | Premium | $4.99–$6.99 |
| Android | Premium | $4.99–$6.99 |

No ads. No loot boxes. No pay-to-win.
