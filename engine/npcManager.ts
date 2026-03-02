import { Direction, SpriteSheet } from './spriteSheet';
import { LevelLayout, PropPlacement } from './levelLayout';

export type NPCState = 'walking' | 'fleeing' | 'scattered' | 'dead';

export interface Vec2 {
  x: number;
  y: number;
}

export interface NPC {
  id: string;
  x: number;
  y: number;
  spriteSheetIndex: number;
  direction: Direction;
  animTime: number;
  speed: number;
  baseSpeed: number;
  isTarget: boolean;
  isDecoy: boolean;
  isGrayscale: boolean;
  isAlive: boolean;
  state: NPCState;
  scatterTimer: number;
  fleeTarget: Vec2 | null;
  zIndex: number;
  waypoints: Vec2[];
  currentWaypointIndex: number;
  boundingBox: { x: number; y: number; width: number; height: number };
  deathTimer: number;
  opacity: number;
}

export const DEATH_FADE_DURATION = 0.8;

const NPC_BASE_SPEED = 30;
const NPC_SPEED_VARIANCE = 15;

let nextId = 0;

export function createNPC(
  x: number,
  y: number,
  spriteSheetIndex: number,
  worldWidth: number,
  worldHeight: number,
  isTarget: boolean = false,
  isDecoy: boolean = false
): NPC {
  const waypoints = generateWaypoints(x, y, worldWidth, worldHeight, 4 + Math.floor(Math.random() * 4));
  const speed = NPC_BASE_SPEED + (Math.random() - 0.5) * NPC_SPEED_VARIANCE * 2;

  return {
    id: `npc-${nextId++}`,
    x,
    y,
    spriteSheetIndex,
    direction: Direction.Down,
    animTime: Math.random() * 10,
    speed,
    baseSpeed: speed,
    isTarget,
    isDecoy,
    isGrayscale: true,
    isAlive: true,
    state: 'walking' as NPCState,
    scatterTimer: 0,
    fleeTarget: null,
    zIndex: y,
    waypoints,
    currentWaypointIndex: 0,
    boundingBox: { x: x - 48, y: y - 96, width: 96, height: 96 },
    deathTimer: 0,
    opacity: 1,
  };
}

function generateWaypoints(
  startX: number,
  startY: number,
  worldWidth: number,
  worldHeight: number,
  count: number
): Vec2[] {
  const margin = 64;
  const points: Vec2[] = [{ x: startX, y: startY }];

  for (let i = 0; i < count; i++) {
    points.push({
      x: margin + Math.random() * (worldWidth - margin * 2),
      y: margin + Math.random() * (worldHeight - margin * 2),
    });
  }

  points.push({ x: startX, y: startY });
  return points;
}

const FLEE_SPEED_MULTIPLIER = 1.5;
const SCATTER_SPEED_MULTIPLIER = 2.0;
const SCATTER_DURATION = 2.0;
const SCATTER_RADIUS = 200;

function moveToward(npc: NPC, targetPos: Vec2, speed: number, dt: number, updateDirection: boolean = false): boolean {
  const dx = targetPos.x - npc.x;
  const dy = targetPos.y - npc.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 4) return true;

  const moveX = (dx / dist) * speed * dt;
  const moveY = (dy / dist) * speed * dt;
  npc.x += moveX;
  npc.y += moveY;

  if (updateDirection) {
    if (Math.abs(dx) > Math.abs(dy)) {
      npc.direction = dx > 0 ? Direction.Right : Direction.Left;
    } else {
      npc.direction = dy > 0 ? Direction.Down : Direction.Up;
    }
  }

  return false;
}

function nearestEdgePoint(x: number, y: number, worldWidth: number, worldHeight: number): Vec2 {
  const distLeft = x;
  const distRight = worldWidth - x;
  const distTop = y;
  const distBottom = worldHeight - y;
  const minDist = Math.min(distLeft, distRight, distTop, distBottom);

  if (minDist === distLeft) return { x: -64, y };
  if (minDist === distRight) return { x: worldWidth + 64, y };
  if (minDist === distTop) return { x, y: -64 };
  return { x, y: worldHeight + 64 };
}

export function updateNPC(npc: NPC, dt: number): void {
  if (npc.state === 'dead') {
    if (npc.opacity > 0) {
      npc.deathTimer += dt;
      npc.opacity = Math.max(0, 1 - npc.deathTimer / DEATH_FADE_DURATION);
    }
    return;
  }
  if (!npc.isAlive) return;

  if (npc.state === 'fleeing') {
    if (npc.fleeTarget) {
      const arrived = moveToward(npc, npc.fleeTarget, npc.baseSpeed * FLEE_SPEED_MULTIPLIER, dt, true);
      if (arrived) {
        npc.isAlive = false;
        npc.state = 'dead';
      }
    }
    npc.animTime += dt;
    npc.zIndex = npc.y;
    npc.boundingBox.x = npc.x - 48;
    npc.boundingBox.y = npc.y - 96;
    return;
  }

  if (npc.state === 'scattered') {
    npc.scatterTimer -= dt;
    if (npc.scatterTimer <= 0) {
      npc.state = 'walking';
      npc.speed = npc.baseSpeed;
      npc.fleeTarget = null;
      npc.direction = Direction.Down;
    } else if (npc.fleeTarget) {
      moveToward(npc, npc.fleeTarget, npc.baseSpeed * SCATTER_SPEED_MULTIPLIER, dt, true);
    }
    npc.animTime += dt;
    npc.zIndex = npc.y;
    npc.boundingBox.x = npc.x - 48;
    npc.boundingBox.y = npc.y - 96;
    return;
  }

  const target = npc.waypoints[npc.currentWaypointIndex];
  if (!target) return;

  const arrived = moveToward(npc, target, npc.speed, dt);
  if (arrived) {
    npc.currentWaypointIndex = (npc.currentWaypointIndex + 1) % npc.waypoints.length;
  }

  npc.animTime += dt;
  npc.zIndex = npc.y;
  npc.boundingBox.x = npc.x - 48;
  npc.boundingBox.y = npc.y - 96;
}

export function triggerFlee(npc: NPC, worldBounds: { width: number; height: number }): void {
  if (!npc.isAlive || npc.state === 'dead') return;
  npc.state = 'fleeing';
  npc.fleeTarget = nearestEdgePoint(npc.x, npc.y, worldBounds.width, worldBounds.height);
  npc.speed = npc.baseSpeed * FLEE_SPEED_MULTIPLIER;
}

export function triggerScatter(npcs: NPC[], shotPos: Vec2, radius: number = SCATTER_RADIUS): void {
  for (const npc of npcs) {
    if (!npc.isAlive || npc.state === 'dead' || npc.state === 'fleeing') continue;

    const dx = npc.x - shotPos.x;
    const dy = npc.y - shotPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < radius && dist > 0) {
      npc.state = 'scattered';
      npc.scatterTimer = SCATTER_DURATION;
      const awayX = npc.x + (dx / dist) * 150;
      const awayY = npc.y + (dy / dist) * 150;
      npc.fleeTarget = { x: awayX, y: awayY };
      npc.speed = npc.baseSpeed * SCATTER_SPEED_MULTIPLIER;
    }
  }
}

function isOccludedByBuildings(x: number, y: number, width: number, height: number, buildings: PropPlacement[], threshold: number): boolean {
  const npcArea = width * height;
  let occludedArea = 0;

  for (const building of buildings) {
    const overlapX = Math.max(0, Math.min(x + width, building.x + building.width) - Math.max(x, building.x));
    const overlapY = Math.max(0, Math.min(y + height, building.y + building.height) - Math.max(y, building.y));
    occludedArea += overlapX * overlapY;
  }

  return (occludedArea / npcArea) >= threshold;
}

export function spawnTarget(
  spriteSheetIndex: number,
  layout: LevelLayout
): NPC {
  const margin = 64;
  const npcWidth = 96;
  const npcHeight = 96;
  const maxAttempts = 100;
  const occlusionThreshold = 0.85;

  let x: number;
  let y: number;
  let attempts = 0;

  do {
    x = margin + Math.random() * (layout.worldWidth - margin * 2);
    y = margin + Math.random() * (layout.worldHeight - margin * 2);
    attempts++;

    const wouldBeOccluded = isOccludedByBuildings(
      x - npcWidth / 2,
      y - npcHeight,
      npcWidth,
      npcHeight,
      layout.buildings,
      occlusionThreshold
    );

    if (!wouldBeOccluded) break;
  } while (attempts < maxAttempts);

  return createNPC(x, y, spriteSheetIndex, layout.worldWidth, layout.worldHeight, true, false);
}

export function spawnCrowd(
  count: number,
  spriteSheetCount: number,
  worldWidth: number,
  worldHeight: number
): NPC[] {
  const npcs: NPC[] = [];
  const margin = 64;

  for (let i = 0; i < count; i++) {
    const x = margin + Math.random() * (worldWidth - margin * 2);
    const y = margin + Math.random() * (worldHeight - margin * 2);
    const sheetIdx = Math.floor(Math.random() * spriteSheetCount);
    npcs.push(createNPC(x, y, sheetIdx, worldWidth, worldHeight));
  }

  return npcs;
}
