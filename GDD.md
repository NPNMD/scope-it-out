# Game Design Document: Scope It Out
### *Project Codename: Colorblind Hitman*

**Version:** 1.0 — Replit/Expo Stack Adaptation
**Engine:** Expo (React Native) + react-native-skia + Express Backend
**Genre:** Tactical Puzzle / Hidden Object Sniper / Roguelite
**Target Audience:** Fans of tactical games, pixel art, and intense "Where's Waldo"-style hunting.
**Art Pipeline:** RetroDiffusion API (img2img + animation styles) — offline asset generation only
**Platform Targets:** iOS (Expo native build), Android (Expo native build), PC/Steam (Electron-wrapped web export). Identical gameplay across all platforms. Input method adapts; mechanics do not.

---

## Table of Contents

1. [Concept & Elevator Pitch](#1-concept--elevator-pitch)
2. [Game Modes & Core Loop](#2-game-modes--core-loop)
3. [Game Mechanics](#3-game-mechanics)
4. [Failure States & Penalty System](#4-failure-states--penalty-system)
5. [Difficulty Scaling](#5-difficulty-scaling)
6. [Audio Design](#6-audio-design)
7. [Input & Platform Strategy](#7-input--platform-strategy)
8. [Art Pipeline — RetroDiffusion API](#8-art-pipeline--retrodiffusion-api)
9. [Asset Resolution Standard](#9-asset-resolution-standard)
10. [Progression — Run Structure & Meta](#10-progression--run-structure--meta)
11. [Technical Architecture (Expo/React Native)](#11-technical-architecture-exporeact-native)
12. [Open Questions / TBD](#12-open-questions--tbd)
13. [Environmental Hazards](#13-environmental-hazards)
14. [Retirement Tiers & Endings](#14-retirement-tiers--endings)
15. [Target Roster & Crowd Population Design](#15-target-roster--crowd-population-design)
16. [Business Model & Monetization](#16-business-model--monetization)
17. [Black Market Shop Tooltips](#17-black-market-shop-tooltips)

---

## 1. Concept & Elevator Pitch

You are an assassin who sees the world in black and white. At the start of every contract, you are handed a full-color dossier of your target. Looking down your sniper scope at a chaotic, grayscale city block, you cannot rely on color to find them. You must scan the crowd, matching pixel shapes, haircuts, and clothing silhouettes. When you finally pull the trigger, a successful hit shatters the grayscale illusion, exploding the target into a satisfying, permanent splatter of vibrant color.

**Core Hook:** The player's challenge is not aim — it is *identification*. Color is the red herring. Shape is the truth.

---

## 2. Game Modes & Core Loop

The game offers two modes. Both share the same core sniper mechanic (Sections 3–6). They differ in structure, stakes, and progression.

---

### Mode A: Roguelite Run (Primary / Default)

A single run is a **10-Day Campaign**. Each "Day" is one contract. The difficulty ramps predictably across Days 1–10. After Day 10, the player faces a pivotal choice. If the run ends early (Heat 100% or target escape), the campaign is over and the player converts earnings to Blood Money.

```
DAY 1
  ↓
CONTRACT BOARD → BRIEFING → HUNT → IDENTIFY → SHOT → AFTERMATH → BLACK MARKET
       ↑______________________________________________|  (Days 1–9)
                                                              ↓ (after Day 10)
                                              ┌──────────────────────────────┐
                                              │       DAY 10 CHOICE          │
                                              │  RETIRE  ──or──  BURN IDENTITY│
                                              └──────┬───────────────┬────────┘
                                                     ↓               ↓
                                              RETIREMENT         ENDLESS MODE
                                              CINEMATIC          (Day 11+, no cap)
                                                     ↓               ↓
                                              HIDEOUT (meta)   HIDEOUT on death
```

**The Campaign (Days 1–10):**
- Exactly 10 contracts. Difficulty ramps predictably. See Section 5 for the Day-by-Day scaling table.
- The goal is to build the largest possible **total payout** by Day 10 using Base Cash × Multiplier math.
- **Economy strategy:** Buy `+Base Cash` upgrades early (Days 1–4) to build a war chest. Pivot to `×Multiplier` upgrades later (Days 5–10) to compound that base into massive payouts.

**The Day 10 Choice:**
After completing Day 10, the player is shown their total earnings and presented with two options:

| Choice | Description | Outcome |
|---|---|---|
| **Retire** | Lock in your earnings. Trigger the Retirement Tier cinematic based on total cash. | Run ends. 100% Blood Money conversion. |
| **Burn Your Identity** | Destroy your current identity and enter Endless Mode. | Day 11+ begins. No cap on difficulty or payout. |

**Endless Mode (Day 11+):**
- The procedural generator scales with no ceiling.
- Heat penalties **double** (civilian kill = +50% Heat instead of +25%).
- Timers plummet (Contract C time limits drop to 30s, then 15s).
- Decoy counts flood the screen.
- This is the **only** way to reach the Trillion-Dollar payouts required for Tier 5 and Tier 6 endings.
- The run ends when Heat hits 100% or the player manually retires. On death, 50% Blood Money conversion.

**The Contract Board:**
1. Before each Day, the player is presented with **3 generated contracts** to choose from.
   - Each contract has a visible risk/reward profile:

   | Slot | Risk | Example Conditions | Payout |
   |---|---|---|---|
   | Contract A | Safe | Daylight, standard crowd, no time limit | Low Base Cash |
   | Contract B | Risky | Rain + umbrellas, fast-moving target, medium crowd | Medium Base Cash |
   | Contract C | Deadly | Nightclub, 60-second timer, max crowd density | High Base Cash |

   - Contract parameters that vary: base payout, crowd density, time limit, weather/hazard, venue type.
   - Conditional Spike upgrades (see Section 10.2) may make a normally "bad" contract extremely valuable.

2. **The Briefing**
   - Player receives a **Target Dossier**: a 32x32 pixel art portrait of the mark in full, vibrant color.
   - Dossier lists 2–4 visual descriptors (e.g., "Neon pink jacket, gold chains, shaved head").
   - A brief contract flavor text sets tone (no mechanical weight).

3. **The Hunt**
   - Level loads. The entire world is rendered in **grayscale via a Skia shader**.
   - Player views the world through a restricted sniper scope overlay (vignette + zoom).
   - Hundreds of NPCs move through the scene. The target is among them.

4. **The Identify**
   - Player pans the scope, reading silhouettes and shapes to find the match.
   - No color cues exist in the game world — only the dossier portrait (shown in the HUD corner).

5. **The Shot**
   - Player holds breath to steady the crosshair sway and fires.

6. **The Aftermath**
   - **Correct target hit:** Grayscale shader strips from the target. Colorful pixel-blood explosion fires. Color stains the environment permanently. Payout = `Base Cash × Total Multiplier`.
   - **Civilian hit:** Heat Level rises. Target is alerted and flees. See Section 4.
   - **Miss:** Crowd scatters briefly. Target does not flee on a clean miss.

7. **The Black Market**
   - Between contracts, player spends **run cash** on upgrades from the Black Market. See Section 10.2.
   - Run cash is volatile — it is lost if the run ends before retirement.

8. **Run End (Early)**
   - If Heat reaches 100% or the target escapes with Heat already high, the run ends immediately.
   - 50% of total run cash converts to **Blood Money** (permanent currency).
   - Player visits the **Hideout** to spend Blood Money on permanent unlocks. See Section 10.3.

---

### Mode B: Standard Mode (Casual / Optional)

A linear sequence of contracts with no permadeath and no Contract Board. Designed for players who want to experience the sniper mechanic without run management pressure.

```
BRIEFING → HUNT → IDENTIFY → SHOT → AFTERMATH → UPGRADE SHOP → next contract
```

- Contracts are presented in a fixed sequence (10 contracts for v1.0).
- No Contract Board — contracts are pre-assigned.
- Upgrades from the shop persist across sessions (not lost on failure).
- Heat Level increments crowd density as described in Section 4 but does not end the run.
- Failing a contract (target escapes) means no payout for that contract; the player can retry or skip.
- No Blood Money or Hideout — Standard Mode has its own persistent upgrade shop. This shop offers the same Category C (Scope & Aim) upgrades at fixed prices. Upgrades purchased in Standard Mode persist across sessions via AsyncStorage. Category A, B, and D upgrades are exclusive to Roguelite Run.

---

## 3. Game Mechanics

### 3.1 The Scope & Sensory Deprivation

All scope interactions are defined as **abstract actions**, not input methods. See Section 7 for the full platform input mapping.

| Property | Detail |
|---|---|
| **Vignette** | 80% of the screen is darkened/blurred outside the scope circle |
| **Scope FOV** | Narrow. Player must actively pan to scan the crowd. |
| **Scope Pan** | The scope moves in response to the player's **pan action** (touch drag / mouse move / analog stick). The mechanic is identical on all platforms — only the input source differs. |
| **Weapon Sway** | Crosshair drifts on a Perlin-noise path at all times |
| **Breath Hold** | Activating the **breath hold action** (hold on-screen button / hold key / hold trigger) reduces sway by 70% for up to 3 seconds. Stamina meter depletes and recharges. The action is a sustained hold on all platforms — no tap-to-toggle. |
| **Zoom Levels** | Two zoom levels: standard and 2x. Activated via **zoom action** (pinch gesture / scroll wheel / tap button / bumper). 2x reduces scope FOV further. |
| **Fire** | The **fire action** (tap crosshair / left click / trigger) sends the shot. On touch platforms, the fire button is a dedicated on-screen element, not a tap-anywhere interaction, to prevent accidental shots. |

### 3.2 The "Color Shatter" Hit Effect

When the target's hitbox is struck by the crosshair point query:

1. The grayscale shader is removed from the target sprite, instantly revealing full color.
2. A particle burst of colorful 2D pixels fires outward (animated with react-native-reanimated).
3. A color splat decal (randomized blood-splatter sprite) is instantiated at the hit position and persists for the remainder of the level. Splat decals are drawn on a dedicated "color layer" on the Skia canvas that is exempt from the grayscale shader — they always render in full color.
4. A brief screen-shake is triggered (0.15 seconds, low intensity) + haptic feedback on mobile.

**Hit detection implementation note:**

Hit detection is a **point-in-rect collision check** at the exact position of the crosshair at the moment the player fires. The game checks the crosshair's world-space coordinate against all NPC bounding boxes (sorted front-to-back by z-index):

```typescript
// hitDetection.ts
function checkHit(crosshairWorldPos: Vec2, npcs: NPC[]): HitResult | null {
  const sortedByZ = [...npcs].sort((a, b) => b.zIndex - a.zIndex);
  for (const npc of sortedByZ) {
    if (pointInRect(crosshairWorldPos, npc.boundingBox)) {
      if (npc.isTarget) {
        return { type: 'target', npc };
      } else {
        return { type: 'civilian', npc };
      }
    }
  }
  return null; // miss
}
```

This is more accurate, simpler, and has no edge cases around line-of-sight clipping.

### 3.3 The Grayscale Shader

All world sprites (NPCs, environment, props) pass through a Skia `RuntimeEffect` shader that desaturates them to grayscale. The shader is toggled per-sprite via a boolean parameter, allowing individual NPCs to "pop" into color on hit without affecting others.

```glsl
// Skia GLSL grayscale shader
uniform shader image;
uniform float isGrayscale;

half4 main(float2 coord) {
  half4 col = image.eval(coord);
  float gray = dot(col.rgb, half3(0.299, 0.587, 0.114));
  return isGrayscale > 0.5
    ? half4(gray, gray, gray, col.a)
    : col;
}
```

**Critical layering rule — UI is exempt from the grayscale shader:**

The grayscale shader covers the game canvas only (rendered via Skia Canvas). All UI elements (HUD, Black Market, dossier, tooltips) are standard React Native components rendered **above** the game canvas in the component tree. React Native's natural view layering ensures the UI is always full-color.

This is not just a technical requirement — it is a deliberate aesthetic choice. The contrast between the bleak, black-and-white game world and the vibrant, hyper-colorful UI reinforces the game's theme: in this assassin's world, money and information are the only things that have color.

### 3.4 NPC Crowd System

- NPCs are spawned from a pre-loaded sprite pool managed by the game engine context.
- Each NPC follows a randomized waypoint path through the scene, animated frame-by-frame.
- NPCs use `animation__small_sprites` (32x32) animated spritesheets from RetroDiffusion (pre-generated, bundled as static assets).
- **Crowd density** is a configurable parameter that scales with difficulty.
- NPC movement is calculated on the JS thread using simple linear interpolation between waypoints. Rendering is handled by Skia's hardware-accelerated canvas.

### 3.5 Procedural Target Placement & Occlusion Check

- The target is placed by the same spawner logic as regular NPCs.
- **Spawn-time occlusion check:** After placement, the engine checks the target's bounding box against all foreground prop rects.
- If the target is **more than 85% occluded** at spawn, the spawner forces a new position.
- **Dynamic occlusion (mid-hunt):** The target is not re-checked after spawn. NPCs and props can naturally occlude the target during the hunt. This is intentional and adds difficulty. However, the target's pathfinding is weighted to prefer open areas (configurable weight: `0.6` toward open space by default).

---

## 4. Failure States & Penalty System

This section defines what happens when the player makes a mistake. Rules are annotated by mode where behavior differs.

### 4.1 The Heat Level

Heat is a 0–100% meter that tracks how much attention the assassin has drawn.

| Mode | Heat Behavior |
|---|---|
| **Roguelite Run** | Heat is a **run-ending meter**. At 100%, the run is over immediately. Heat resets to 0% at the start of each new run. |
| **Standard Mode** | Heat increments crowd density on subsequent contracts (no run-ending consequence). Heat resets between sessions. |

**Heat gain per event:**

| Event | Heat Gained (Roguelite) | Effect (Standard) |
|---|---|---|
| Civilian killed | +25% | Next contract: +20% crowd density |
| Target escapes | +50% | Contract failed, no payout |
| Missed shot near crowd | +0% | No effect |

At 4 civilian kills in a single Roguelite Run, Heat reaches 100% and the run ends.

### 4.2 Civilian Hit

| Consequence | Roguelite Run | Standard Mode |
|---|---|---|
| **Immediate** | Civilian collapses with a gray particle burst (no color — they are innocent). | Same. |
| **Heat** | +25% Heat | Crowd density +20% on next contract |
| **Cash Penalty** | $200 deducted from run cash | $200 deducted |
| **Alert Phase** | Target enters `FLEE` state at 1.5x speed toward nearest scene edge | Same |
| **Flee Duration** | 8 seconds before target exits scene | Same |

### 4.3 Target Flees (Escape)

| Consequence | Roguelite Run | Standard Mode |
|---|---|---|
| **Heat** | +50% Heat | No heat effect |
| **Payout** | $0 for this contract | $0 for this contract |
| **Run state** | Run continues unless Heat hits 100% | Player can retry or skip |
| **Cash retained** | Run cash from previous contracts is kept | Persistent cash is kept |

### 4.4 Miss (No Civilian Hit)

- Crowd NPCs within a radius of the bullet impact scatter briefly (run animation, 1.5 seconds).
- The target does **not** flee on a clean miss.
- No Heat gain. No cash penalty.
- Behavior is identical in both modes.

### 4.5 Hardcore Mode (Optional, Roguelite Run only)

- One civilian kill = immediate run end (Heat jumps to 100%).
- Unlocked after completing Standard Mode.
- Leaderboard eligible.

---

## 5. Difficulty Scaling

### 5.1 Campaign Ramp (Days 1–10)

Difficulty escalates predictably across the 10-Day Campaign. The Contract Board always offers A/B/C tiers, but the *minimum* tier available shifts as Days progress.

| Day | Min Contract Tier Available | Crowd Density Range | Hazards Available | Base Time Limit (Contract C) |
|---|---|---|---|---|
| 1–2 | A (Safe only) | 40–60 NPCs | None | None |
| 3–4 | A / B | 40–80 NPCs | Rain + Umbrellas (B only) | None |
| 5–6 | A / B / C | 60–120 NPCs | Rain, Nighttime | 60 seconds |
| 7–8 | B / C | 80–150 NPCs | Rain, Nighttime, Nightclub | 60 seconds |
| 9–10 | B / C / C+ | 100–200 NPCs | All hazards; C+ = compound | 45 seconds |

### 5.2 Contract Tier Parameters

| Parameter | Contract A (Safe) | Contract B (Risky) | Contract C (Deadly) | C+ (Compound) |
|---|---|---|---|---|
| **Crowd Density** | 40–60 NPCs | 80–120 NPCs | 150–200 NPCs | 200 NPCs (max) |
| **Target Similarity** | Unique silhouette | 1–2 near-matching decoys | 3–5 near-matches; subtle differences | 5–8 near-matches |
| **Target Movement Speed** | Slow (0.7x) | Normal (1.0x) | Fast (1.3x) | Very fast (1.6x) |
| **Occlusion Weight** | Target prefers open areas | Neutral | Target slightly prefers cover | Target actively seeks cover |
| **Flee Speed Multiplier** | 1.5x | 1.7x | 2.0x | 2.5x |
| **Scope Sway Intensity** | Low | Medium | High | Very high |
| **Breath Hold Duration** | 3 seconds | 2.5 seconds | 2 seconds | 1.5 seconds |
| **Environmental Hazards** | None | Rain + Umbrellas (optional) | Nighttime or Nightclub + Time Limit | Two simultaneous hazards |
| **Time Limit** | None | None | 60 seconds | 45 seconds |

### 5.3 Endless Mode Scaling (Day 11+)

Endless Mode removes all difficulty ceilings. Each Day beyond 10 applies a compounding penalty multiplier.

| Endless Day | Heat Penalty per Civilian | Contract C Time Limit | Decoy Count Modifier | Notes |
|---|---|---|---|---|
| Day 11–15 | +50% (doubled from Campaign) | 30 seconds | +50% more decoys | Entry-level Endless |
| Day 16–20 | +50% | 20 seconds | +100% more decoys | Multiplier builds become mandatory |
| Day 21–25 | +75% | 15 seconds | +200% more decoys | Near-impossible without Rule Breaker perks |
| Day 26+ | +100% (one kill = run over) | 10 seconds | +300% more decoys | Effectively Hardcore Mode |

**Near-Match Decoys:** In Contract B and above, near-match decoys share one or two visual traits with the target. See Section 8.4 for the generation pipeline.

**Critical implementation note — Base Cash must scale exponentially in Endless Mode:**

The difficulty penalties in Endless Mode are only survivable if the reward keeps pace. The `EndlessModeManager` must apply an **exponential base cash multiplier** to every contract beyond Day 10:

| Endless Day | Base Cash Multiplier | Example: $1,000 base becomes |
|---|---|---|
| Day 11–15 | ×10 | $10,000 |
| Day 16–20 | ×100 | $100,000 |
| Day 21–25 | ×1,000 | $1,000,000 |
| Day 26–30 | ×100,000 | $100,000,000 |
| Day 31+ | ×10,000,000 | $10,000,000,000 |

These multipliers apply to the raw `payoutBase` in the contract config **before** the player's in-run `Total Multiplier` is applied.

---

## 6. Audio Design

Audio is a first-class mechanic in a sniper game. Every sound either builds tension or delivers payoff. Audio is handled via `expo-av` for sound playback with a centralized `AudioManager` module.

### 6.1 Ambient / World

| Sound | Detail |
|---|---|
| **Crowd Murmur** | Looping ambient track of muffled crowd noise, traffic, city sounds. Low-pass filtered to feel distant. |
| **Crowd Scatter** | Brief burst of gasps/footsteps on a miss or civilian hit. |
| **Wind** | Subtle wind loop while scope is active. Increases in volume at higher zoom. |

### 6.2 Player / Scope

| Sound | Detail |
|---|---|
| **Scope Raise** | Short mechanical click when scope is activated. |
| **Breath Hold Inhale** | A slow, deliberate inhale when breath hold key is pressed. |
| **Heartbeat** | Slow heartbeat loop while scope is active. Tempo increases as breath hold stamina depletes. |
| **Breath Release** | Exhale sound when breath hold is released or stamina runs out. |

### 6.3 Shot & Hit

| Sound | Detail |
|---|---|
| **Gunshot** | Loud, sharp crack. Brief ringing echo (tinnitus effect, 0.5 seconds). |
| **Bullet Whiz** | Optional: a whiz sound for near-miss shots (future feature). |
| **Correct Hit** | A satisfying "wet" impact sound + a brief musical sting (major chord, 2–3 notes). |
| **Civilian Hit** | A dull thud. No musical sting. Followed immediately by the crowd scatter sound. |

### 6.4 UI / Menus

| Sound | Detail |
|---|---|
| **Dossier Reveal** | Paper shuffle + photo slap sound when dossier appears. |
| **Cash Earned** | Coin/register sound on payout. |
| **Mission Failed** | Low, dissonant tone. |

### 6.5 Implementation (expo-av)

```typescript
// audioManager.ts
import { Audio } from 'expo-av';

const sounds: Record<string, Audio.Sound> = {};

async function preload(key: string, asset: any) {
  const { sound } = await Audio.Sound.createAsync(asset);
  sounds[key] = sound;
}

async function play(key: string, options?: { loop?: boolean; volume?: number }) {
  const sound = sounds[key];
  if (!sound) return;
  await sound.setVolumeAsync(options?.volume ?? 1.0);
  await sound.setIsLoopingAsync(options?.loop ?? false);
  await sound.replayAsync();
}
```

All audio assets are bundled as static `.mp3` / `.wav` files in `assets/audio/`.

---

## 7. Input & Platform Strategy

The game's core mechanic — panning a scope, holding breath, and firing — must feel equally precise and satisfying on mobile, PC, and tablet. The rule is: **the mechanic never changes, only the input method does.**

### 7.1 Design Constraints

- No mechanic may require a keyboard shortcut that has no touch equivalent.
- No mechanic may require pixel-precise mouse movement that is impossible with a finger.
- The HUD must scale cleanly to all screen sizes (React Native's flexbox + Dimensions API).
- Touch targets (buttons) must be a minimum of **48x48 logical pixels** to be finger-friendly.
- The scope pan speed must be tunable per platform (touch drag feels different from mouse move at the same delta).

### 7.2 Abstract Action Map

All input is routed through an `InputManager` module. No component ever reads raw gesture events directly — they all consume named actions via context.

| Abstract Action | Mobile / Tablet (Touch) | PC (Keyboard/Mouse) | PC (Controller) |
|---|---|---|---|
| `scopePan` | Single-finger drag on scope area | Mouse move (while scope active) | Right analog stick |
| `breathHold` | Hold on-screen breath button | Hold `Space` or `Shift` | Hold `L2` / `LT` |
| `fire` | Tap on-screen fire button | Left mouse click | `R2` / `RT` |
| `zoomToggle` | Pinch gesture or tap zoom button | Scroll wheel or `Z` | `R3` (right stick click) |
| `scopeToggle` | Tap scope-raise button | Right mouse click or `Tab` | `L1` / `LB` |
| `pause` | Tap pause button | `Escape` | `Start` / `Menu` |

### 7.3 Touch HUD Layout

On mobile and tablet, the screen is divided into two zones:

```
┌─────────────────────────────────────────────────────┐
│                                                     │
│              SCOPE VIEW (pan zone)                  │
│         (drag anywhere here to pan scope)           │
│                                                     │
│                                                     │
├──────────────────────┬──────────────────────────────┤
│  [ZOOM]  [DOSSIER]   │   [BREATH HOLD]   [FIRE]     │
│  (left side buttons) │   (right side buttons)       │
└──────────────────────┴──────────────────────────────┘
```

- The entire upper area is the pan zone — dragging anywhere in it moves the scope (PanResponder from react-native).
- Bottom-left: non-critical actions (zoom toggle, dossier view).
- Bottom-right: primary actions (breath hold, fire). These are on the right because most players are right-handed; this is configurable for left-handed players.
- Button layout is saved per-device via AsyncStorage.

### 7.4 Scope Pan Sensitivity

Pan sensitivity is calibrated separately per input method:

| Input Method | Default Sensitivity | Notes |
|---|---|---|
| Touch drag | 1.4 | Slightly faster to compensate for finger occlusion of screen |
| Tablet drag | 1.1 | Between mouse and phone |
| Mouse | 1.0 | Direct 1:1 delta mapping |
| Controller analog | 0.6 | Base sensitivity only — dynamic acceleration applied |

All sensitivity values are user-adjustable in the settings screen and persisted via AsyncStorage.

**Gamepad dynamic acceleration (controller only — Steam/PC):**

- **Stick deflection < 30%:** Very slow pan speed (×0.2 of base sensitivity).
- **Stick deflection 30–70%:** Linear ramp from slow to normal speed.
- **Stick deflection > 70%:** Fast pan speed (×2.5 of base sensitivity).

### 7.5 Screen Resolution & Scaling

The game world is rendered at a fixed internal resolution of **480x270** (16:9 base) on the Skia canvas. The canvas scales to fill the device screen while maintaining aspect ratio:

- On wider or taller screens, letterboxing is applied (no stretching or cropping of gameplay).
- On tablet (4:3 or 3:2 ratios), the gameplay area is letterboxed. The HUD (React Native views) anchors to screen edges via SafeAreaView, so buttons are never cut off.
- Pixel art assets remain crisp at all scales because Skia's image sampling is set to `nearest` (no bilinear filtering).

### 7.6 Platform-Specific Notes

| Platform | Notes |
|---|---|
| **iOS** | Expo native build via EAS. Touch HUD enabled. Haptic feedback on fire and hit events via expo-haptics. |
| **Android** | Expo native build via EAS. Touch HUD enabled. |
| **PC / Steam** | Electron wrapper around the Expo web export. Mouse + keyboard primary. Gamepad support via the Gamepad API. |
| **Tablet (iPad / Android)** | Same as mobile but with slightly larger touch targets and adjusted pan sensitivity. Detected via `Dimensions.get('window')`. |

### 7.7 Steam Distribution Strategy

The Expo web export produces a standard web application. For Steam distribution:

1. **Electron wrapper:** Package the web export inside Electron for a native desktop experience.
2. **Steamworks SDK:** Integrate via Electron's Node.js layer for achievements, leaderboards, and Steam Overlay.
3. **Build pipeline:** `expo export --platform web` → copy into Electron shell → `electron-builder` for Windows/macOS/Linux.
4. **Controller support:** The web Gamepad API is available inside Electron. Input is mapped through the same `InputManager` abstraction.

---

## 8. Art Pipeline — RetroDiffusion API

All game assets are generated via the RetroDiffusion API **offline, at build time**. No API calls occur during gameplay. Generated assets are bundled as static files in the `assets/` directory.

### 8.1 API Reference

- **Inference Endpoint:** `POST https://api.retrodiffusion.ai/v1/inferences`
- **Edit Endpoint:** `POST https://api.retrodiffusion.ai/v1/edit` (progressive editing, $0.06/edit)
- **Balance Check:** `GET https://api.retrodiffusion.ai/v1/inferences/credits`
- **Auth Header:** `X-RD-Token: YOUR_API_KEY`
- **Usage:** Standalone Node.js scripts in `tools/retrodiffusion/` batch-generate assets. Output is saved to `assets/game/`.
- **Full API reference:** See `tools/retrodiffusion/API_REFERENCE.md` for complete style catalog, pricing, and parameter documentation.
- **Bug Fix Note:** The `img2img` helper must **NOT** include `"model": model` in the payload. The API infers the model from `prompt_style`. Including it causes errors.
- **Cost check:** Use `check_cost: true` to estimate credit cost before generating.
- **Edit endpoint:** Use `/v1/edit` for progressive editing of existing sprites (e.g., adding accessories to crowd NPCs). Supports chaining: output of one edit becomes input for the next.

### 8.2 Crowd NPC Generation (The Decoys)

**Goal:** Generate a large, diverse pool of generic, neutral crowd characters.

| Parameter | Value |
|---|---|
| `prompt_style` | `animation__small_sprites` |
| `width` / `height` | `32` / `32` (locked by style) |
| `num_images` | `1` per call (animation styles only support 1) |
| `remove_bg` | `true` |
| `return_spritesheet` | `true` (outputs PNG spritesheet) |

**Prompt examples:**
- `"generic city pedestrian, neutral clothing, no distinguishing features"`
- `"office worker in gray suit, short hair"`
- `"casual street person, hoodie, jeans"`

**Output:** Transparent PNG spritesheets stored in `assets/game/npcs/`. Each sheet contains the full 4-direction walk + idle animation frames.

### 8.3 Target Generation (The `img2img` Pipeline)

**Goal:** Generate assassination targets that share the exact silhouette and pose of a base crowd NPC but have distinctive, colorful clothing/features.

**Why `img2img`:** Generating targets from scratch risks producing a character with a different art style, proportions, or pose than the crowd. The player would spot them by "looking different" rather than by solving the color puzzle.

**Pipeline:**
1. Select a base crowd NPC spritesheet as `input_image`.
2. Convert to base64 RGB (strip transparency before encoding).
3. Call the API with a distinctive prompt.
4. Keep `strength` between `0.5` and `0.7` to preserve silhouette.

| Parameter | Value |
|---|---|
| `prompt_style` | `animation__small_sprites` |
| `width` / `height` | `32` / `32` |
| `input_image` | Base64 RGB of base NPC |
| `strength` | `0.5` – `0.7` |
| `remove_bg` | `true` |
| `return_spritesheet` | `true` |

### 8.4 Decoy NPC Generation (Near-Matches)

**Goal:** Generate 1–5 NPCs per contract that share one visual trait with the target, creating false positives.

**Pipeline:** Same as Target Generation (8.3), but use a prompt that matches only *one* trait:
- If target has "neon pink jacket": generate a decoy with `"neon pink jacket, completely different pants and hair"`
- Keep `strength` at `0.4` – `0.5` (less adherence to base, more variation).

### 8.5 Environment / World Assets

| Asset Type | Style | Notes |
|---|---|---|
| **Ground Tiles (full tileset)** | `rd_tile__tileset` (16x16–32x32) | Wang-style tile combinations. Supports `input_image` for inspiration. |
| **Ground Tiles (advanced)** | `rd_tile__tileset_advanced` (16x16–32x32) | Two-texture tilesets: `prompt` for inside, `extra_prompt` for outside texture. |
| **Single Tiles** | `rd_tile__single_tile` (16x16–64x64) | Detailed single tile textures for custom surfaces. |
| **Tile Props (small)** | `rd_tile__tile_object` (16x16–96x96) | Small assets for placing on tile sections. |
| **Scene Props (large)** | `rd_tile__scene_object` (64x64–384x384) | Large assets for map placement (buildings, vehicles). |
| **City Buildings** | `rd_plus__isometric_asset` | `remove_bg: true` for layering. |
| **Street Props** | `rd_plus__topdown_asset` | `remove_bg: true`. 3/4 top-down perspective. |
| **UI Panels / Dossier Frame** | `rd_pro__ui_panel` or `rd_fast__ui` | |
| **Blood Splat Decals** | `rd_pro__default` | Prompt: `"top-down view blood splatter, pixel art, transparent background"` |
| **Upgrade Icons** | `rd_plus__skill_icon` (16x16–128x128) | Icons for skills, abilities, or spells. |
| **VFX Animations** | `animation__vfx` (24x24–96x96, square) | Fire, explosions, lightning for hit effects. |
| **Progressive Edits** | `/v1/edit` endpoint | Add accessories (umbrellas, hats, bags) to existing NPC sprites. $0.06/edit. |

### 8.6 Cost Estimation

| Asset | Style | Cost per Image |
|---|---|---|
| Crowd NPC animation | `animation__small_sprites` | $0.07 |
| Target (img2img) | `animation__small_sprites` | $0.07 |
| VFX animation | `animation__vfx` | $0.07 |
| Ground tileset | `rd_tile__tileset` / `_advanced` | $0.10 |
| Single tile | `rd_tile__single_tile` | ~$0.02 |
| Tile prop (small) | `rd_tile__tile_object` | ~$0.02 |
| Scene prop (large) | `rd_tile__scene_object` | ~$0.025 |
| City building | `rd_plus__isometric_asset` | ~$0.025 |
| Street prop | `rd_plus__topdown_asset` | ~$0.025 |
| Upgrade icon | `rd_plus__skill_icon` | ~$0.02 |
| UI panel | `rd_pro__ui_panel` | $0.22 |
| Progressive edit | `/v1/edit` | $0.06 |

**Use `check_cost: true` before any batch to verify exact costs against your balance.**

**Estimated batch for one full biome:**
- 10 crowd NPCs × $0.07 = $0.70
- 10 targets × $0.07 = $0.70
- 10 decoys × $0.07 = $0.70
- 2 tilesets × $0.10 = $0.20
- 10 tile/scene props × ~$0.025 = $0.25
- 5 VFX animations × $0.07 = $0.35
- 10 upgrade icons × $0.02 = $0.20
- **Total per biome: ~$3.10**
- Assets are reused across all contracts in that biome. 5 biomes total = ~$15.50 one-time for all game art.

### 8.7 Asset Generation Script

The `tools/retrodiffusion/` directory contains Node.js scripts for batch generation:

```
tools/retrodiffusion/
├── generateCrowd.ts         # Batch NPC generation
├── generateTarget.ts        # img2img target generation
├── generateDecoys.ts        # Near-match decoy generation
├── generateEnvironment.ts   # Tiles, props, biome assets
└── rdClient.ts              # Shared API client (no `model` key)
```

These scripts are run manually during development. Their output is committed to the repo as static assets. They are NOT part of the runtime application.

---

## 9. Asset Resolution Standard

All assets must conform to these standards for consistent visual coherence.

| Asset Category | Resolution | Format | Notes |
|---|---|---|---|
| **NPC Characters** (crowd, target, decoys) | 32x32 | PNG spritesheet (transparent) | Locked by `animation__small_sprites` style |
| **Ground Tiles** | 32x32 | PNG (seamless) | |
| **City Buildings** | 128x128 or 256x256 | PNG (transparent bg) | |
| **Street Props** (small) | 32x32 – 64x64 | PNG (transparent bg) | |
| **Street Props** (large, e.g., buses) | 128x128 | PNG (transparent bg) | |
| **UI Elements** | 256x256 | PNG | |
| **Blood Splat Decals** | 64x64 | PNG (transparent bg) | |
| **Upgrade Icons** | 32x32 | PNG (transparent bg) | |

**Pixel scale in-engine:** All assets are rendered at `3x` scale (96px per 32px tile) on the Skia canvas. The canvas itself scales to fill the screen while maintaining its 480x270 internal resolution.

---

## 10. Progression — Run Structure & Meta

### 10.1 The Roguelite Run

- A run is a **10-Day Campaign**. Each Day = one contract chosen from the Contract Board.
- After Day 10, the player chooses to Retire (lock in earnings) or Burn Identity (enter Endless Mode). See Section 2.
- If the run ends early (Heat 100% or target escape), the campaign is over immediately.
- **Run cash** is the volatile in-run currency. Earned from contracts, spent at the Black Market.
- **Blood Money** is the permanent currency, earned at run end as a % of total run cash.

| Scenario | Blood Money Conversion |
|---|---|
| Retire at Day 10 | 100% of total run cash |
| Retire from Endless Mode (manual) | 100% of total run cash |
| Run ended by Heat / escape | 50% of total run cash |

- Even a failed run always produces some permanent progress.
- **The Payout Formula:** `Contract Payout = Base Cash × Total Multiplier`
  - Base Cash is the flat value shown on the contract card.
  - Total Multiplier starts at 1.0x and is modified by Black Market upgrades (see Section 10.2).
  - Multipliers stack multiplicatively, not additively — a 2x and a 3x upgrade together = 6x, not 5x.

### 10.2 The Black Market (In-Run Upgrades)

Between contracts, the player visits the **Black Market** to spend **run cash** on upgrades. All upgrades last for the current run only and are lost when the run ends. The shop offers a random selection of upgrades each visit — not all 40 are available every time.

**The Economy Strategy:** Buy `+Base Cash` upgrades (Category B) in Days 1–4 to build a war chest. Pivot to `×Multiplier` upgrades (Category A) in Days 5–10 to compound that base into massive payouts.

---

#### Category A: Scaling Multipliers — The "Endless" Engines

*Grant compounding ×Multipliers. In Endless Mode, these are the only path to Trillion-Dollar payouts.*

| # | Upgrade | Cost | Effect |
|---|---|---|---|
| 1 | **The Metronome** | $400 | +0.2× multiplier for every consecutive shot landed without missing. Resets to 0 on a miss or civilian hit. |
| 2 | **The Pension Plan** | $350 | +0.1× multiplier for every second remaining on the clock when the target dies. |
| 3 | **The Vulture** | $500 | +0.15× multiplier for every decoy currently rendered on screen. Extremely powerful in Endless Mode. |
| 4 | **Deep Breaths** | $300 | +0.5× multiplier for every 5 seconds spent actively holding breath before firing. |
| 5 | **Snowball Effect** | $450 | +0.05× multiplier for every $10,000 currently in the bank. |
| 6 | **The Perfectionist** | $600 | +1.0× multiplier if the bullet hits the exact center pixel of the target's bounding box. |
| 7 | **Heat Seeker** | $350 | +0.2× multiplier for every 10% of Heat currently active. High risk, high reward. |
| 8 | **The Grinder** | $250 | +0.01× multiplier for every distinct generic NPC the crosshair sweeps over before firing. |
| 9 | **Escalation Protocol** | $700 | +0.15× multiplier permanently added to base stats after every successful contract. |
| 10 | **The Pacifist** | $200 | +0.5× multiplier every time a contract is deliberately skipped and the board is rerolled. |

---

#### Category B: Economy & Interest — The "War Chest" Builders

*Generate massive +Base Cash to feed into multipliers during the early Campaign.*

| # | Upgrade | Cost | Effect |
|---|---|---|---|
| 1 | **Offshore Account** | $300 | Earn 10% interest on banked cash at the end of every round. |
| 2 | **Compound Interest** | $500 | The interest rate of Offshore Account increases by 1% after every payout (requires Offshore Account). |
| 3 | **Insurance Fraud** | $150 | Shooting a civilian grants +$10,000 base cash, but adds +25% Heat. |
| 4 | **Crypto Wallet** | $200 | Base contract cash fluctuates randomly between −50% and +400% when the trigger is pulled. |
| 5 | **Loyalty Program** | $250 | Rerolling the contract board is completely free. |
| 6 | **Insider Trading** | $400 | Reveals the exact payout of all contracts, including hidden RNG bonuses, before selection. |
| 7 | **The Fence** | $300 | Allows selling other owned upgrades back to the shop for 300% of their original purchase price. |
| 8 | **Blood Money (Upgrade)** | $350 | Grants +$500 base cash for every decoy present in the level. |
| 9 | **Tax Evasion** | $400 | Base contract value is doubled, but all shop prices increase by 25%. |
| 10 | **Golden Parachute** | $500 | If the run fails, 10% of total banked cash carries over to the next run as starting capital. |

---

#### Category C: Scope & Aim — The "Precision" Tools

*Reduce sway, extend breath, and improve the physical act of lining up the shot.*

| # | Upgrade | Cost | Effect |
|---|---|---|---|
| 1 | **Steady Hands** | $200 | Reduce base sway by 30%. |
| 2 | **Iron Lungs** | $250 | Breath hold duration increased from 3s to 5s. |
| 3 | **Adrenaline Shot** | $300 | Breath hold recharge rate doubled. |
| 4 | **Marksman's Focus** | $350 | First shot of each contract has zero sway (one free perfect shot). |
| 5 | **Eagle Eye** | $400 | Unlock a 3rd zoom level (3x instead of max 2x). |
| 6 | **Tunnel Vision** | $150 | Scope vignette softens — peripheral visibility increases by 20%. |
| 7 | **Cold Bore** | $500 | Shots fired within the first 5 seconds of a contract deal 2x payout. |
| 8 | **Quickscope** | $200 | Scope raise animation is instant (no delay). |
| 9 | **The Shakes** | $100 | Sway increases by 50%, but every NPC the crosshair passes over is briefly highlighted with a subtle glow (identifying potential targets faster). |
| 10 | **Bullet Time** | $600 | When breath is held, NPC movement speed slows to 30% for the duration. |

---

#### Category D: Rule Breakers — The "Chaos" Options

*Bend or break the game's core rules. High variance. Some synergize with specific Category A/B upgrades.*

| # | Upgrade | Cost | Effect |
|---|---|---|---|
| 1 | **The Void** | $800 | Missed shots now create a 48px "void" zone that strips grayscale from the impact area. Can be used as an identification tool. |
| 2 | **Double Tap** | $400 | The player gets 2 bullets per contract instead of 1. |
| 3 | **The Witness** | $500 | Killing a civilian reveals the target's row/column position. |
| 4 | **Identity Theft** | $350 | If the target escapes, the player can choose to "steal" a contract from the next day's board for free. |
| 5 | **X-Ray Scope** | $600 | Umbrellas and occlusion props are rendered at 50% opacity during breath hold. |
| 6 | **The Mole** | $450 | One NPC in the crowd is highlighted (not the target, but within a 64px radius of the target). |
| 7 | **Flash Grenade** | $300 | Player can trigger a one-time flash that freezes all NPC movement for 2 seconds. |
| 8 | **Blood Trail** | $250 | If the target is hit but not killed (future: damage system), a trail of color pixels shows their path. |
| 9 | **Zero Tolerance** | $1,000 | The next successful contract pays 10x. If the contract fails, the save file is deleted. |
| 10 | **Retrograde** | $150 | Randomizes all contract tier parameters — a Contract A might have C-tier density, or a Contract C might have A-tier visibility. |

---

### 10.3 The Hideout (Meta-Progression, Permanent Unlocks)

Between runs, the player visits the **Hideout** to spend **Blood Money** (permanent currency) on permanent unlocks.

| Category | Unlock | Blood Money Cost | Effect |
|---|---|---|---|
| **Black Market Stock** | Unlock Tier 2 Upgrades | $2,000 | Adds 10 new upgrades to the Black Market's random pool |
| **Black Market Stock** | Unlock Tier 3 Upgrades | $5,000 | Adds 10 more upgrades |
| **Starting Gear** | Start with Steady Hands | $1,500 | Every run begins with Steady Hands equipped |
| **Starting Gear** | Start with $500 bonus | $1,000 | Every run starts with $500 extra run cash |
| **Starting Gear** | Start with +0.5x Multiplier | $3,000 | Every run starts at 1.5x multiplier |
| **Venues** | Unlock Subway Biome | $2,500 | Subway Station contracts appear on the board |
| **Venues** | Unlock Casino Biome | $4,000 | Casino Floor contracts appear on the board |
| **Venues** | Unlock Rooftop Biome | $5,000 | Rooftop Party contracts appear on the board |
| **Venues** | Unlock Street Market Biome | $3,500 | Street Market contracts appear on the board |
| **Cosmetic** | Scope Crosshair Style 2 | $500 | Alternative crosshair design |
| **Cosmetic** | Scope Crosshair Style 3 | $800 | Alternative crosshair design |
| **Cosmetic** | Blood Splat Color: Blue | $300 | Hit effect uses blue instead of red |
| **Cosmetic** | Blood Splat Color: Gold | $1,200 | Hit effect uses gold |
| **Target Variety** | Tier 2 Visual Complexity | $400 | Cyberpunk / fantasy target elements |
| **Target Variety** | Tier 3 Visual Complexity | $900 | Sci-fi armor, extreme visual complexity |

### 10.4 Performance Scoring

#### Roguelite Run (Campaign & Endless)

The payout formula is: **`Contract Payout = Base Cash × Total Multiplier`**

- **Base Cash** is the flat value shown on the contract card before accepting it.
- **Total Multiplier** starts at 1.0× and is modified by Black Market upgrades.
- Multipliers stack **multiplicatively**: a 2× and a 3× upgrade together = 6×, not 5×.

| Event | Effect on Payout |
|---|---|
| Target eliminated | Full `Base Cash × Multiplier` paid out |
| Clean shot (no misses) | Base Cash +$200 before multiplier |
| Speed bonus (under 60 seconds) | Base Cash +$100 before multiplier |
| Civilian killed | Base Cash −$200 per civilian; Heat +25% |
| Mission failed (target escaped) | $0 payout; Heat +50% |

#### Standard Mode

Standard Mode uses flat bonuses without a multiplier system.

| Action | Cash Reward / Penalty |
|---|---|
| Target eliminated | +$500 base |
| Clean shot (no misses) | +$200 bonus |
| Speed bonus (under 60 seconds) | +$100 bonus |
| Civilian killed | −$200 per civilian |
| Mission failed (target escaped) | $0 payout |

### 10.5 Failure & Persistence

| Scenario | Roguelite Run | Standard Mode |
|---|---|---|
| **Contract failed** | $0 payout; run continues if Heat < 100% | $0 payout; retry or skip |
| **Heat 100%** | Run ends; 50% Blood Money conversion | N/A |
| **Player retires** | Run ends; 100% Blood Money conversion | N/A |
| **Hardcore Mode** | 1 civilian kill = run ends immediately | N/A |
| **Upgrades on run end** | All Black Market upgrades lost | Upgrades persist across sessions |

---

## 11. Technical Architecture (Expo / React Native)

This section outlines the module structure for the Replit project. The app uses Expo (React Native) for the frontend, with a Skia canvas for the game rendering layer and standard React Native components for all UI.

### 11.1 Project Structure

```
scope-it-out/
├── app/                              # Expo Router file-based routing
│   ├── _layout.tsx                   # Root layout (providers, fonts)
│   ├── index.tsx                     # Main menu screen
│   ├── mode-select.tsx               # Roguelite vs Standard mode selection
│   ├── contract-board.tsx            # 3-contract selection (Roguelite)
│   ├── briefing.tsx                  # Target dossier display
│   ├── hunt.tsx                      # Main game screen (Skia canvas + HUD)
│   ├── aftermath.tsx                 # Post-shot results screen
│   ├── black-market.tsx              # In-run upgrade shop
│   ├── day10-choice.tsx              # Retire vs Burn Identity
│   ├── retirement.tsx                # Retirement cinematic
│   ├── hideout.tsx                   # Meta-progression shop
│   └── settings.tsx                  # Input sensitivity, handedness, etc.
├── components/
│   ├── game/
│   │   ├── GameCanvas.tsx            # Skia Canvas: world rendering, NPCs, props
│   │   ├── ScopeOverlay.tsx          # Vignette, crosshair, sway animation
│   │   ├── NpcRenderer.tsx           # Sprite animation + grayscale shader per NPC
│   │   ├── SplatEffect.tsx           # Color shatter particle + decal
│   │   ├── HazardOverlay.tsx         # Rain, nighttime, nightclub VFX
│   │   └── EnvironmentRenderer.tsx   # Tiles, buildings, props
│   ├── hud/
│   │   ├── GameHud.tsx               # Breath meter, heat bar, cash, timer
│   │   ├── DossierCard.tsx           # Target portrait + descriptors
│   │   ├── TouchControls.tsx         # On-screen buttons (mobile only)
│   │   └── MiniMap.tsx               # Optional: scope position indicator
│   ├── ui/
│   │   ├── ContractCard.tsx          # Contract board card (risk/reward)
│   │   ├── UpgradeCard.tsx           # Black Market / Hideout item card
│   │   ├── CashDisplay.tsx           # Animated money counter
│   │   ├── HeatMeter.tsx             # Heat level bar
│   │   └── RetirementScene.tsx       # Pixel art cinematic renderer
│   └── shared/
│       ├── PixelButton.tsx           # Styled button matching game aesthetic
│       └── PixelText.tsx             # Styled text with pixel font
├── contexts/
│   ├── GameContext.tsx               # Active game state (NPCs, scope, target)
│   ├── RunContext.tsx                # Run state: heat, cash, day, upgrades
│   ├── ProgressionContext.tsx        # Persistent state: Blood Money, unlocks
│   └── SettingsContext.tsx           # Sensitivity, handedness, audio volume
├── engine/
│   ├── gameLoop.ts                   # requestAnimationFrame loop + delta time
│   ├── npcManager.ts                 # Spawn, move, animate NPCs
│   ├── hitDetection.ts              # Point-in-rect collision at crosshair
│   ├── scopePhysics.ts              # Perlin sway, breath hold, zoom
│   ├── contractGenerator.ts         # Procedural contract config generation
│   ├── multiplierEngine.ts          # Total multiplier calculation
│   ├── endlessModeScaling.ts        # Day 11+ penalty/reward scaling
│   ├── retirementTiers.ts           # Cash → tier evaluation
│   └── inputManager.ts              # Abstract input → named actions
├── lib/
│   ├── query-client.ts              # React Query client (server sync)
│   ├── audioManager.ts              # expo-av sound management
│   ├── storage.ts                   # AsyncStorage helpers (save/load)
│   └── perlin.ts                    # Perlin noise for scope sway
├── assets/
│   ├── game/
│   │   ├── npcs/                    # Pre-generated spritesheet PNGs
│   │   ├── targets/                 # Pre-generated target sprites
│   │   ├── decoys/                  # Pre-generated decoy sprites
│   │   ├── environment/             # Tiles, buildings, props (per biome)
│   │   │   ├── city-block/
│   │   │   ├── subway/
│   │   │   ├── casino/
│   │   │   ├── rooftop/
│   │   │   └── street-market/
│   │   ├── ui/                      # Dossier frames, HUD elements
│   │   ├── vfx/                     # Splat decals, particles
│   │   └── audio/                   # SFX, ambient tracks
│   └── images/                      # App icon, splash screen
├── tools/
│   └── retrodiffusion/              # Offline asset generation scripts
│       ├── generateCrowd.ts
│       ├── generateTarget.ts
│       ├── generateDecoys.ts
│       ├── generateEnvironment.ts
│       └── rdClient.ts
├── server/
│   ├── index.ts                     # Express server entry
│   ├── routes.ts                    # API routes
│   ├── storage.ts                   # Database / persistence layer
│   └── templates/
│       └── landing-page.html        # App store landing page
├── shared/
│   └── schema.ts                    # Shared types (Drizzle schema)
├── constants/
│   └── colors.ts                    # Game color palette
└── GDD.md                          # This document
```

### 11.2 Key Technical Systems

| System | Implementation | Notes |
|---|---|---|
| **Game canvas** | `@shopify/react-native-skia` Canvas | Hardware-accelerated 2D rendering for all game world elements. The canvas renders at 480x270 internal resolution. |
| **Grayscale shader** | Skia `RuntimeEffect` GLSL shader | Per-sprite `isGrayscale` uniform. UI is standard React Native views above the canvas — always full color. See Section 3.3. |
| **Hit detection** | Point-in-rect collision in `hitDetection.ts` | Checks crosshair world position against NPC bounding boxes on fire. Front-to-back z-ordering. See Section 3.2. |
| **NPC animation** | Spritesheet frame stepping on Skia canvas | Frame index advanced by game loop delta time. Sprites drawn with `drawImageRect` for sub-image extraction. |
| **NPC movement** | Linear interpolation between waypoints | Calculated in JS. Positions updated each frame in `npcManager.ts`. |
| **Scope sway** | Perlin noise generator in `scopePhysics.ts` | Drives crosshair offset. Breath hold reduces amplitude by 70%. |
| **Particle effects** | react-native-reanimated shared values | Color shatter burst, crowd scatter. Animated opacity/position/scale. |
| **Audio** | `expo-av` | Preloaded sound pool. Ambient loops + one-shot SFX. See Section 6.5. |
| **Haptics** | `expo-haptics` | Fire, hit, civilian hit, and menu interactions on iOS/Android. |
| **Save/load** | `AsyncStorage` | Stores Blood Money, permanent unlocks, settings, Standard Mode progress. JSON serialized. |
| **Server sync** | Express API + React Query | Optional: leaderboards, cloud saves. Local-first with server as backup. |
| **Input abstraction** | `inputManager.ts` + React context | All game code reads named actions. PanResponder (touch), mouse events (web), Gamepad API (controller). |
| **Screen scaling** | Skia canvas `transform` matrix | Scales 480x270 to device dimensions with letterboxing. `useSafeAreaInsets()` for HUD positioning. |
| **Game loop** | `requestAnimationFrame` in `gameLoop.ts` | Fixed timestep (60fps target). Delta time passed to all update functions. Uses `useSharedValue` from reanimated for high-priority animations. |

### 11.3 Rendering Architecture

The game screen (`hunt.tsx`) layers three rendering systems:

```
┌─────────────────────────────────────────┐
│  Layer 3: React Native Views (HUD)      │  ← Standard RN components
│  - GameHud, DossierCard, TouchControls  │  ← Full color always
│  - SafeAreaView for edge positioning    │  ← Responds to device insets
├─────────────────────────────────────────┤
│  Layer 2: Scope Overlay (Skia/RN)       │  ← Vignette mask, crosshair
│  - Dark overlay with circular cutout    │  ← Animated position (pan)
│  - Crosshair with sway animation       │
├─────────────────────────────────────────┤
│  Layer 1: Game World (Skia Canvas)      │  ← All sprites + environment
│  - Tiles, buildings, props              │  ← Grayscale shader applied
│  - NPCs (crowd + target + decoys)       │  ← Per-sprite shader toggle
│  - Splat decals (persistent)            │  ← Color, no shader
└─────────────────────────────────────────┘
```

- **Layer 1** is a Skia `<Canvas>` rendering the entire game world at 480x270, scaled up.
- **Layer 2** is the scope vignette — either a Skia overlay or an absolutely-positioned RN View with a radial gradient mask.
- **Layer 3** is pure React Native — buttons, text, meters, dossier card. These are never affected by the grayscale shader.

### 11.4 Performance Targets

| Metric | Target | Strategy |
|---|---|---|
| **Frame rate** | 60fps on iPhone 12+ / mid-range Android | Skia hardware rendering. Batch NPC draws. Sprite pool recycling. |
| **NPC count** | 200 simultaneous sprites | Object pooling. Off-screen culling. Only animate visible NPCs. |
| **Memory** | < 200MB total | Spritesheet atlas packing. Lazy-load biome assets. |
| **Load time** | < 3s per contract | Pre-cache next biome assets during Black Market screen. |
| **Input latency** | < 16ms (1 frame) | PanResponder on UI thread. Fire action immediate. |

### 11.5 State Architecture

```
AsyncStorage (persistent)
├── bloodMoney: number
├── hideoutUnlocks: string[]
├── standardModeProgress: { level, cash, upgrades }
├── settings: { sensitivity, handedness, volume }
└── stats: { totalKills, bestRun, ... }

RunContext (in-memory, per-run)
├── dayNumber: number
├── heat: number (0-100)
├── runCash: number
├── totalMultiplier: number
├── activeUpgrades: Upgrade[]
├── isEndless: boolean
└── consecutiveHits: number

GameContext (in-memory, per-contract)
├── npcs: NPC[]
├── target: NPC
├── scopePosition: { x, y }
├── scopeZoom: 1 | 2
├── breathHoldActive: boolean
├── breathStamina: number
├── timeRemaining: number | null
├── contractConfig: ContractConfig
└── splats: Splat[]
```

### 11.6 Package Dependencies

**Core (already installed):**
- `expo`, `expo-router`, `react-native`, `react-native-reanimated`
- `@tanstack/react-query`, `@react-native-async-storage/async-storage`
- `react-native-gesture-handler`, `react-native-safe-area-context`
- `@expo/vector-icons`, `expo-haptics`

**Required additions:**
- `@shopify/react-native-skia` — 2D canvas rendering, shaders, sprite drawing
- `expo-av` — Audio playback (SFX, ambient loops)
- Custom `perlin.ts` — Perlin noise for scope sway (no external dep)

**PC/Steam build:**
- `electron` + `electron-builder` — Desktop wrapper (separate build pipeline, not in Expo)
- Steamworks SDK Node.js bindings — Achievements, leaderboards (Electron only)

---

## 12. Open Questions / TBD

| # | Question | Options | Priority |
|---|---|---|---|
| 1 | **Perspective:** Top-down or side-scrolling? | Top-down (crowd density easier to manage) vs. side-scroll (more cinematic) | HIGH |
| 2 | **Dossier format:** Static portrait or animated? | Static 32x32 PNG vs. animated spritesheet | MEDIUM |
| 3 | **Multiplayer:** Co-op spotter + shooter? | Out of scope for v1.0 | LOW |
| 4 | **Left-handed touch layout:** Mirror the HUD? | Auto-detect dominant hand vs. manual setting in options | LOW |
| 5 | **Haptic feedback intensity:** How strong on mobile hit events? | Subtle (short pulse) vs. strong (long rumble) | LOW |
| 6 | **Contract Board reveal:** Show all 3 simultaneously or sequential? | Simultaneous (simpler) vs. sequential reveal (more tension) | MEDIUM |
| 7 | **Blood Money conversion rate:** Fixed % or variable based on run depth? | Fixed 50%/100% vs. depth multiplier | MEDIUM |
| 8 | **Day 10 Choice UI:** Timer or untimed? | Instant choice vs. 30-second timer | MEDIUM |
| 9 | **Endless Mode entry cost:** Should Burning Identity have a cost? | Free entry vs. lose upgrades | MEDIUM |
| 10 | **Zero Tolerance upgrade:** Full save wipe or partial? | Full wipe (terrifying) vs. current run Blood Money only | HIGH |
| 11 | **Skia vs. WebGL:** Should the canvas use Skia or a WebGL renderer (PixiJS via WebView)? | Skia (native perf, shader support) vs. PixiJS (more game-engine features, web-native for Steam) | HIGH |
| 12 | **Cloud saves:** Should persistent data sync to the Express backend? | Local only (simpler) vs. server sync (cross-device) | MEDIUM |

---

## 13. Environmental Hazards

Environmental hazards are first-class mechanics that modify the **identification challenge**, not just the shooting challenge. They are tied to Contract Board tiers (see Section 5) and use pre-generated RetroDiffusion assets.

All hazards are implemented as modular overlays on the Skia canvas — the base contract scene is unchanged; hazards are layered on top.

| Hazard | Contract Tier | Mechanical Effect | Implementation | API Asset Needed |
|---|---|---|---|---|
| **Nighttime** | B / C | Map rendered darker (additional darken pass on the grayscale shader). A narrow flashlight cone follows the scope. | Skia `drawRect` with dark fill + `drawPath` cone with `BlendMode.DstOut` | Dark tileset variant |
| **Rain + Umbrellas** | B / C | 50% of NPCs spawn with an umbrella sprite above their head. From top-down, umbrellas occlude clothing and hair. | Umbrella sprite drawn above NPC in z-order | Umbrella prop 32x32 |
| **Packed Venue (Nightclub)** | C | Maximum crowd density. Periodic white flash VFX pulses (does not break grayscale). Creates visual noise. | Animated opacity overlay on Skia canvas | Club floor tileset |
| **Time Limit** | C | 60-second countdown in HUD. At 0, target enters FLEE state. | React Native `useEffect` timer → RunContext | HUD timer element |
| **C+ Compound** | C+ | Two hazards active simultaneously. | Both hazard flags set in ContractConfig | Combined assets |

### 13.1 Hazard Audio

| Hazard | Audio Addition |
|---|---|
| Nighttime | Crickets, distant traffic, quieter crowd murmur |
| Rain + Umbrellas | Rain loop, umbrella open/close sounds on NPC spawn |
| Nightclub | Muffled bass music loop, crowd cheering |
| Time Limit | Ticking sound in final 10 seconds; urgent heartbeat tempo increase |

### 13.2 Hazard Flags in Contract Config

```typescript
// types.ts
interface ContractConfig {
  payoutBase: number;
  crowdDensity: number;
  timeLimit: number;        // 0 = no limit
  hazardNighttime: boolean;
  hazardRain: boolean;
  hazardNightclub: boolean;
  contractTier: 'A' | 'B' | 'C' | 'C+';
  venueType: 'city-block' | 'subway' | 'casino' | 'rooftop' | 'street-market';
  dayNumber: number;
  isEndless: boolean;
  targetId: string;         // References pre-generated target asset
  decoyIds: string[];       // References pre-generated decoy assets
}
```

The `contractGenerator.ts` creates 3 `ContractConfig` objects per board display, randomizing hazard flags within the rules of each tier.

---

## 14. Retirement Tiers & Endings

The Retirement Tier is determined by the player's **total run cash** at the moment they choose to Retire.

### 14.1 Retirement Tier Table

| Tier | Name | Cash Threshold | Mode Required |
|---|---|---|---|
| 1 | The Burnout | $0 – $10,000 | Campaign (Day 10) |
| 2 | The Grimy Motel | $10,001 – $1,000,000 | Campaign (Day 10) |
| 3 | The Quiet Suburbs | $1,000,001 – $50,000,000 | Campaign (Day 10) |
| 4 | The High-Roller | $50,000,001 – $5,000,000,000 | Campaign (Day 10) |
| 5 | The Kingpin | $5,000,000,001 – $500,000,000,000 | Endless Mode only |
| 6 | The Trillionaire Ghost | $500,000,000,001+ | Endless Mode only |

### 14.2 Cinematic Descriptions

Each tier triggers a unique pixel-art scene rendered in the game's style. All scenes are grayscale except for deliberate color accents.

**Tier 1 — The Burnout ($0–$10,000)**
A sodden cardboard box in a grayscale alleyway. A single stray dog is stealing your shoe. The rain falls. No color anywhere.

**Tier 2 — The Grimy Motel ($10,001–$1,000,000)**
A dingy, flickering neon-lit motel room. Cold baked beans from a can, staring out the window with paranoid, bloodshot eyes. The neon sign outside flickers in a single color — the only color in the scene.

**Tier 3 — The Quiet Suburbs ($1,000,001–$50,000,000)**
A quiet, middle-class driveway. Brand-new electric SUV. A meticulously cultivated Japanese Black Pine bonsai on the porch — rendered in full green, the only living color in the scene.

**Tier 4 — The High-Roller ($50,000,001–$5,000,000,000)**
A hyper-exclusive private omakase counter in a neon-lit city. Gold-leaf sushi. A custom sniper rifle in a glass display case — rendered in full color, gleaming.

**Tier 5 — The Kingpin ($5,000,000,001–$500,000,000,000)**
A sprawling private vineyard estate. Deep red wine glass, looking out over rows of grapes. Grayscale security guards patrol. The wine glass is the only color.

**Tier 6 — The Trillionaire Ghost ($500,000,000,001+)**
Total, untouchable isolation. A massive hyper-modern luxury compound hidden in foggy mountains. The entire world thinks you are dead. The scene slowly fades from grayscale into full color — the only moment in the entire game where the world itself is allowed to be colorful.

### 14.3 Implementation Notes

```typescript
// retirementTiers.ts
const TIER_THRESHOLDS = [
  { min: 0,              id: 'tier1', name: 'The Burnout' },
  { min: 10_001,         id: 'tier2', name: 'The Grimy Motel' },
  { min: 1_000_001,      id: 'tier3', name: 'The Quiet Suburbs' },
  { min: 50_000_001,     id: 'tier4', name: 'The High-Roller' },
  { min: 5_000_000_001,  id: 'tier5', name: 'The Kingpin' },
  { min: 500_000_000_001, id: 'tier6', name: 'The Trillionaire Ghost' },
] as const;

function getRetirementTier(totalCash: number) {
  let tier = TIER_THRESHOLDS[0];
  for (const t of TIER_THRESHOLDS) {
    if (totalCash >= t.min) tier = t;
  }
  return tier;
}
```

- Each retirement scene is a dedicated component with pre-generated pixel art backgrounds.
- Tier 6 has a unique animated shader transition: the `isGrayscale` uniform animates from 1.0 to 0.0 across all sprites over 8 seconds using react-native-reanimated's `withTiming`.

---

## 15. Target Roster & Crowd Population Design

### 15.1 Crowd NPC Philosophy — The Hidden Folks Model

The generic crowd is **intentionally boring**. It is visual noise, not a puzzle. The crowd exists to obscure, not to challenge on its own terms.

**Rules for crowd NPC generation:**
- Each biome uses exactly **2–3 visual archetypes**. All crowd NPCs are drawn from these archetypes only.
- Each archetype has minor surface variation (hat/no hat, bag/no bag) but the **same silhouette**.
- Crowd NPCs are generated **once per biome** at build time and reused across all contracts.

**Biome archetype table:**

| Biome | Archetype 1 | Archetype 2 | Archetype 3 |
|---|---|---|---|
| City Block | Business suit | Hoodie + jeans | Casual dress/skirt |
| Subway Station | Commuter coat | Backpack student | — (2 archetypes) |
| Casino Floor | Cocktail dress | Tuxedo | Dealer uniform |
| Rooftop Party | Streetwear hoodie | Party dress | — (2 archetypes) |
| Street Market | Vendor apron | Shopper casual | Tourist |

### 15.2 The 50-Target Roster

Targets are **pre-authored and hand-curated**. The runtime draws randomly from this pool, filtered by contract tier.

**Generation pipeline (offline, build-time only):**
1. Each target's `Visual Prompt` is passed to the `img2img` pipeline using a matching-archetype base NPC as `input_image`.
2. Output is manually reviewed: silhouette preserved, signature trait visible at 32x32, decoy trap trait present but not dominant.
3. Approved assets stored as: `target-01-flamingo.png`, `target-02-consul.png`, etc.
4. No live API calls during gameplay.

**Total generation cost:** 50 targets × $0.07 = **$3.50 one-time**.

*(Full 50-target roster with codenames, visual prompts, signature traits, and decoy traps is maintained in a separate data file: `assets/game/targets/roster.json`)*

---

## 16. Business Model & Monetization

### 16.1 Revenue Model

| Platform | Model | Price Point |
|---|---|---|
| **Steam (PC)** | Premium purchase | $9.99 – $14.99 |
| **iOS** | Premium purchase | $4.99 – $6.99 |
| **Android** | Premium purchase | $4.99 – $6.99 |

No ads. No loot boxes. No pay-to-win. All content is included in the base purchase.

### 16.2 Optional DLC (Post-Launch)

| DLC | Content | Price |
|---|---|---|
| **Biome Pack: Neon District** | 2 new biomes, 10 new targets, 5 new upgrades | $2.99 |
| **Biome Pack: Winter City** | 2 new biomes, 10 new targets, snow hazard | $2.99 |
| **Cosmetic Pack** | 5 crosshair styles, 3 splat colors, alternative scope skins | $1.99 |

### 16.3 Leaderboards

- Global leaderboard for Roguelite Run (highest total cash at retirement).
- Separate leaderboard for Endless Mode (highest day reached).
- Hardcore Mode has its own leaderboard.
- Leaderboards are served by the Express backend and synced via React Query.

---

## 17. Black Market Shop Tooltips

Every upgrade in the Black Market has a tooltip that explains its mechanical effect in plain language. Tooltips use a consistent format:

```
┌──────────────────────────────────────────┐
│  [UPGRADE NAME]                    $COST │
│  ────────────────────────────────────── │
│  [FLAVOR TEXT - italic, gray]            │
│                                          │
│  EFFECT:                                 │
│  [Mechanical description - white]        │
│                                          │
│  SYNERGY:                                │
│  [Which other upgrades combo - green]    │
│                                          │
│  WARNING:                                │
│  [Downsides or risks - red]              │
│                                          │
│         [BUY]    [CANCEL]                │
└──────────────────────────────────────────┘
```

Example:

```
┌──────────────────────────────────────────┐
│  THE VULTURE                       $500  │
│  ────────────────────────────────────── │
│  "One man's crowd is another man's       │
│   fortune."                              │
│                                          │
│  EFFECT:                                 │
│  +0.15× multiplier for every decoy      │
│  currently on screen.                    │
│                                          │
│  SYNERGY:                                │
│  Pairs with Contract C (more decoys      │
│  = higher multiplier). Devastating       │
│  in Endless Mode (300%+ decoy count).    │
│                                          │
│  WARNING:                                │
│  Useless on Contract A (no decoys).      │
│                                          │
│         [BUY]    [CANCEL]                │
└──────────────────────────────────────────┘
```

---

## Appendix A: Replit-Specific Development Notes

### A.1 Development Workflow

1. **Frontend (Expo):** Runs on port 8081 via `npm run expo:dev`. Hot module reloading is enabled — code changes reflect immediately.
2. **Backend (Express):** Runs on port 5000 via `npm run server:dev`. Serves API routes and the app store landing page.
3. **Asset generation:** Run RetroDiffusion scripts manually via `npx tsx tools/retrodiffusion/generateCrowd.ts`. Output goes to `assets/game/`.

### A.2 Build & Distribution

| Target | Build Command | Output |
|---|---|---|
| **iOS** | `eas build --platform ios` | `.ipa` for App Store / TestFlight |
| **Android** | `eas build --platform android` | `.apk` / `.aab` for Google Play |
| **Web** | `expo export --platform web` | Static web build |
| **Steam (PC)** | Web export → Electron wrapper → `electron-builder` | `.exe` / `.dmg` / `.AppImage` |

### A.3 Replit Deployments

The Express backend deploys via Replit's built-in deployment system. It serves:
- The API (`/api/*` routes) for leaderboards and cloud saves.
- The landing page (`/`) with app store links and QR code for Expo Go testing.
- Static assets for the web export (future).

### A.4 Environment Variables

| Variable | Purpose |
|---|---|
| `RETRODIFFUSION_API_KEY` | RetroDiffusion API key (asset generation scripts only, not runtime) |
| `SESSION_SECRET` | Express session secret |
| `DATABASE_URL` | PostgreSQL connection (leaderboards, cloud saves) |

### A.5 Why Not Godot on Replit?

The original GDD targeted Godot 4. This adaptation uses Expo/React Native because:

1. **Replit-native:** Expo is a first-class citizen on Replit with built-in workflows, deployment, and Expo Go testing.
2. **Single codebase:** One TypeScript codebase targets iOS, Android, and Web (→ Steam via Electron). Godot requires separate export configurations.
3. **React Native Skia:** Provides hardware-accelerated 2D rendering with GLSL shader support — sufficient for a 2D pixel art game at 480x270.
4. **Shared backend:** The Express server handles leaderboards, cloud saves, and the landing page without a separate backend project.
5. **Hot reload:** Faster iteration during development than Godot's build cycle.

**Trade-offs acknowledged:**
- React Native is not a game engine. There is no built-in physics, pathfinding, or scene graph. These must be implemented manually in `engine/`.
- Performance ceiling is lower than Godot for high-NPC-count scenes. Mitigation: object pooling, off-screen culling, sprite batching via Skia.
- No built-in Steamworks SDK integration. Requires Electron + Node.js bindings.
