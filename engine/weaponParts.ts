import { WeaponStats, getWeaponStats } from './weaponSystem';

export type WeaponPartType = 'scope' | 'stock' | 'barrel' | 'grip' | 'magazine';

export const WEAPON_PART_TYPES: WeaponPartType[] = ['scope', 'stock', 'barrel', 'grip', 'magazine'];

export const MAX_PART_LEVEL = 5;

export interface WeaponPartConfig {
  type: WeaponPartType;
  label: string;
  description: string;
  statPerLevel: string;
}

export const WEAPON_PART_CONFIGS: Record<WeaponPartType, WeaponPartConfig> = {
  scope: {
    type: 'scope',
    label: 'Scope',
    description: 'Enhances zoom and target visibility.',
    statPerLevel: '+0.5 max zoom, +0.5s highlight per level',
  },
  stock: {
    type: 'stock',
    label: 'Stock',
    description: 'Reduces vertical sway and steadies breathing.',
    statPerLevel: '-8% vertical sway, +0.5s breath per level',
  },
  barrel: {
    type: 'barrel',
    label: 'Barrel',
    description: 'Increases score output and bullet velocity.',
    statPerLevel: '+0.1x score multiplier per level',
  },
  grip: {
    type: 'grip',
    label: 'Grip',
    description: 'Reduces horizontal sway and improves scope speed.',
    statPerLevel: '-8% horizontal sway, +0.05 scope speed per level',
  },
  magazine: {
    type: 'magazine',
    label: 'Magazine',
    description: 'Increases ammo capacity.',
    statPerLevel: '+1 bullet per 2 levels',
  },
};

export type WeaponPartsState = Record<string, Record<WeaponPartType, number>>;

export function createDefaultWeaponParts(): Record<WeaponPartType, number> {
  return {
    scope: 0,
    stock: 0,
    barrel: 0,
    grip: 0,
    magazine: 0,
  };
}

export function getWeaponPartsForWeapon(
  weaponParts: WeaponPartsState,
  weaponId: string
): Record<WeaponPartType, number> {
  return weaponParts[weaponId] ?? createDefaultWeaponParts();
}

export function upgradeWeaponPart(
  weaponParts: WeaponPartsState,
  weaponId: string,
  partType: WeaponPartType,
  levels: number = 1
): WeaponPartsState {
  const current = getWeaponPartsForWeapon(weaponParts, weaponId);
  const newLevel = Math.min(MAX_PART_LEVEL, current[partType] + levels);
  return {
    ...weaponParts,
    [weaponId]: {
      ...current,
      [partType]: newLevel,
    },
  };
}

export interface WeaponPartBonuses {
  maxZoomBonus: number;
  targetHighlightBonus: number;
  swayYReduction: number;
  breathDurationBonus: number;
  scoreMultiplierBonus: number;
  swayXReduction: number;
  scopeSpeedBonus: number;
  bulletBonus: number;
}

export function calculatePartBonuses(parts: Record<WeaponPartType, number>): WeaponPartBonuses {
  return {
    maxZoomBonus: parts.scope * 0.5,
    targetHighlightBonus: parts.scope * 0.5,
    swayYReduction: parts.stock * 0.08,
    breathDurationBonus: parts.stock * 0.5,
    scoreMultiplierBonus: parts.barrel * 0.1,
    swayXReduction: parts.grip * 0.08,
    scopeSpeedBonus: parts.grip * 0.05,
    bulletBonus: Math.floor(parts.magazine / 2),
  };
}

export interface EffectiveWeaponStats {
  swayMultiplier: number;
  swayXMultiplier: number;
  swayYMultiplier: number;
  maxZoom: number;
  bulletBonus: number;
  scoreMultiplier: number;
  breathDurationMod: number;
  scopeSpeedMult: number;
  targetHighlightTime: number;
}

export function getEffectiveStats(
  weaponId: string,
  weaponParts: WeaponPartsState
): EffectiveWeaponStats {
  const base = getWeaponStats(weaponId);
  const parts = getWeaponPartsForWeapon(weaponParts, weaponId);
  const bonuses = calculatePartBonuses(parts);

  return {
    swayMultiplier: base.swayMultiplier,
    swayXMultiplier: Math.max(0.1, 1 - bonuses.swayXReduction),
    swayYMultiplier: Math.max(0.1, 1 - bonuses.swayYReduction),
    maxZoom: base.maxZoom + bonuses.maxZoomBonus,
    bulletBonus: base.bulletBonus + bonuses.bulletBonus,
    scoreMultiplier: base.scoreMultiplier + bonuses.scoreMultiplierBonus,
    breathDurationMod: base.breathDurationMod + bonuses.breathDurationBonus,
    scopeSpeedMult: base.scopeSpeedMult + bonuses.scopeSpeedBonus,
    targetHighlightTime: bonuses.targetHighlightBonus,
  };
}

export function getPartUpgradeCost(partType: WeaponPartType, currentLevel: number): number {
  const baseCosts: Record<WeaponPartType, number> = {
    scope: 300,
    stock: 250,
    barrel: 350,
    grip: 250,
    magazine: 200,
  };
  return baseCosts[partType] * (currentLevel + 1);
}

export function canUpgradePart(parts: Record<WeaponPartType, number>, partType: WeaponPartType): boolean {
  return parts[partType] < MAX_PART_LEVEL;
}
