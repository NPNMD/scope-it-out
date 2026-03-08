import { Platform } from 'react-native';
import { useImage, Image as SkiaImage, Group } from '@shopify/react-native-skia';
import { getVfxAsset } from '@/engine/assetRegistry';
import { NPC, Vec2 } from '@/engine/npcManager';
import { HitResult } from '@/engine/hitDetection';
import * as Haptics from 'expo-haptics';

export const SPLAT_LINGER = 1.0;
export const SPLAT_FADE_DURATION = 1.5;
export const SPLAT_TOTAL_LIFE = SPLAT_LINGER + SPLAT_FADE_DURATION;

export interface SplatDecal {
  id: string;
  worldX: number;
  worldY: number;
  assetKey: string;
  isColor: boolean;
  opacity: number;
  scale: number;
  rotation: number;
  age: number;
}

export interface ScreenShake {
  active: boolean;
  duration: number;
  elapsed: number;
  intensity: number;
  offsetX: number;
  offsetY: number;
}

export function createScreenShake(intensity: number = 4, duration: number = 0.15): ScreenShake {
  return {
    active: true,
    duration,
    elapsed: 0,
    intensity,
    offsetX: 0,
    offsetY: 0,
  };
}

export function updateScreenShake(shake: ScreenShake, dt: number): ScreenShake {
  if (!shake.active) return shake;

  const elapsed = shake.elapsed + dt;
  if (elapsed >= shake.duration) {
    return { ...shake, active: false, elapsed: shake.duration, offsetX: 0, offsetY: 0 };
  }

  const progress = elapsed / shake.duration;
  const decay = 1 - progress;
  const offsetX = (Math.random() * 2 - 1) * shake.intensity * decay;
  const offsetY = (Math.random() * 2 - 1) * shake.intensity * decay;

  return { ...shake, elapsed, offsetX, offsetY };
}

const COLOR_SPLAT_KEYS = ['blood-splat-01', 'blood-splat-02', 'blood-splat-03'];
const GRAY_SPLAT_KEY = 'gray-splat';

let splatIdCounter = 0;

function randomSplatKey(): string {
  return COLOR_SPLAT_KEYS[Math.floor(Math.random() * COLOR_SPLAT_KEYS.length)];
}

export function createSplatDecal(worldPos: Vec2, isColor: boolean): SplatDecal {
  return {
    id: `splat-${splatIdCounter++}`,
    worldX: worldPos.x,
    worldY: worldPos.y,
    assetKey: isColor ? randomSplatKey() : GRAY_SPLAT_KEY,
    isColor,
    opacity: 1,
    scale: 0.8 + Math.random() * 0.4,
    rotation: Math.random() * Math.PI * 2,
    age: 0,
  };
}

export function updateSplats(splats: SplatDecal[], dt: number): SplatDecal[] {
  const alive: SplatDecal[] = [];
  for (const s of splats) {
    s.age += dt;
    if (s.age >= SPLAT_TOTAL_LIFE) continue;
    if (s.age > SPLAT_LINGER) {
      s.opacity = Math.max(0, 1 - (s.age - SPLAT_LINGER) / SPLAT_FADE_DURATION);
    }
    alive.push(s);
  }
  return alive;
}

export function processHitEffect(
  hitResult: HitResult,
  crosshairWorld: Vec2,
): { splat: SplatDecal | null; shake: ScreenShake | null } {
  if ((hitResult.type === 'headshot' || hitResult.type === 'bodyshot') && hitResult.npc) {
    const npc = hitResult.npc;
    npc.isGrayscale = false;
    npc.isAlive = false;
    npc.state = 'dead';

    triggerHaptic('heavy');

    return {
      splat: createSplatDecal({ x: npc.x, y: npc.y }, true),
      shake: createScreenShake(hitResult.type === 'headshot' ? 7 : 5, hitResult.type === 'headshot' ? 0.2 : 0.15),
    };
  }

  if (hitResult.type === 'civilian' && hitResult.npc) {
    const npc = hitResult.npc;
    npc.isAlive = false;
    npc.state = 'dead';

    triggerHaptic('medium');

    return {
      splat: createSplatDecal({ x: npc.x, y: npc.y }, false),
      shake: createScreenShake(3, 0.1),
    };
  }

  triggerHaptic('light');

  return { splat: null, shake: null };
}

function triggerHaptic(style: 'light' | 'medium' | 'heavy'): void {
  if (Platform.OS === 'web') return;
  try {
    const impactMap = {
      light: Haptics.ImpactFeedbackStyle.Light,
      medium: Haptics.ImpactFeedbackStyle.Medium,
      heavy: Haptics.ImpactFeedbackStyle.Heavy,
    };
    Haptics.impactAsync(impactMap[style]);
  } catch {}
}

const SPLAT_SIZE = 64;

interface SplatLayerProps {
  decals: SplatDecal[];
}

export function SplatLayer({ decals }: SplatLayerProps) {
  return (
    <Group>
      {decals.map((decal) => (
        <SplatSprite key={decal.id} decal={decal} />
      ))}
    </Group>
  );
}

interface SplatSpriteProps {
  decal: SplatDecal;
}

function SplatSprite({ decal }: SplatSpriteProps) {
  const asset = getVfxAsset(decal.assetKey);
  const image = useImage(asset);

  if (!image) return null;

  const halfSize = (SPLAT_SIZE * decal.scale) / 2;

  return (
    <SkiaImage
      image={image}
      x={decal.worldX - halfSize}
      y={decal.worldY - halfSize}
      width={halfSize * 2}
      height={halfSize * 2}
      opacity={decal.opacity}
    />
  );
}
