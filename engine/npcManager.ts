import { Direction, SpriteSheet } from './spriteSheet';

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
  isTarget: boolean;
  isDecoy: boolean;
  isGrayscale: boolean;
  isAlive: boolean;
  zIndex: number;
  waypoints: Vec2[];
  currentWaypointIndex: number;
  boundingBox: { x: number; y: number; width: number; height: number };
}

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
    isTarget,
    isDecoy,
    isGrayscale: true,
    isAlive: true,
    zIndex: y,
    waypoints,
    currentWaypointIndex: 0,
    boundingBox: { x: x - 48, y: y - 96, width: 96, height: 96 },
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

export function updateNPC(npc: NPC, dt: number): void {
  if (!npc.isAlive) return;

  const target = npc.waypoints[npc.currentWaypointIndex];
  if (!target) return;

  const dx = target.x - npc.x;
  const dy = target.y - npc.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 4) {
    npc.currentWaypointIndex = (npc.currentWaypointIndex + 1) % npc.waypoints.length;
  } else {
    const moveX = (dx / dist) * npc.speed * dt;
    const moveY = (dy / dist) * npc.speed * dt;
    npc.x += moveX;
    npc.y += moveY;

    if (Math.abs(dx) > Math.abs(dy)) {
      npc.direction = dx > 0 ? Direction.Right : Direction.Left;
    } else {
      npc.direction = dy > 0 ? Direction.Down : Direction.Up;
    }
  }

  npc.animTime += dt;
  npc.zIndex = npc.y;
  npc.boundingBox.x = npc.x - 48;
  npc.boundingBox.y = npc.y - 96;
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
