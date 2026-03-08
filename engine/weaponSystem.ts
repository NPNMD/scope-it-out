export type WeaponClass = 'sidearm' | 'smg' | 'rifle' | 'sniper';

export interface WeaponStats {
  swayMultiplier: number;
  maxZoom: number;
  bulletBonus: number;
  scoreMultiplier: number;
  breathDurationMod: number;
  scopeSpeedMult: number;
}

export interface WeaponDefinition {
  id: string;
  name: string;
  description: string;
  weaponClass: WeaponClass;
  cost: number;
  stats: WeaponStats;
  icon: string;
  tier: number;
}

export const DEFAULT_WEAPON_ID = 'service-pistol';

export const WEAPON_CATALOG: WeaponDefinition[] = [
  {
    id: 'service-pistol',
    name: 'Service Pistol',
    description: 'Standard issue. Gets the job done.',
    weaponClass: 'sidearm',
    cost: 0,
    stats: {
      swayMultiplier: 1.0,
      maxZoom: 2,
      bulletBonus: 0,
      scoreMultiplier: 1.0,
      breathDurationMod: 0,
      scopeSpeedMult: 1.0,
    },
    icon: 'weapon-service-pistol',
    tier: 0,
  },
  {
    id: 'tactical-shotgun',
    name: 'Tactical Shotgun',
    description: 'Forgiving spread. Less precision, more confidence.',
    weaponClass: 'sidearm',
    cost: 400,
    stats: {
      swayMultiplier: 1.1,
      maxZoom: 1.5,
      bulletBonus: 1,
      scoreMultiplier: 0.9,
      breathDurationMod: 0,
      scopeSpeedMult: 0.9,
    },
    icon: 'weapon-tactical-shotgun',
    tier: 1,
  },
  {
    id: 'street-sweeper',
    name: 'Street Sweeper',
    description: 'Spray and pray has never felt so good.',
    weaponClass: 'smg',
    cost: 600,
    stats: {
      swayMultiplier: 0.85,
      maxZoom: 2,
      bulletBonus: 2,
      scoreMultiplier: 0.85,
      breathDurationMod: 0,
      scopeSpeedMult: 1.2,
    },
    icon: 'weapon-street-sweeper',
    tier: 1,
  },
  {
    id: 'whisper',
    name: 'Whisper',
    description: 'Silenced. The crowd barely flinches.',
    weaponClass: 'smg',
    cost: 800,
    stats: {
      swayMultiplier: 0.8,
      maxZoom: 2,
      bulletBonus: 1,
      scoreMultiplier: 1.1,
      breathDurationMod: 1,
      scopeSpeedMult: 1.15,
    },
    icon: 'weapon-whisper',
    tier: 2,
  },
  {
    id: 'night-crawler',
    name: 'Night Crawler',
    description: 'Quick, quiet, and lethal at close range.',
    weaponClass: 'smg',
    cost: 1000,
    stats: {
      swayMultiplier: 0.75,
      maxZoom: 2.5,
      bulletBonus: 1,
      scoreMultiplier: 1.15,
      breathDurationMod: 1,
      scopeSpeedMult: 1.3,
    },
    icon: 'weapon-night-crawler',
    tier: 2,
  },
  {
    id: 'bullpup',
    name: 'Bullpup',
    description: 'Compact frame, full-size punch. A modern classic.',
    weaponClass: 'rifle',
    cost: 1500,
    stats: {
      swayMultiplier: 0.7,
      maxZoom: 3,
      bulletBonus: 0,
      scoreMultiplier: 1.2,
      breathDurationMod: 1,
      scopeSpeedMult: 1.1,
    },
    icon: 'weapon-bullpup',
    tier: 3,
  },
  {
    id: 'iron-curtain',
    name: 'Iron Curtain',
    description: 'Cold War reliability. Never jams, never forgives.',
    weaponClass: 'rifle',
    cost: 1800,
    stats: {
      swayMultiplier: 0.65,
      maxZoom: 3,
      bulletBonus: 1,
      scoreMultiplier: 1.2,
      breathDurationMod: 2,
      scopeSpeedMult: 1.0,
    },
    icon: 'weapon-iron-curtain',
    tier: 3,
  },
  {
    id: 'black-mamba',
    name: 'Black Mamba',
    description: 'Strikes fast. Strikes once. Strikes fatal.',
    weaponClass: 'rifle',
    cost: 2200,
    stats: {
      swayMultiplier: 0.6,
      maxZoom: 3.5,
      bulletBonus: 0,
      scoreMultiplier: 1.3,
      breathDurationMod: 2,
      scopeSpeedMult: 1.1,
    },
    icon: 'weapon-black-mamba',
    tier: 4,
  },
  {
    id: 'deadeye',
    name: 'Deadeye',
    description: 'Precision instrument. Every shot is a statement.',
    weaponClass: 'sniper',
    cost: 3000,
    stats: {
      swayMultiplier: 0.5,
      maxZoom: 4,
      bulletBonus: -1,
      scoreMultiplier: 1.5,
      breathDurationMod: 3,
      scopeSpeedMult: 0.85,
    },
    icon: 'weapon-deadeye',
    tier: 5,
  },
  {
    id: 'longshot',
    name: 'Longshot',
    description: 'The last rifle you will ever need.',
    weaponClass: 'sniper',
    cost: 4000,
    stats: {
      swayMultiplier: 0.4,
      maxZoom: 5,
      bulletBonus: -1,
      scoreMultiplier: 1.75,
      breathDurationMod: 4,
      scopeSpeedMult: 0.8,
    },
    icon: 'weapon-longshot',
    tier: 5,
  },
];

export function getWeaponDefinition(id: string): WeaponDefinition | undefined {
  return WEAPON_CATALOG.find((w) => w.id === id);
}

export function getDefaultWeapon(): WeaponDefinition {
  return WEAPON_CATALOG[0];
}

export function getWeaponStats(id: string): WeaponStats {
  const weapon = getWeaponDefinition(id);
  if (!weapon) return getDefaultWeapon().stats;
  return weapon.stats;
}

export function getWeaponsByClass(weaponClass: WeaponClass): WeaponDefinition[] {
  return WEAPON_CATALOG.filter((w) => w.weaponClass === weaponClass);
}

export function getAvailableWeapons(currentWeaponId: string): WeaponDefinition[] {
  return WEAPON_CATALOG.filter((w) => w.id !== currentWeaponId && w.id !== DEFAULT_WEAPON_ID);
}

export function generateWeaponOfferings(
  currentWeaponId: string,
  level: number,
  count: number = 2
): WeaponDefinition[] {
  const available = getAvailableWeapons(currentWeaponId);

  const weighted = available.map((weapon) => {
    let weight = 1;
    if (weapon.tier <= Math.ceil(level / 2)) weight += 2;
    if (weapon.tier === Math.ceil(level / 2) + 1) weight += 1;
    if (weapon.tier > Math.ceil(level / 2) + 2) weight *= 0.3;
    return { weapon, weight };
  });

  const selected: WeaponDefinition[] = [];
  const pool = [...weighted];

  while (selected.length < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * totalWeight;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].weight;
      if (roll <= 0) {
        idx = i;
        break;
      }
    }
    selected.push(pool[idx].weapon);
    pool.splice(idx, 1);
  }

  return selected;
}

export function getWeaponUpgradeComparison(
  currentId: string,
  candidateId: string
): { stat: string; current: string; candidate: string; better: boolean }[] {
  const current = getWeaponStats(currentId);
  const candidate = getWeaponStats(candidateId);

  return [
    {
      stat: 'Sway',
      current: `${Math.round(current.swayMultiplier * 100)}%`,
      candidate: `${Math.round(candidate.swayMultiplier * 100)}%`,
      better: candidate.swayMultiplier < current.swayMultiplier,
    },
    {
      stat: 'Max Zoom',
      current: `${current.maxZoom}x`,
      candidate: `${candidate.maxZoom}x`,
      better: candidate.maxZoom > current.maxZoom,
    },
    {
      stat: 'Bullets',
      current: current.bulletBonus >= 0 ? `+${current.bulletBonus}` : `${current.bulletBonus}`,
      candidate: candidate.bulletBonus >= 0 ? `+${candidate.bulletBonus}` : `${candidate.bulletBonus}`,
      better: candidate.bulletBonus > current.bulletBonus,
    },
    {
      stat: 'Score',
      current: `${current.scoreMultiplier}x`,
      candidate: `${candidate.scoreMultiplier}x`,
      better: candidate.scoreMultiplier > current.scoreMultiplier,
    },
    {
      stat: 'Breath',
      current: current.breathDurationMod >= 0 ? `+${current.breathDurationMod}s` : `${current.breathDurationMod}s`,
      candidate: candidate.breathDurationMod >= 0 ? `+${candidate.breathDurationMod}s` : `${candidate.breathDurationMod}s`,
      better: candidate.breathDurationMod > current.breathDurationMod,
    },
  ];
}

export interface EffectiveWeaponMods {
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

export function getEffectiveWeaponMods(
  weaponId: string,
  equippedModIds: string[],
  modCatalog: { id: string; effect: { swayReduction?: number; swayIncrease?: number; maxZoomBonus?: number; targetHighlight?: number } }[],
  weaponParts?: import('./weaponParts').WeaponPartsState
): EffectiveWeaponMods {
  const base = getWeaponStats(weaponId);

  let totalSwayReduction = 0;
  let totalSwayIncrease = 0;
  let totalMaxZoomBonus = 0;
  let totalTargetHighlight = 0;

  for (const modId of equippedModIds) {
    const modDef = modCatalog.find(m => m.id === modId);
    if (!modDef) continue;
    const eff = modDef.effect;
    if (eff.swayReduction) totalSwayReduction += eff.swayReduction;
    if (eff.swayIncrease) totalSwayIncrease += eff.swayIncrease;
    if (eff.maxZoomBonus) totalMaxZoomBonus += eff.maxZoomBonus;
    if (eff.targetHighlight) totalTargetHighlight += eff.targetHighlight;
  }

  const netSwayMult = Math.max(0.1, 1 - totalSwayReduction + totalSwayIncrease);

  let partSwayXMult = 1.0;
  let partSwayYMult = 1.0;
  let partMaxZoomBonus = 0;
  let partBulletBonus = 0;
  let partScoreBonus = 0;
  let partBreathBonus = 0;
  let partScopeSpeedBonus = 0;
  let partHighlightBonus = 0;

  if (weaponParts) {
    const { calculatePartBonuses, getWeaponPartsForWeapon } = require('./weaponParts');
    const parts = getWeaponPartsForWeapon(weaponParts, weaponId);
    const bonuses = calculatePartBonuses(parts);
    partSwayXMult = Math.max(0.1, 1 - bonuses.swayXReduction);
    partSwayYMult = Math.max(0.1, 1 - bonuses.swayYReduction);
    partMaxZoomBonus = bonuses.maxZoomBonus;
    partBulletBonus = bonuses.bulletBonus;
    partScoreBonus = bonuses.scoreMultiplierBonus;
    partBreathBonus = bonuses.breathDurationBonus;
    partScopeSpeedBonus = bonuses.scopeSpeedBonus;
    partHighlightBonus = bonuses.targetHighlightBonus;
  }

  return {
    swayMultiplier: base.swayMultiplier * netSwayMult,
    swayXMultiplier: partSwayXMult,
    swayYMultiplier: partSwayYMult,
    maxZoom: base.maxZoom + totalMaxZoomBonus + partMaxZoomBonus,
    bulletBonus: base.bulletBonus + partBulletBonus,
    scoreMultiplier: base.scoreMultiplier + partScoreBonus,
    breathDurationMod: base.breathDurationMod + partBreathBonus,
    scopeSpeedMult: base.scopeSpeedMult + partScopeSpeedBonus,
    targetHighlightTime: totalTargetHighlight + partHighlightBonus,
  };
}

export const WEAPON_CLASS_LABELS: Record<WeaponClass, string> = {
  sidearm: 'SIDEARM',
  smg: 'SMG',
  rifle: 'RIFLE',
  sniper: 'SNIPER',
};

export const WEAPON_CLASS_COLORS: Record<WeaponClass, string> = {
  sidearm: '#AAAAAA',
  smg: '#44AAFF',
  rifle: '#FF8844',
  sniper: '#FF4466',
};
