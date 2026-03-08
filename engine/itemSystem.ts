export type ItemCategory = 'multiplier' | 'resource' | 'scope' | 'score' | 'consumable';
export type ItemDuration = 'permanent' | 'consumable';

export interface ItemEffect {
  flatMult?: number;
  conditionalMult?: {
    condition: 'cleanKill' | 'doubleShot' | 'speedKill' | 'perfectLevel' | 'streak' | 'crowdScale';
    value: number;
  };
  extraBullets?: number;
  extraBounties?: number;
  swayReduction?: number;
  breathDuration?: number;
  maxZoom?: number;
  scopeSpeedMult?: number;
  baseCashMult?: number;
  flatCashBonus?: number;
  speedBonusMult?: number;
  tempMult?: number;
  tempBullets?: number;
  tempTime?: number;
  targetHighlight?: number;
  retryOnFail?: boolean;
  shopReroll?: boolean;
}

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  duration: ItemDuration;
  cost: number;
  effect: ItemEffect;
  icon: string;
}

export interface OwnedItem {
  definitionId: string;
  acquiredAtLevel: number;
}

export const MAX_PERMANENT_SLOTS = 5;
export const MAX_CONSUMABLE_SLOTS = 3;

export const ITEM_CATALOG: ItemDefinition[] = [
  {
    id: 'hollow-points',
    name: 'Hollow Points',
    description: 'One shot. Maximum impact.',
    category: 'multiplier',
    duration: 'permanent',
    cost: 800,
    effect: { conditionalMult: { condition: 'cleanKill', value: 0.5 } },
    icon: 'item-hollow-points',
  },
  {
    id: 'blood-money',
    name: 'Blood Money',
    description: 'Every job pays a little better when you know the right people.',
    category: 'multiplier',
    duration: 'permanent',
    cost: 600,
    effect: { flatMult: 0.3 },
    icon: 'item-blood-money',
  },
  {
    id: 'the-vulture',
    name: 'The Vulture',
    description: 'More witnesses, more thrill, more pay.',
    category: 'multiplier',
    duration: 'permanent',
    cost: 1000,
    effect: { conditionalMult: { condition: 'crowdScale', value: 0.15 } },
    icon: 'item-the-vulture',
  },
  {
    id: 'double-tap',
    name: 'Double Tap',
    description: 'The first shot says hello. The second says goodbye.',
    category: 'multiplier',
    duration: 'permanent',
    cost: 700,
    effect: { conditionalMult: { condition: 'doubleShot', value: 1.0 } },
    icon: 'item-double-tap',
  },
  {
    id: 'adrenaline-rush',
    name: 'Adrenaline Rush',
    description: 'The clock is your best friend.',
    category: 'multiplier',
    duration: 'permanent',
    cost: 900,
    effect: { conditionalMult: { condition: 'speedKill', value: 0.5 } },
    icon: 'item-adrenaline-rush',
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: 'Perfection has a price. So does imperfection.',
    category: 'multiplier',
    duration: 'permanent',
    cost: 1500,
    effect: { conditionalMult: { condition: 'perfectLevel', value: 2.0 } },
    icon: 'item-perfectionist',
  },
  {
    id: 'extended-mag',
    name: 'Extended Mag',
    description: 'More lead, more chances.',
    category: 'resource',
    duration: 'permanent',
    cost: 500,
    effect: { extraBullets: 2 },
    icon: 'item-extended-mag',
  },
  {
    id: 'extra-contracts',
    name: 'Extra Contracts',
    description: "There's always one more name on the list.",
    category: 'resource',
    duration: 'permanent',
    cost: 1200,
    effect: { extraBounties: 1 },
    icon: 'item-extra-contracts',
  },
  {
    id: 'bulk-order',
    name: 'Bulk Order',
    description: 'When it rains, it pours.',
    category: 'resource',
    duration: 'permanent',
    cost: 2500,
    effect: { extraBounties: 2 },
    icon: 'item-bulk-order',
  },
  {
    id: 'second-wind',
    name: 'Second Wind',
    description: 'Everyone deserves a second chance. Even you.',
    category: 'resource',
    duration: 'permanent',
    cost: 1000,
    effect: { retryOnFail: true },
    icon: 'item-second-wind',
  },
  {
    id: 'steady-hands',
    name: 'Steady Hands',
    description: 'Like a surgeon with a rifle.',
    category: 'scope',
    duration: 'permanent',
    cost: 600,
    effect: { swayReduction: 0.3 },
    icon: 'item-steady-hands',
  },
  {
    id: 'iron-lungs',
    name: 'Iron Lungs',
    description: 'Inhale. Hold. Forever.',
    category: 'scope',
    duration: 'permanent',
    cost: 700,
    effect: { breathDuration: 5 },
    icon: 'item-iron-lungs',
  },
  {
    id: 'eagle-eye',
    name: 'Eagle Eye',
    description: 'See the sweat on their brow.',
    category: 'scope',
    duration: 'permanent',
    cost: 800,
    effect: { maxZoom: 3 },
    icon: 'item-eagle-eye',
  },
  {
    id: 'quick-draw',
    name: 'Quick Draw',
    description: 'Time is money. Speed is survival.',
    category: 'scope',
    duration: 'permanent',
    cost: 400,
    effect: { scopeSpeedMult: 1.5 },
    icon: 'item-quick-draw',
  },
  {
    id: 'offshore-account',
    name: 'Offshore Account',
    description: "The taxman can't find what doesn't exist.",
    category: 'score',
    duration: 'permanent',
    cost: 1000,
    effect: { baseCashMult: 0.25 },
    icon: 'item-offshore-account',
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Fast and lethal.',
    category: 'score',
    duration: 'permanent',
    cost: 600,
    effect: { speedBonusMult: 0.5 },
    icon: 'item-speed-demon',
  },
  {
    id: 'headhunter',
    name: 'Headhunter',
    description: 'Every head has a price.',
    category: 'score',
    duration: 'permanent',
    cost: 800,
    effect: { flatCashBonus: 500 },
    icon: 'item-headhunter',
  },
  {
    id: 'streak-bonus',
    name: 'Streak Bonus',
    description: 'Momentum is everything.',
    category: 'score',
    duration: 'permanent',
    cost: 900,
    effect: { conditionalMult: { condition: 'streak', value: 0.2 } },
    icon: 'item-streak-bonus',
  },
  {
    id: 'ammo-crate',
    name: 'Ammo Crate',
    description: 'Special delivery.',
    category: 'consumable',
    duration: 'consumable',
    cost: 200,
    effect: { tempBullets: 3 },
    icon: 'item-ammo-crate',
  },
  {
    id: 'intel-package',
    name: 'Intel Package',
    description: 'A friend on the inside.',
    category: 'consumable',
    duration: 'consumable',
    cost: 300,
    effect: { targetHighlight: 5 },
    icon: 'item-intel-package',
  },
  {
    id: 'time-freeze',
    name: 'Time Freeze',
    description: 'Bought yourself some time.',
    category: 'consumable',
    duration: 'consumable',
    cost: 250,
    effect: { tempTime: 30 },
    icon: 'item-time-freeze',
  },
  {
    id: 'score-boost',
    name: 'Score Boost',
    description: 'One-time deal. Make it count.',
    category: 'consumable',
    duration: 'consumable',
    cost: 500,
    effect: { tempMult: 1.0 },
    icon: 'item-score-boost',
  },
  {
    id: 'reroll',
    name: 'Reroll',
    description: "Let's see what else you've got.",
    category: 'consumable',
    duration: 'consumable',
    cost: 100,
    effect: { shopReroll: true },
    icon: 'item-reroll',
  },
];

export function getItemDefinition(id: string): ItemDefinition | undefined {
  return ITEM_CATALOG.find((item) => item.id === id);
}

export function getItemsByCategory(category: ItemCategory): ItemDefinition[] {
  return ITEM_CATALOG.filter((item) => item.category === category);
}

export function getPermanentItems(): ItemDefinition[] {
  return ITEM_CATALOG.filter((item) => item.duration === 'permanent');
}

export function getConsumableItems(): ItemDefinition[] {
  return ITEM_CATALOG.filter((item) => item.duration === 'consumable');
}

export function canAddPermanentItem(owned: OwnedItem[], maxSlots?: number): boolean {
  const permanentCount = owned.filter((o) => {
    const def = getItemDefinition(o.definitionId);
    return def?.duration === 'permanent';
  }).length;
  return permanentCount < (maxSlots ?? MAX_PERMANENT_SLOTS);
}

export function canAddConsumable(owned: OwnedItem[]): boolean {
  const consumableCount = owned.filter((o) => {
    const def = getItemDefinition(o.definitionId);
    return def?.duration === 'consumable';
  }).length;
  return consumableCount < MAX_CONSUMABLE_SLOTS;
}

export function getOwnedPermanentItems(owned: OwnedItem[]): ItemDefinition[] {
  return owned
    .map((o) => getItemDefinition(o.definitionId))
    .filter((def): def is ItemDefinition => def !== undefined && def.duration === 'permanent');
}

export function getOwnedConsumables(owned: OwnedItem[]): ItemDefinition[] {
  return owned
    .map((o) => getItemDefinition(o.definitionId))
    .filter((def): def is ItemDefinition => def !== undefined && def.duration === 'consumable');
}

export function generateShopOfferings(level: number, owned: OwnedItem[], count: number = 4): ItemDefinition[] {
  const ownedIds = new Set(owned.map((o) => o.definitionId));
  const available = ITEM_CATALOG.filter((item) => {
    if (item.id === 'reroll') return false;
    if (item.duration === 'permanent' && ownedIds.has(item.id)) return false;
    return true;
  });

  const weighted = available.map((item) => {
    let weight = 1;
    if (level >= 5 && item.cost >= 1000) weight += 1;
    if (level <= 3 && item.cost <= 600) weight += 1;
    if (item.duration === 'consumable') weight += 0.5;
    return { item, weight };
  });

  const selected: ItemDefinition[] = [];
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
    selected.push(pool[idx].item);
    pool.splice(idx, 1);
  }

  return selected;
}

export function getSellPrice(item: ItemDefinition): number {
  return Math.floor(item.cost * 0.5);
}

export interface StatTag {
  label: string;
  value: string;
  type: 'mult' | 'add' | 'base' | 'special';
}

const CONDITION_LABELS: Record<string, string> = {
  cleanKill: 'Clean Kill',
  doubleShot: 'Double Tap',
  speedKill: 'Speed Kill',
  perfectLevel: 'Perfect Level',
  streak: 'Per Streak',
  crowdScale: 'Per Crowd',
};

export function getItemStatTags(effect: ItemEffect): StatTag[] {
  const tags: StatTag[] = [];

  if (effect.flatMult !== undefined) {
    tags.push({ label: 'MULT', value: `+${effect.flatMult}x`, type: 'mult' });
  }
  if (effect.conditionalMult) {
    const condLabel = CONDITION_LABELS[effect.conditionalMult.condition] ?? effect.conditionalMult.condition;
    tags.push({ label: condLabel, value: `+${effect.conditionalMult.value}x`, type: 'mult' });
  }
  if (effect.extraBullets !== undefined) {
    tags.push({ label: 'BULLETS', value: `+${effect.extraBullets}`, type: 'add' });
  }
  if (effect.extraBounties !== undefined) {
    tags.push({ label: 'BOUNTIES', value: `+${effect.extraBounties}`, type: 'add' });
  }
  if (effect.swayReduction !== undefined) {
    tags.push({ label: 'SWAY', value: `-${Math.round(effect.swayReduction * 100)}%`, type: 'base' });
  }
  if (effect.breathDuration !== undefined) {
    tags.push({ label: 'BREATH', value: `${effect.breathDuration}s`, type: 'base' });
  }
  if (effect.maxZoom !== undefined) {
    tags.push({ label: 'ZOOM', value: `${effect.maxZoom}x`, type: 'base' });
  }
  if (effect.scopeSpeedMult !== undefined) {
    tags.push({ label: 'SCOPE SPD', value: `${effect.scopeSpeedMult}x`, type: 'base' });
  }
  if (effect.baseCashMult !== undefined) {
    tags.push({ label: 'BASE $', value: `+${Math.round(effect.baseCashMult * 100)}%`, type: 'mult' });
  }
  if (effect.flatCashBonus !== undefined) {
    tags.push({ label: 'BONUS $', value: `+$${effect.flatCashBonus}`, type: 'add' });
  }
  if (effect.speedBonusMult !== undefined) {
    tags.push({ label: 'SPEED $', value: `+${Math.round(effect.speedBonusMult * 100)}%`, type: 'mult' });
  }
  if (effect.tempMult !== undefined) {
    tags.push({ label: '1x MULT', value: `+${effect.tempMult}x`, type: 'mult' });
  }
  if (effect.tempBullets !== undefined) {
    tags.push({ label: '1x AMMO', value: `+${effect.tempBullets}`, type: 'add' });
  }
  if (effect.tempTime !== undefined) {
    tags.push({ label: '1x TIME', value: `+${effect.tempTime}s`, type: 'add' });
  }
  if (effect.targetHighlight !== undefined) {
    tags.push({ label: 'HIGHLIGHT', value: `${effect.targetHighlight}s`, type: 'special' });
  }
  if (effect.retryOnFail) {
    tags.push({ label: 'RETRY', value: '1x', type: 'special' });
  }
  if (effect.shopReroll) {
    tags.push({ label: 'REROLL', value: 'Shop', type: 'special' });
  }

  return tags;
}

export function getTotalExtraBullets(owned: OwnedItem[]): number {
  return getOwnedPermanentItems(owned).reduce((sum, item) => sum + (item.effect.extraBullets ?? 0), 0);
}

export function getTotalExtraBounties(owned: OwnedItem[]): number {
  return getOwnedPermanentItems(owned).reduce((sum, item) => sum + (item.effect.extraBounties ?? 0), 0);
}

export function getSwayMultiplier(owned: OwnedItem[]): number {
  const reduction = getOwnedPermanentItems(owned).reduce((sum, item) => sum + (item.effect.swayReduction ?? 0), 0);
  return Math.max(0.1, 1 - reduction);
}

export function getBreathHoldDuration(owned: OwnedItem[]): number {
  const items = getOwnedPermanentItems(owned);
  const ironLungs = items.find((item) => item.effect.breathDuration !== undefined);
  return ironLungs?.effect.breathDuration ?? 3;
}

export function getMaxZoomLevel(owned: OwnedItem[]): number {
  const items = getOwnedPermanentItems(owned);
  const eagleEye = items.find((item) => item.effect.maxZoom !== undefined);
  return eagleEye?.effect.maxZoom ?? 2;
}

export function getScopeSpeedMultiplier(owned: OwnedItem[]): number {
  return getOwnedPermanentItems(owned).reduce((mult, item) => mult * (item.effect.scopeSpeedMult ?? 1), 1);
}

export function hasRetryAbility(owned: OwnedItem[]): boolean {
  return getOwnedPermanentItems(owned).some((item) => item.effect.retryOnFail === true);
}
