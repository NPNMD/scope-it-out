# Scope It Out — Replit Project

## Overview
"Scope It Out" is a tactical puzzle/hidden object sniper game with roguelite progression, inspired by Balatro. Players act as a colorblind assassin, identifying targets in a grayscale world by matching pixel shapes and silhouettes. The game targets iOS, Android, and PC (Steam via Electron) and features an 8-level progression to an endless mode, with a core loop of bounties, score thresholds, and a shop between levels for permanent items, consumables, and upgrades. The vision is to deliver a unique blend of puzzle-solving, precision action, and strategic roguelite mechanics.

## User Preferences
No specific user preferences were provided in the original document. The agent should infer best practices based on the project's technical specifications and development status.

## System Architecture
The game is built with Expo (React Native) for cross-platform compatibility, leveraging Expo Router for file-based routing. Game rendering is handled by `@shopify/react-native-skia` for 2D canvas operations, including `ColorMatrix` filters for grayscale effects. The backend uses Express.js (TypeScript) to serve APIs and CanvasKit WASM. Local game state persistence is managed via AsyncStorage.

The core game loop is inspired by Balatro, featuring 8 levels leading to an endless mode, with score thresholds, multiple bounties per level, and limited bullets. A shop between levels allows purchasing permanent items (jokers), consumables, weapon mods, intel cards, contracts, and dossiers, all designed to modify multipliers, add resources, or improve scope mechanics.

Key architectural patterns and design decisions include:
- **Game World Rendering:** A Skia Canvas renders the game world at a 480xDynamic internal resolution, scaling to fit various device aspect ratios.
- **UI/UX:** The UI elements (HUD, menus, shops) are standard React Native components rendered above the canvas, always in full color. The game uses a pixel art font, PressStart2P_400Regular, for all UI text.
- **Visuals:** The game uses 8 themed locations with parameterized city generation. City backgrounds are premade pixel art images with a grayscale ColorMatrix filter applied via Skia. NPCs are rendered with spritesheet animations and a grayscale toggle, which is removed upon target hit for visual distinction.
- **Input System:** An abstract input system (`InputContext`) handles touch (PanResponder), web keyboard/mouse, and WASD panning.
- **Game State Management:** A comprehensive `GameStateContext` manages the game's state machine, including level/bounty phases, item management, card systems, and scoring.
- **Balatro-inspired Systems:**
    - **Scoring:** Base Cash × (1 + additiveMults) × xMultProduct with Balatro-style score animations, managed by `scoreCalculator.ts`. Headshots give 1.5x base cash bonus.
    - **Card System:** Five types of cards: Weapon Mods (30), Intel Cards (15), Contract Modifiers (15), Dossiers (15), and Gunsmith Cards (10, Tarot-like consumables). 85 total cards.
    - **Item System:** 23 unique items across 5 categories (Multiplier, Resource, Scope, Score, Consumable) modify game mechanics and are managed via `itemSystem.ts`.
    - **Weapon System:** 10 weapons across 4 classes with distinct stats, affecting scope physics and scoring.
    - **Weapon Parts System:** 5 upgradeable parts per weapon (Scope, Stock, Barrel, Grip, Magazine), levels 1-5. Gunsmith cards upgrade parts. Managed by `engine/weaponParts.ts`.
    - **Hit Zones:** NPCs have head (top 25%) and body (bottom 75%) hit zones. Headshots give higher score multiplier.
    - **Sway System:** Vertical sway (breathing, sine wave) and horizontal sway (drift, Perlin noise) with separate multipliers. Stock upgrades reduce vertical, grip upgrades reduce horizontal.
- **Asset Pipeline:** All game assets are pre-generated (e.g., NPC sprites via RetroDiffusion API) and bundled as static PNGs.
- **Performance:** A 60fps requestAnimationFrame loop drives the game. `WithSkiaWeb` and `React.lazy()` are used for web builds to defer Skia imports until CanvasKit is loaded.

## External Dependencies
- **Frontend Framework:** Expo (React Native)
- **Game Rendering:** `@shopify/react-native-skia`
- **Routing:** Expo Router
- **Backend (API & WASM Serving):** Express.js (TypeScript)
- **Local Storage:** AsyncStorage (for game state persistence)
- **Audio (Planned):** `expo-av`
- **Font:** `@expo-google-fonts/press-start-2p`
- **Asset Generation (Offline):** RetroDiffusion API (for generating pixel art assets like NPC sprites and item icons)
- **Physics/Math:** `lib/perlin.ts` (for Perlin noise in crosshair sway)