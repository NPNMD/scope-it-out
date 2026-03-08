export type CardType = 'weaponMod' | 'intel' | 'contract' | 'dossier';

export interface WeaponModEffect {
  flatMult?: number;
  conditionalMult?: {
    condition: 'cleanKill' | 'speedKill' | 'efficiency' | 'noCollateral';
    value: number;
  };
  noCollateralDouble?: boolean;
  swayReduction?: number;
  maxZoomBonus?: number;
  targetHighlight?: number;
}

export interface WeaponModDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'weaponMod';
  cost: number;
  effect: WeaponModEffect;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare';
}

export const MAX_WEAPON_MOD_SLOTS = 3;

export const WEAPON_MOD_CATALOG: WeaponModDefinition[] = [
  {
    id: 'mod-red-dot',
    name: 'Red Dot Sight',
    description: 'Acquire. Fire. Repeat.',
    cardType: 'weaponMod',
    cost: 500,
    effect: { conditionalMult: { condition: 'speedKill', value: 0.3 } },
    icon: 'mod-red-dot',
    rarity: 'common',
  },
  {
    id: 'mod-suppressor',
    name: 'Suppressor',
    description: 'The crowd never heard a thing.',
    cardType: 'weaponMod',
    cost: 700,
    effect: { noCollateralDouble: true },
    icon: 'mod-suppressor',
    rarity: 'uncommon',
  },
  {
    id: 'mod-extended-barrel',
    name: 'Extended Barrel',
    description: 'Reach out and touch someone.',
    cardType: 'weaponMod',
    cost: 600,
    effect: { maxZoomBonus: 1 },
    icon: 'mod-extended-barrel',
    rarity: 'common',
  },
  {
    id: 'mod-hair-trigger',
    name: 'Hair Trigger',
    description: 'One twitch. One kill.',
    cardType: 'weaponMod',
    cost: 800,
    effect: { conditionalMult: { condition: 'cleanKill', value: 0.5 } },
    icon: 'mod-hair-trigger',
    rarity: 'uncommon',
  },
  {
    id: 'mod-foregrip',
    name: 'Foregrip',
    description: 'Rock steady under pressure.',
    cardType: 'weaponMod',
    cost: 500,
    effect: { swayReduction: 0.25 },
    icon: 'mod-foregrip',
    rarity: 'common',
  },
  {
    id: 'mod-match-ammo',
    name: 'Match Ammo',
    description: 'Hand-loaded perfection.',
    cardType: 'weaponMod',
    cost: 900,
    effect: { flatMult: 0.2 },
    icon: 'mod-match-ammo',
    rarity: 'uncommon',
  },
  {
    id: 'mod-thermal-scope',
    name: 'Thermal Scope',
    description: 'They glow. They die.',
    cardType: 'weaponMod',
    cost: 1200,
    effect: { targetHighlight: 3 },
    icon: 'mod-thermal-scope',
    rarity: 'rare',
  },
  {
    id: 'mod-compensator',
    name: 'Compensator',
    description: 'Every round finds its mark.',
    cardType: 'weaponMod',
    cost: 700,
    effect: { conditionalMult: { condition: 'efficiency', value: 0.3 } },
    icon: 'mod-compensator',
    rarity: 'common',
  },
];

export interface IntelLevel {
  level: number;
  bonusValue: number;
}

export interface IntelCardDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'intel';
  cost: number;
  performanceType: 'cleanKill' | 'speed' | 'noCollateral' | 'efficiency' | 'streak';
  baseBonusValues: number[];
  icon: string;
}

export const INTEL_CARD_CATALOG: IntelCardDefinition[] = [
  {
    id: 'intel-clean-kill',
    name: 'Clean Kill Intel',
    description: 'Study the art of the one-shot.',
    cardType: 'intel',
    cost: 600,
    performanceType: 'cleanKill',
    baseBonusValues: [0.5, 0.7, 1.0, 1.4],
    icon: 'intel-clean-kill',
  },
  {
    id: 'intel-speed',
    name: 'Speed Intel',
    description: 'Time waits for no operative.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'speed',
    baseBonusValues: [0.3, 0.5, 0.8, 1.2],
    icon: 'intel-speed',
  },
  {
    id: 'intel-collateral',
    name: 'Collateral Intel',
    description: 'Know the crowd. Protect the crowd.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'noCollateral',
    baseBonusValues: [0.2, 0.4, 0.7, 1.0],
    icon: 'intel-collateral',
  },
  {
    id: 'intel-efficiency',
    name: 'Efficiency Intel',
    description: 'Fewer rounds. Greater impact.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'efficiency',
    baseBonusValues: [0.2, 0.4, 0.7, 1.0],
    icon: 'intel-efficiency',
  },
  {
    id: 'intel-streak',
    name: 'Streak Intel',
    description: 'Momentum is a weapon.',
    cardType: 'intel',
    cost: 700,
    performanceType: 'streak',
    baseBonusValues: [0.2, 0.35, 0.5, 0.7],
    icon: 'intel-streak',
  },
];

export interface ContractModifierDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'contract';
  cost: number;
  effectType: 'highValue' | 'timePressure' | 'phantomRound' | 'markedMan' | 'doubleNothing' | 'ghostProtocol';
  icon: string;
  effectLabel: string;
}

export const CONTRACT_MODIFIER_CATALOG: ContractModifierDefinition[] = [
  {
    id: 'contract-high-value',
    name: 'High Value Target',
    description: 'This one pays double.',
    cardType: 'contract',
    cost: 400,
    effectType: 'highValue',
    icon: 'contract-high-value',
    effectLabel: '2x base cash',
  },
  {
    id: 'contract-time-pressure',
    name: 'Time Pressure',
    description: 'Half the time. Higher stakes.',
    cardType: 'contract',
    cost: 350,
    effectType: 'timePressure',
    icon: 'contract-time-pressure',
    effectLabel: '½ time, +1.5x',
  },
  {
    id: 'contract-phantom-round',
    name: 'Phantom Round',
    description: 'Two shots that were never fired.',
    cardType: 'contract',
    cost: 300,
    effectType: 'phantomRound',
    icon: 'contract-phantom-round',
    effectLabel: '+2 free bullets',
  },
  {
    id: 'contract-marked-man',
    name: 'Marked Man',
    description: 'Intel painted the target red.',
    cardType: 'contract',
    cost: 500,
    effectType: 'markedMan',
    icon: 'contract-marked-man',
    effectLabel: 'Target highlighted',
  },
  {
    id: 'contract-double-nothing',
    name: 'Double or Nothing',
    description: 'All in. No safety net.',
    cardType: 'contract',
    cost: 200,
    effectType: 'doubleNothing',
    icon: 'contract-double-nothing',
    effectLabel: '2x or $0',
  },
  {
    id: 'contract-ghost-protocol',
    name: 'Ghost Protocol',
    description: 'Civilians? What civilians?',
    cardType: 'contract',
    cost: 450,
    effectType: 'ghostProtocol',
    icon: 'contract-ghost-protocol',
    effectLabel: 'No Collateral free',
  },
];

export interface DossierDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'dossier';
  cost: number;
  effectType: 'doubleAgent' | 'burnNotice' | 'deepCover' | 'bloodOath' | 'insideJob';
  icon: string;
  effectLabel: string;
}

export const DOSSIER_CATALOG: DossierDefinition[] = [
  {
    id: 'dossier-double-agent',
    name: 'Double Agent',
    description: 'A copy. Indistinguishable from the real thing.',
    cardType: 'dossier',
    cost: 1500,
    effectType: 'doubleAgent',
    icon: 'dossier-double-agent',
    effectLabel: 'Duplicate a mod',
  },
  {
    id: 'dossier-burn-notice',
    name: 'Burn Notice',
    description: 'Sacrifice one attachment. Gain raw power.',
    cardType: 'dossier',
    cost: 800,
    effectType: 'burnNotice',
    icon: 'dossier-burn-notice',
    effectLabel: 'Destroy mod → +1.0x',
  },
  {
    id: 'dossier-deep-cover',
    name: 'Deep Cover',
    description: 'Three bounties with all the time in the world.',
    cardType: 'dossier',
    cost: 1200,
    effectType: 'deepCover',
    icon: 'dossier-deep-cover',
    effectLabel: '+30s for 3 bounties',
  },
  {
    id: 'dossier-blood-oath',
    name: 'Blood Oath',
    description: 'Power demands sacrifice. One less slot. Forever.',
    cardType: 'dossier',
    cost: 1000,
    effectType: 'bloodOath',
    icon: 'dossier-blood-oath',
    effectLabel: '-1 slot, +0.5x perm',
  },
  {
    id: 'dossier-inside-job',
    name: 'Inside Job',
    description: 'Someone on the inside lowered the bar.',
    cardType: 'dossier',
    cost: 900,
    effectType: 'insideJob',
    icon: 'dossier-inside-job',
    effectLabel: '-30% threshold',
  },
];

export type AnyCardDefinition = WeaponModDefinition | IntelCardDefinition | ContractModifierDefinition | DossierDefinition;

export const ALL_CARDS: AnyCardDefinition[] = [
  ...WEAPON_MOD_CATALOG,
  ...INTEL_CARD_CATALOG,
  ...CONTRACT_MODIFIER_CATALOG,
  ...DOSSIER_CATALOG,
];

export function getModDefinition(id: string): WeaponModDefinition | undefined {
  return WEAPON_MOD_CATALOG.find((m) => m.id === id);
}

export function getIntelDefinition(id: string): IntelCardDefinition | undefined {
  return INTEL_CARD_CATALOG.find((i) => i.id === id);
}

export function getContractDefinition(id: string): ContractModifierDefinition | undefined {
  return CONTRACT_MODIFIER_CATALOG.find((c) => c.id === id);
}

export function getDossierDefinition(id: string): DossierDefinition | undefined {
  return DOSSIER_CATALOG.find((d) => d.id === id);
}

export function getAnyCardDefinition(id: string): AnyCardDefinition | undefined {
  return ALL_CARDS.find((c) => c.id === id);
}

export function getCardType(id: string): CardType | undefined {
  const card = getAnyCardDefinition(id);
  return card?.cardType;
}

export function getIntelBonusAtLevel(intelId: string, level: number): number {
  const intel = getIntelDefinition(intelId);
  if (!intel) return 0;
  const clampedLevel = Math.min(level, intel.baseBonusValues.length - 1);
  return intel.baseBonusValues[clampedLevel];
}

export function getPerformanceBonusWithIntel(
  performanceType: 'cleanKill' | 'speed' | 'noCollateral' | 'efficiency' | 'streak',
  intelLevels: Record<string, number>
): number {
  const defaults: Record<string, number> = {
    cleanKill: 0.5,
    speed: 0.3,
    noCollateral: 0.2,
    efficiency: 0.2,
    streak: 0.2,
  };

  const intelMapping: Record<string, string> = {
    cleanKill: 'intel-clean-kill',
    speed: 'intel-speed',
    noCollateral: 'intel-collateral',
    efficiency: 'intel-efficiency',
    streak: 'intel-streak',
  };

  const intelId = intelMapping[performanceType];
  const level = intelLevels[intelId] ?? 0;

  if (level === 0) return defaults[performanceType];

  const intel = getIntelDefinition(intelId);
  if (!intel) return defaults[performanceType];

  return intel.baseBonusValues[Math.min(level - 1, intel.baseBonusValues.length - 1)];
}

export function generateModOfferings(level: number, equippedMods: string[], count: number = 2): WeaponModDefinition[] {
  const equippedSet = new Set(equippedMods);
  const available = WEAPON_MOD_CATALOG.filter((m) => !equippedSet.has(m.id));

  const weighted = available.map((mod) => {
    let weight = 1;
    if (mod.rarity === 'common') weight += 1;
    if (mod.rarity === 'uncommon' && level >= 3) weight += 1;
    if (mod.rarity === 'rare' && level >= 5) weight += 2;
    if (mod.rarity === 'rare' && level < 5) weight *= 0.3;
    return { mod, weight };
  });

  const selected: WeaponModDefinition[] = [];
  const pool = [...weighted];

  while (selected.length < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * totalWeight;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].weight;
      if (roll <= 0) { idx = i; break; }
    }
    selected.push(pool[idx].mod);
    pool.splice(idx, 1);
  }

  return selected;
}

export function generateIntelOfferings(level: number, intelLevels: Record<string, number>, count: number = 1): IntelCardDefinition[] {
  const available = INTEL_CARD_CATALOG.filter((intel) => {
    const currentLevel = intelLevels[intel.id] ?? 0;
    return currentLevel < intel.baseBonusValues.length;
  });

  if (available.length === 0) return [];

  const weighted = available.map((intel) => {
    let weight = 1;
    const currentLevel = intelLevels[intel.id] ?? 0;
    if (currentLevel === 0) weight += 1;
    if (level >= 4) weight += 0.5;
    return { intel, weight };
  });

  const selected: IntelCardDefinition[] = [];
  const pool = [...weighted];

  while (selected.length < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * totalWeight;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].weight;
      if (roll <= 0) { idx = i; break; }
    }
    selected.push(pool[idx].intel);
    pool.splice(idx, 1);
  }

  return selected;
}

export function generateContractOfferings(level: number, count: number = 2): ContractModifierDefinition[] {
  const weighted = CONTRACT_MODIFIER_CATALOG.map((contract) => {
    let weight = 1;
    if (level >= 4 && contract.effectType === 'doubleNothing') weight += 1;
    if (level <= 2 && contract.effectType === 'highValue') weight += 1;
    return { contract, weight };
  });

  const selected: ContractModifierDefinition[] = [];
  const pool = [...weighted];

  while (selected.length < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * totalWeight;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].weight;
      if (roll <= 0) { idx = i; break; }
    }
    selected.push(pool[idx].contract);
    pool.splice(idx, 1);
  }

  return selected;
}

export function generateDossierOffering(level: number): DossierDefinition | null {
  const chance = level >= 5 ? 0.25 : level >= 3 ? 0.15 : 0.08;
  if (Math.random() > chance) return null;

  const idx = Math.floor(Math.random() * DOSSIER_CATALOG.length);
  return DOSSIER_CATALOG[idx];
}

export function getModSellPrice(mod: WeaponModDefinition): number {
  return Math.floor(mod.cost * 0.5);
}

export const CARD_TYPE_COLORS: Record<CardType, string> = {
  weaponMod: '#E8921E',
  intel: '#2E9AFE',
  contract: '#9B59B6',
  dossier: '#F1C40F',
};

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  weaponMod: 'WEAPON MOD',
  intel: 'INTEL',
  contract: 'CONTRACT',
  dossier: 'DOSSIER',
};

export const RARITY_COLORS: Record<string, string> = {
  common: '#AAAAAA',
  uncommon: '#44AAFF',
  rare: '#FF8844',
};
