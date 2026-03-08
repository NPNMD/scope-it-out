import { Direction, SpriteSheet } from './spriteSheet';
import { LevelLayout, PropPlacement, getRandomPathRoute } from './levelLayout';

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
  headBox: { x: number; y: number; width: number; height: number };
  bodyBox: { x: number; y: number; width: number; height: number };
  deathTimer: number;
  opacity: number;
  pathLayout: LevelLayout | null;
}

export const DEATH_FADE_DURATION = 0.8;

export function computeHitZones(boundingBox: { x: number; y: number; width: number; height: number }) {
  const headHeight = Math.floor(boundingBox.height * 0.25);
  const bodyHeight = boundingBox.height - headHeight;
  return {
    headBox: { x: boundingBox.x, y: boundingBox.y, width: boundingBox.width, height: headHeight },
    bodyBox: { x: boundingBox.x, y: boundingBox.y + headHeight, width: boundingBox.width, height: bodyHeight },
  };
}

const NPC_BASE_SPEED = 25;
const NPC_SPEED_VARIANCE = 8;

let nextId = 0;

export function createNPC(
  x: number,
  y: number,
  spriteSheetIndex: number,
  layout: LevelLayout,
  isTarget: boolean = false,
  isDecoy: boolean = false
): NPC {
  const route = getRandomPathRoute(layout, 6 + Math.floor(Math.random() * 6));
  const waypoints: Vec2[] = route.map(n => ({
    x: n.x + (Math.random() - 0.5) * 20,
    y: n.y + (Math.random() - 0.5) * 20,
  }));

  if (waypoints.length > 0) {
    waypoints.push({ ...waypoints[0] });
  }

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
    ...computeHitZones({ x: x - 48, y: y - 96, width: 96, height: 96 }),
    deathTimer: 0,
    opacity: 1,
    pathLayout: layout,
  };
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
    const fleeZones = computeHitZones(npc.boundingBox);
    npc.headBox = fleeZones.headBox;
    npc.bodyBox = fleeZones.bodyBox;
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
    const scatterZones = computeHitZones(npc.boundingBox);
    npc.headBox = scatterZones.headBox;
    npc.bodyBox = scatterZones.bodyBox;
    return;
  }

  npc.animTime += dt;
  npc.zIndex = npc.y;
  npc.boundingBox.x = npc.x - 48;
  npc.boundingBox.y = npc.y - 96;
  const walkZones = computeHitZones(npc.boundingBox);
  npc.headBox = walkZones.headBox;
  npc.bodyBox = walkZones.bodyBox;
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

function createStationaryNPC(
  x: number,
  y: number,
  spriteSheetIndex: number,
  layout: LevelLayout,
  isTarget: boolean = false,
): NPC {
  const dir = Direction.Down;

  return {
    id: `npc-${nextId++}`,
    x,
    y,
    spriteSheetIndex,
    direction: dir,
    animTime: Math.random() * 10,
    speed: 0,
    baseSpeed: NPC_BASE_SPEED,
    isTarget,
    isDecoy: false,
    isGrayscale: true,
    isAlive: true,
    state: 'walking' as NPCState,
    scatterTimer: 0,
    fleeTarget: null,
    zIndex: y,
    waypoints: [],
    currentWaypointIndex: 0,
    boundingBox: { x: x - 48, y: y - 96, width: 96, height: 96 },
    ...computeHitZones({ x: x - 48, y: y - 96, width: 96, height: 96 }),
    deathTimer: 0,
    opacity: 1,
    pathLayout: layout,
  };
}

function isOnRoad(px: number, py: number, layout: LevelLayout): boolean {
  for (const r of layout.roads) {
    if (px >= r.x && px <= r.x + r.width && py >= r.y && py <= r.y + r.height) {
      return true;
    }
  }
  return false;
}

function generateGridPositions(
  layout: LevelLayout,
  count: number,
): Vec2[] {
  const positions: Vec2[] = [];
  const SPACING = 80;
  const EDGE_PAD = 60;

  const startX = EDGE_PAD;
  const startY = EDGE_PAD;
  const endX = layout.worldWidth - EDGE_PAD;
  const endY = layout.worldHeight - EDGE_PAD;

  if (layout.useBackgroundImage) {
    for (let y = startY; y < endY; y += SPACING) {
      for (let x = startX; x < endX; x += SPACING) {
        const jitterX = (Math.random() - 0.5) * 40;
        const jitterY = (Math.random() - 0.5) * 40;
        const px = x + jitterX;
        const py = y + jitterY;

        if (isOnRoad(px, py, layout)) {
          positions.push({ x: px, y: py });
        }
      }
    }
  } else {
    for (let y = startY; y < endY; y += SPACING) {
      for (let x = startX; x < endX; x += SPACING) {
        const jitterX = (Math.random() - 0.5) * 40;
        const jitterY = (Math.random() - 0.5) * 40;
        const px = x + jitterX;
        const py = y + jitterY;

        let insideBuilding = false;
        for (const b of layout.buildings) {
          if (
            px > b.x - 10 &&
            px < b.x + b.width + 10 &&
            py > b.y - 10 &&
            py < b.y + b.height + 10
          ) {
            insideBuilding = true;
            break;
          }
        }
        if (!insideBuilding) {
          positions.push({ x: px, y: py });
        }
      }
    }
  }

  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  return positions.slice(0, count);
}

export function spawnCrowdAndTarget(
  crowdCount: number,
  spriteSheetCount: number,
  targetSpriteIndex: number,
  layout: LevelLayout,
  targetSpriteIndices?: number[]
): NPC[] {
  const indices = targetSpriteIndices ?? [targetSpriteIndex];
  const targetCount = indices.length;
  const totalCount = crowdCount + targetCount;
  const positions = generateGridPositions(layout, totalCount);
  const npcs: NPC[] = [];

  const targetSlots = new Set<number>();
  while (targetSlots.size < targetCount && targetSlots.size < positions.length) {
    targetSlots.add(Math.floor(Math.random() * positions.length));
  }
  const slotArray = Array.from(targetSlots);

  for (let i = 0; i < positions.length; i++) {
    const pos = positions[i];
    const targetIdx = slotArray.indexOf(i);
    if (targetIdx !== -1) {
      npcs.push(createStationaryNPC(pos.x, pos.y, indices[targetIdx], layout, true));
    } else {
      const sheetIdx = Math.floor(Math.random() * spriteSheetCount);
      npcs.push(createStationaryNPC(pos.x, pos.y, sheetIdx, layout));
    }
  }

  return npcs;
}

export function spawnTarget(
  spriteSheetIndex: number,
  layout: LevelLayout
): NPC {
  const startNode = layout.pathNodes[Math.floor(Math.random() * layout.pathNodes.length)];
  const x = startNode.x + (Math.random() - 0.5) * 20;
  const y = startNode.y + (Math.random() - 0.5) * 20;

  return createStationaryNPC(x, y, spriteSheetIndex, layout, true);
}

export function spawnCrowd(
  count: number,
  spriteSheetCount: number,
  layout: LevelLayout
): NPC[] {
  const positions = generateGridPositions(layout, count);
  const npcs: NPC[] = [];

  for (let i = 0; i < positions.length; i++) {
    const pos = positions[i];
    const sheetIdx = Math.floor(Math.random() * spriteSheetCount);
    npcs.push(createStationaryNPC(pos.x, pos.y, sheetIdx, layout));
  }

  return npcs;
}
