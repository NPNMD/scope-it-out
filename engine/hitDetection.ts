import { NPC, Vec2 } from './npcManager';

export interface HitResult {
  type: 'target' | 'civilian' | 'miss';
  npc?: NPC;
}

function pointInRect(
  point: Vec2,
  rect: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

export function detectHit(crosshairWorld: Vec2, npcs: NPC[]): HitResult {
  const alive = npcs.filter((npc) => npc.isAlive);

  const sorted = [...alive].sort((a, b) => b.zIndex - a.zIndex);

  for (const npc of sorted) {
    if (pointInRect(crosshairWorld, npc.boundingBox)) {
      return {
        type: npc.isTarget ? 'target' : 'civilian',
        npc,
      };
    }
  }

  return { type: 'miss' };
}
