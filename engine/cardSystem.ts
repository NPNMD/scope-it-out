export type CardType = 'weaponMod' | 'intel' | 'contract' | 'dossier' | 'gunsmith';

export interface WeaponModEffect {
  flatMult?: number;
  xMult?: number;
  conditionalMult?: {
    condition: 'cleanKill' | 'speedKill' | 'efficiency' | 'noCollateral' | 'lastSecond' | 'underPressure' | 'fullAccuracy' | 'streakKill';
    value: number;
  };
  noCollateralDouble?: boolean;
  swayReduction?: number;
  swayIncrease?: number;
  maxZoomBonus?: number;
  targetHighlight?: number;
  baseCashBonus?: number;
  levelScaling?: number;
  modSynergy?: number;
  crowdScaling?: number;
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

export const MAX_WEAPON_MOD_SLOTS = 5;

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
  {
    id: 'mod-hollow-point',
    name: 'Hollow Points',
    description: 'Maximum terminal impact.',
    cardType: 'weaponMod',
    cost: 400,
    effect: { flatMult: 0.15 },
    icon: 'mod-hollow-point',
    rarity: 'common',
  },
  {
    id: 'mod-bipod',
    name: 'Bipod',
    description: 'Plant it. Steady aim.',
    cardType: 'weaponMod',
    cost: 450,
    effect: { swayReduction: 0.15, flatMult: 0.1 },
    icon: 'mod-bipod',
    rarity: 'common',
  },
  {
    id: 'mod-flash-hider',
    name: 'Flash Hider',
    description: 'Muzzle flash is for amateurs.',
    cardType: 'weaponMod',
    cost: 500,
    effect: { conditionalMult: { condition: 'noCollateral', value: 0.2 } },
    icon: 'mod-flash-hider',
    rarity: 'common',
  },
  {
    id: 'mod-quick-spring',
    name: 'Quick-Draw Spring',
    description: 'Fast hands make fast kills.',
    cardType: 'weaponMod',
    cost: 500,
    effect: { conditionalMult: { condition: 'speedKill', value: 0.2 } },
    icon: 'mod-quick-spring',
    rarity: 'common',
  },
  {
    id: 'mod-iron-sights',
    name: 'Iron Sights',
    description: 'Old school. Still lethal.',
    cardType: 'weaponMod',
    cost: 350,
    effect: { flatMult: 0.1 },
    icon: 'mod-iron-sights',
    rarity: 'common',
  },
  {
    id: 'mod-rubber-grip',
    name: 'Rubber Grip',
    description: 'White-knuckle composure.',
    cardType: 'weaponMod',
    cost: 400,
    effect: { swayReduction: 0.2 },
    icon: 'mod-rubber-grip',
    rarity: 'common',
  },
  {
    id: 'mod-tracer-rounds',
    name: 'Tracer Rounds',
    description: 'Follow the light.',
    cardType: 'weaponMod',
    cost: 550,
    effect: { targetHighlight: 2 },
    icon: 'mod-tracer-rounds',
    rarity: 'common',
  },
  {
    id: 'mod-ext-magazine',
    name: 'Extended Magazine',
    description: 'More rounds. More chances.',
    cardType: 'weaponMod',
    cost: 400,
    effect: { flatMult: 0.1 },
    icon: 'mod-ext-magazine',
    rarity: 'common',
  },
  {
    id: 'mod-backup-sight',
    name: 'Backup Sight',
    description: 'Always have a Plan B.',
    cardType: 'weaponMod',
    cost: 500,
    effect: { conditionalMult: { condition: 'cleanKill', value: 0.15 } },
    icon: 'mod-backup-sight',
    rarity: 'common',
  },
  {
    id: 'mod-ap-rounds',
    name: 'AP Rounds',
    description: 'Armor means nothing.',
    cardType: 'weaponMod',
    cost: 1100,
    effect: { xMult: 1.3 },
    icon: 'mod-ap-rounds',
    rarity: 'uncommon',
  },
  {
    id: 'mod-incendiary',
    name: 'Incendiary Rounds',
    description: 'Watch them burn.',
    cardType: 'weaponMod',
    cost: 1000,
    effect: { xMult: 1.2 },
    icon: 'mod-incendiary',
    rarity: 'uncommon',
  },
  {
    id: 'mod-laser-sight',
    name: 'Laser Sight',
    description: 'The red dot seals their fate.',
    cardType: 'weaponMod',
    cost: 900,
    effect: { flatMult: 0.3, swayReduction: 0.1 },
    icon: 'mod-laser-sight',
    rarity: 'uncommon',
  },
  {
    id: 'mod-overclock',
    name: 'Overclocked Trigger',
    description: 'Dangerously responsive.',
    cardType: 'weaponMod',
    cost: 900,
    effect: { conditionalMult: { condition: 'speedKill', value: 0.4 } },
    icon: 'mod-overclock',
    rarity: 'uncommon',
  },
  {
    id: 'mod-carbon-stock',
    name: 'Carbon Fiber Stock',
    description: 'Engineered stillness.',
    cardType: 'weaponMod',
    cost: 850,
    effect: { swayReduction: 0.3, flatMult: 0.15 },
    icon: 'mod-carbon-stock',
    rarity: 'uncommon',
  },
  {
    id: 'mod-muzzle-brake',
    name: 'Muzzle Brake',
    description: 'Control the recoil. Control the kill.',
    cardType: 'weaponMod',
    cost: 800,
    effect: { conditionalMult: { condition: 'efficiency', value: 0.35 } },
    icon: 'mod-muzzle-brake',
    rarity: 'uncommon',
  },
  {
    id: 'mod-crowd-pleaser',
    name: 'Crowd Pleaser',
    description: 'The bigger the crowd, the bigger the payout.',
    cardType: 'weaponMod',
    cost: 950,
    effect: { crowdScaling: 0.01 },
    icon: 'mod-crowd-pleaser',
    rarity: 'uncommon',
  },
  {
    id: 'mod-depleted-uranium',
    name: 'Depleted Uranium',
    description: 'Dense. Devastating. Decisive.',
    cardType: 'weaponMod',
    cost: 1800,
    effect: { xMult: 1.5 },
    icon: 'mod-depleted-uranium',
    rarity: 'rare',
  },
  {
    id: 'mod-neural-link',
    name: 'Neural Link',
    description: 'Every mod amplifies the next.',
    cardType: 'weaponMod',
    cost: 1500,
    effect: { modSynergy: 0.2 },
    icon: 'mod-neural-link',
    rarity: 'rare',
  },
  {
    id: 'mod-quantum-scope',
    name: 'Quantum Scope',
    description: 'See across dimensions.',
    cardType: 'weaponMod',
    cost: 1600,
    effect: { maxZoomBonus: 2, targetHighlight: 4 },
    icon: 'mod-quantum-scope',
    rarity: 'rare',
  },
  {
    id: 'mod-chrono-barrel',
    name: 'Chrono Barrel',
    description: 'Time bends around the bullet.',
    cardType: 'weaponMod',
    cost: 1400,
    effect: { conditionalMult: { condition: 'speedKill', value: 0.6 }, flatMult: 0.2 },
    icon: 'mod-chrono-barrel',
    rarity: 'rare',
  },
  {
    id: 'mod-phase-ammo',
    name: 'Phase Ammo',
    description: 'Unstable. Unpredictable. Unstoppable.',
    cardType: 'weaponMod',
    cost: 1200,
    effect: { xMult: 2.0, swayIncrease: 0.3 },
    icon: 'mod-phase-ammo',
    rarity: 'rare',
  },
  {
    id: 'mod-nanite-rounds',
    name: 'Nanite Rounds',
    description: 'They learn. They adapt. They multiply.',
    cardType: 'weaponMod',
    cost: 1300,
    effect: { levelScaling: 0.08 },
    icon: 'mod-nanite-rounds',
    rarity: 'rare',
  },
];

export type PerformanceType = 'cleanKill' | 'speed' | 'noCollateral' | 'efficiency' | 'streak'
  | 'lastSecond' | 'fullAccuracy' | 'crowdWork' | 'perfectRound' | 'marathon'
  | 'survivalist' | 'headshot' | 'underPressure' | 'overkill' | 'longRange';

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
  performanceType: PerformanceType;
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
    baseBonusValues: [0.7, 1.0, 1.4, 1.9],
    icon: 'intel-clean-kill',
  },
  {
    id: 'intel-speed',
    name: 'Speed Intel',
    description: 'Time waits for no operative.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'speed',
    baseBonusValues: [0.5, 0.8, 1.2, 1.7],
    icon: 'intel-speed',
  },
  {
    id: 'intel-collateral',
    name: 'Collateral Intel',
    description: 'Know the crowd. Protect the crowd.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'noCollateral',
    baseBonusValues: [0.4, 0.7, 1.0, 1.4],
    icon: 'intel-collateral',
  },
  {
    id: 'intel-efficiency',
    name: 'Efficiency Intel',
    description: 'Fewer rounds. Greater impact.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'efficiency',
    baseBonusValues: [0.4, 0.7, 1.0, 1.4],
    icon: 'intel-efficiency',
  },
  {
    id: 'intel-streak',
    name: 'Streak Intel',
    description: 'Momentum is a weapon.',
    cardType: 'intel',
    cost: 700,
    performanceType: 'streak',
    baseBonusValues: [0.35, 0.5, 0.7, 1.0],
    icon: 'intel-streak',
  },
  {
    id: 'intel-clutch',
    name: 'Clutch Intel',
    description: 'Under the wire. Every time.',
    cardType: 'intel',
    cost: 600,
    performanceType: 'lastSecond',
    baseBonusValues: [0.5, 0.8, 1.2, 1.8],
    icon: 'intel-clutch',
  },
  {
    id: 'intel-precision',
    name: 'Precision Intel',
    description: 'Every bullet accounted for.',
    cardType: 'intel',
    cost: 650,
    performanceType: 'fullAccuracy',
    baseBonusValues: [0.4, 0.7, 1.1, 1.6],
    icon: 'intel-precision',
  },
  {
    id: 'intel-crowd',
    name: 'Crowd Intel',
    description: 'The denser the crowd, the harder they fall.',
    cardType: 'intel',
    cost: 550,
    performanceType: 'crowdWork',
    baseBonusValues: [0.25, 0.5, 0.8, 1.2],
    icon: 'intel-crowd',
  },
  {
    id: 'intel-perfect',
    name: 'Perfect Intel',
    description: 'Flawless execution deserves flawless reward.',
    cardType: 'intel',
    cost: 800,
    performanceType: 'perfectRound',
    baseBonusValues: [0.6, 1.0, 1.5, 2.2],
    icon: 'intel-perfect',
  },
  {
    id: 'intel-endurance',
    name: 'Endurance Intel',
    description: 'A killer who never stops.',
    cardType: 'intel',
    cost: 700,
    performanceType: 'marathon',
    baseBonusValues: [0.3, 0.5, 0.8, 1.2],
    icon: 'intel-endurance',
  },
  {
    id: 'intel-survival',
    name: 'Survival Intel',
    description: 'Patience is its own reward.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'survivalist',
    baseBonusValues: [0.3, 0.5, 0.8, 1.1],
    icon: 'intel-survival',
  },
  {
    id: 'intel-marksman',
    name: 'Marksmanship Intel',
    description: 'First shot. First kill.',
    cardType: 'intel',
    cost: 650,
    performanceType: 'headshot',
    baseBonusValues: [0.5, 0.8, 1.2, 1.7],
    icon: 'intel-marksman',
  },
  {
    id: 'intel-tactical',
    name: 'Tactical Intel',
    description: 'Grace under fire.',
    cardType: 'intel',
    cost: 600,
    performanceType: 'underPressure',
    baseBonusValues: [0.5, 0.9, 1.3, 1.9],
    icon: 'intel-tactical',
  },
  {
    id: 'intel-overkill',
    name: 'Overkill Intel',
    description: 'Surplus ammo? Surplus pay.',
    cardType: 'intel',
    cost: 500,
    performanceType: 'overkill',
    baseBonusValues: [0.2, 0.4, 0.7, 1.0],
    icon: 'intel-overkill',
  },
  {
    id: 'intel-overwatch',
    name: 'Overwatch Intel',
    description: 'Always watching. Always earning.',
    cardType: 'intel',
    cost: 750,
    performanceType: 'longRange',
    baseBonusValues: [0.15, 0.3, 0.5, 0.8],
    icon: 'intel-overwatch',
  },
];

export type ContractEffectType = 'highValue' | 'timePressure' | 'phantomRound' | 'markedMan' | 'doubleNothing' | 'ghostProtocol'
  | 'oneInChamber' | 'bulletFrenzy' | 'crowdedStreets' | 'headhunter' | 'silentOp'
  | 'cashInfusion' | 'veteranBonus' | 'adrenalineRush' | 'nightShift';

export interface ContractModifierDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'contract';
  cost: number;
  effectType: ContractEffectType;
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
  {
    id: 'contract-one-chamber',
    name: 'One In The Chamber',
    description: 'One bullet. One chance. Glory.',
    cardType: 'contract',
    cost: 200,
    effectType: 'oneInChamber',
    icon: 'contract-one-chamber',
    effectLabel: '1 bullet, +2.5x',
  },
  {
    id: 'contract-bullet-frenzy',
    name: 'Bullet Frenzy',
    description: 'Spray and pray? More like spray and pay.',
    cardType: 'contract',
    cost: 250,
    effectType: 'bulletFrenzy',
    icon: 'contract-bullet-frenzy',
    effectLabel: '+3 bullets, -0.3x',
  },
  {
    id: 'contract-crowded-streets',
    name: 'Crowded Streets',
    description: 'More witnesses. More glory.',
    cardType: 'contract',
    cost: 400,
    effectType: 'crowdedStreets',
    icon: 'contract-crowded-streets',
    effectLabel: 'Crowd bonus 2x',
  },
  {
    id: 'contract-headhunter',
    name: 'Headhunter Contract',
    description: 'Triple bounty. Triple danger.',
    cardType: 'contract',
    cost: 500,
    effectType: 'headhunter',
    icon: 'contract-headhunter',
    effectLabel: '3x base cash',
  },
  {
    id: 'contract-silent-op',
    name: 'Silent Operation',
    description: 'Zero misses or zero payout.',
    cardType: 'contract',
    cost: 300,
    effectType: 'silentOp',
    icon: 'contract-silent-op',
    effectLabel: 'No miss → +2.0x',
  },
  {
    id: 'contract-cash-infusion',
    name: 'Cash Infusion',
    description: 'An anonymous donor believes in you.',
    cardType: 'contract',
    cost: 100,
    effectType: 'cashInfusion',
    icon: 'contract-cash-infusion',
    effectLabel: '+$500 flat cash',
  },
  {
    id: 'contract-veteran',
    name: 'Veteran Bonus',
    description: 'Experience pays dividends.',
    cardType: 'contract',
    cost: 350,
    effectType: 'veteranBonus',
    icon: 'contract-veteran',
    effectLabel: '+0.15x per level',
  },
  {
    id: 'contract-adrenaline',
    name: 'Adrenaline Rush',
    description: 'Twenty seconds of pure chaos.',
    cardType: 'contract',
    cost: 300,
    effectType: 'adrenalineRush',
    icon: 'contract-adrenaline',
    effectLabel: '20s limit, +1.0x',
  },
  {
    id: 'contract-night-shift',
    name: 'Night Shift',
    description: 'Darkness brings opportunity.',
    cardType: 'contract',
    cost: 350,
    effectType: 'nightShift',
    icon: 'contract-night-shift',
    effectLabel: '+0.5x flat mult',
  },
];

export type DossierEffectType = 'doubleAgent' | 'burnNotice' | 'deepCover' | 'bloodOath' | 'insideJob'
  | 'weaponMaster' | 'armsDealer' | 'assassinCreed' | 'lastResort' | 'masterPlan'
  | 'cleanSlate' | 'overwatchDossier' | 'doubleTap' | 'safeHouse' | 'extraction';

export interface DossierDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'dossier';
  cost: number;
  effectType: DossierEffectType;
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
  {
    id: 'dossier-weapon-master',
    name: 'Weapon Master',
    description: 'More attachments. More devastation.',
    cardType: 'dossier',
    cost: 2000,
    effectType: 'weaponMaster',
    icon: 'dossier-weapon-master',
    effectLabel: '+1 mod slot',
  },
  {
    id: 'dossier-arms-dealer',
    name: 'Arms Dealer',
    description: 'A briefcase full of unmarked bills.',
    cardType: 'dossier',
    cost: 500,
    effectType: 'armsDealer',
    icon: 'dossier-arms-dealer',
    effectLabel: '+$2000 cash',
  },
  {
    id: 'dossier-assassin-creed',
    name: 'Assassins Creed',
    description: 'The old ways. The lethal ways.',
    cardType: 'dossier',
    cost: 1500,
    effectType: 'assassinCreed',
    icon: 'dossier-assassin-creed',
    effectLabel: 'Clean kills +0.5x perm',
  },
  {
    id: 'dossier-last-resort',
    name: 'Last Resort',
    description: 'Burn your savings. Gain unstoppable power.',
    cardType: 'dossier',
    cost: 200,
    effectType: 'lastResort',
    icon: 'dossier-last-resort',
    effectLabel: '-50% cash, +1.5x xMult',
  },
  {
    id: 'dossier-master-plan',
    name: 'Master Plan',
    description: 'Months of planning. One perfect moment.',
    cardType: 'dossier',
    cost: 1200,
    effectType: 'masterPlan',
    icon: 'dossier-master-plan',
    effectLabel: '-50% threshold',
  },
  {
    id: 'dossier-clean-slate',
    name: 'Clean Slate',
    description: 'All debts settled. Fresh start.',
    cardType: 'dossier',
    cost: 600,
    effectType: 'cleanSlate',
    icon: 'dossier-clean-slate',
    effectLabel: 'Reset negatives, +$1000',
  },
  {
    id: 'dossier-overwatch',
    name: 'Overwatch',
    description: 'Eyes in the sky. Permanently.',
    cardType: 'dossier',
    cost: 1400,
    effectType: 'overwatchDossier',
    icon: 'dossier-overwatch',
    effectLabel: '+3s highlight perm',
  },
  {
    id: 'dossier-double-tap',
    name: 'Double Tap',
    description: 'Your best mod works twice as hard.',
    cardType: 'dossier',
    cost: 1600,
    effectType: 'doubleTap',
    icon: 'dossier-double-tap',
    effectLabel: 'Best mod effect 2x',
  },
  {
    id: 'dossier-safe-house',
    name: 'Safe House',
    description: 'A warm bed and cold cash after every job.',
    cardType: 'dossier',
    cost: 1000,
    effectType: 'safeHouse',
    icon: 'dossier-safe-house',
    effectLabel: '+$300 per bounty perm',
  },
  {
    id: 'dossier-extraction',
    name: 'Extraction',
    description: 'Skip the hard part. Keep the spoils.',
    cardType: 'dossier',
    cost: 1800,
    effectType: 'extraction',
    icon: 'dossier-extraction',
    effectLabel: 'Auto-complete 1 bounty',
  },
];

import { WeaponPartType, WEAPON_PART_TYPES, MAX_PART_LEVEL } from './weaponParts';

export interface GunsmithCardDefinition {
  id: string;
  name: string;
  description: string;
  cardType: 'gunsmith';
  cost: number;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare';
  effect: {
    partType?: WeaponPartType;
    levels: number;
    allParts?: boolean;
    randomPart?: boolean;
  };
  effectLabel: string;
}

export const GUNSMITH_CARD_CATALOG: GunsmithCardDefinition[] = [
  {
    id: 'gunsmith-scope-calibration',
    name: 'Scope Calibration',
    description: 'Fine-tune your optics for sharper sight.',
    cardType: 'gunsmith',
    cost: 400,
    icon: 'gunsmith-scope-calibration',
    rarity: 'common',
    effect: { partType: 'scope', levels: 1 },
    effectLabel: '+1 Scope',
  },
  {
    id: 'gunsmith-stock-reinforcement',
    name: 'Stock Reinforcement',
    description: 'Reinforce the stock for steadier aim.',
    cardType: 'gunsmith',
    cost: 350,
    icon: 'gunsmith-stock-reinforcement',
    rarity: 'common',
    effect: { partType: 'stock', levels: 1 },
    effectLabel: '+1 Stock',
  },
  {
    id: 'gunsmith-barrel-rifling',
    name: 'Barrel Rifling',
    description: 'Precision-cut grooves for lethal accuracy.',
    cardType: 'gunsmith',
    cost: 450,
    icon: 'gunsmith-barrel-rifling',
    rarity: 'common',
    effect: { partType: 'barrel', levels: 1 },
    effectLabel: '+1 Barrel',
  },
  {
    id: 'gunsmith-grip-wrap',
    name: 'Grip Wrap',
    description: 'Tactical wrapping for iron control.',
    cardType: 'gunsmith',
    cost: 350,
    icon: 'gunsmith-grip-wrap',
    rarity: 'common',
    effect: { partType: 'grip', levels: 1 },
    effectLabel: '+1 Grip',
  },
  {
    id: 'gunsmith-mag-extension',
    name: 'Mag Extension',
    description: 'More rounds in the chamber.',
    cardType: 'gunsmith',
    cost: 300,
    icon: 'gunsmith-mag-extension',
    rarity: 'common',
    effect: { partType: 'magazine', levels: 1 },
    effectLabel: '+1 Magazine',
  },
  {
    id: 'gunsmith-precision-toolkit',
    name: 'Precision Toolkit',
    description: 'Upgrade a random component. Cheap thrills.',
    cardType: 'gunsmith',
    cost: 200,
    icon: 'gunsmith-precision-toolkit',
    rarity: 'common',
    effect: { randomPart: true, levels: 1 },
    effectLabel: '+1 Random Part',
  },
  {
    id: 'gunsmith-master-gunsmith',
    name: 'Master Gunsmith',
    description: 'A true artisan upgrades everything.',
    cardType: 'gunsmith',
    cost: 1500,
    icon: 'gunsmith-master-gunsmith',
    rarity: 'rare',
    effect: { allParts: true, levels: 1 },
    effectLabel: '+1 All Parts',
  },
  {
    id: 'gunsmith-scope-overhaul',
    name: 'Scope Overhaul',
    description: 'Military-grade lens replacement.',
    cardType: 'gunsmith',
    cost: 800,
    icon: 'gunsmith-scope-overhaul',
    rarity: 'rare',
    effect: { partType: 'scope', levels: 2 },
    effectLabel: '+2 Scope',
  },
  {
    id: 'gunsmith-full-stock-kit',
    name: 'Full Stock Kit',
    description: 'Complete stock overhaul. Rock solid.',
    cardType: 'gunsmith',
    cost: 700,
    icon: 'gunsmith-full-stock-kit',
    rarity: 'rare',
    effect: { partType: 'stock', levels: 2 },
    effectLabel: '+2 Stock',
  },
  {
    id: 'gunsmith-competition-barrel',
    name: 'Competition Barrel',
    description: 'Tournament-grade precision engineering.',
    cardType: 'gunsmith',
    cost: 900,
    icon: 'gunsmith-competition-barrel',
    rarity: 'rare',
    effect: { partType: 'barrel', levels: 2 },
    effectLabel: '+2 Barrel',
  },
];

export type AnyCardDefinition = WeaponModDefinition | IntelCardDefinition | ContractModifierDefinition | DossierDefinition | GunsmithCardDefinition;

export const ALL_CARDS: AnyCardDefinition[] = [
  ...WEAPON_MOD_CATALOG,
  ...INTEL_CARD_CATALOG,
  ...CONTRACT_MODIFIER_CATALOG,
  ...DOSSIER_CATALOG,
  ...GUNSMITH_CARD_CATALOG,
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

const PERFORMANCE_DEFAULTS: Record<string, number> = {
  cleanKill: 0.5,
  speed: 0.3,
  noCollateral: 0.2,
  efficiency: 0.2,
  streak: 0.2,
  lastSecond: 0.3,
  fullAccuracy: 0.3,
  crowdWork: 0.15,
  perfectRound: 0.4,
  marathon: 0.2,
  survivalist: 0.2,
  headshot: 0.4,
  underPressure: 0.4,
  overkill: 0.15,
  longRange: 0.1,
};

const PERFORMANCE_INTEL_MAP: Record<string, string> = {
  cleanKill: 'intel-clean-kill',
  speed: 'intel-speed',
  noCollateral: 'intel-collateral',
  efficiency: 'intel-efficiency',
  streak: 'intel-streak',
  lastSecond: 'intel-clutch',
  fullAccuracy: 'intel-precision',
  crowdWork: 'intel-crowd',
  perfectRound: 'intel-perfect',
  marathon: 'intel-endurance',
  survivalist: 'intel-survival',
  headshot: 'intel-marksman',
  underPressure: 'intel-tactical',
  overkill: 'intel-overkill',
  longRange: 'intel-overwatch',
};

export function getPerformanceBonusWithIntel(
  performanceType: PerformanceType,
  intelLevels: Record<string, number>
): number {
  const defaultVal = PERFORMANCE_DEFAULTS[performanceType] ?? 0;
  const intelId = PERFORMANCE_INTEL_MAP[performanceType];
  if (!intelId) return defaultVal;

  const level = intelLevels[intelId] ?? 0;
  if (level === 0) return defaultVal;

  const intel = getIntelDefinition(intelId);
  if (!intel) return defaultVal;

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

export function generateIntelOfferings(level: number, intelLevels: Record<string, number>, count: number = 2): IntelCardDefinition[] {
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
    if (level >= 4 && (contract.effectType === 'doubleNothing' || contract.effectType === 'oneInChamber')) weight += 1;
    if (level <= 2 && (contract.effectType === 'highValue' || contract.effectType === 'cashInfusion')) weight += 1;
    if (level >= 5 && contract.effectType === 'headhunter') weight += 1;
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
  const chance = level >= 5 ? 0.3 : level >= 3 ? 0.2 : 0.1;
  if (Math.random() > chance) return null;

  const idx = Math.floor(Math.random() * DOSSIER_CATALOG.length);
  return DOSSIER_CATALOG[idx];
}

export function getModSellPrice(mod: WeaponModDefinition): number {
  return Math.floor(mod.cost * 0.5);
}

export function getGunsmithDefinition(id: string): GunsmithCardDefinition | undefined {
  return GUNSMITH_CARD_CATALOG.find((g) => g.id === id);
}

export function generateGunsmithOfferings(
  level: number,
  weaponParts: Record<string, Record<WeaponPartType, number>>,
  weaponId: string,
  count: number = 2
): GunsmithCardDefinition[] {
  const parts = weaponParts[weaponId] ?? { scope: 0, stock: 0, barrel: 0, grip: 0, magazine: 0 };

  const available = GUNSMITH_CARD_CATALOG.filter((card) => {
    if (card.effect.allParts) {
      return WEAPON_PART_TYPES.some(pt => parts[pt] < MAX_PART_LEVEL);
    }
    if (card.effect.randomPart) {
      return WEAPON_PART_TYPES.some(pt => parts[pt] < MAX_PART_LEVEL);
    }
    if (card.effect.partType) {
      return parts[card.effect.partType] + card.effect.levels <= MAX_PART_LEVEL;
    }
    return true;
  });

  if (available.length === 0) return [];

  const weighted = available.map((card) => {
    let weight = 1;
    if (card.rarity === 'common') weight += 1.5;
    if (card.rarity === 'rare' && level >= 4) weight += 1;
    if (card.rarity === 'rare' && level < 4) weight *= 0.3;
    return { card, weight };
  });

  const selected: GunsmithCardDefinition[] = [];
  const pool = [...weighted];

  while (selected.length < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * totalWeight;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].weight;
      if (roll <= 0) { idx = i; break; }
    }
    selected.push(pool[idx].card);
    pool.splice(idx, 1);
  }

  return selected;
}

export const CARD_TYPE_COLORS: Record<CardType, string> = {
  weaponMod: '#E8921E',
  intel: '#2E9AFE',
  contract: '#9B59B6',
  dossier: '#F1C40F',
  gunsmith: '#2ECC71',
};

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  weaponMod: 'WEAPON MOD',
  intel: 'INTEL',
  contract: 'CONTRACT',
  dossier: 'DOSSIER',
  gunsmith: 'GUNSMITH',
};

export const RARITY_COLORS: Record<string, string> = {
  common: '#AAAAAA',
  uncommon: '#44AAFF',
  rare: '#FF8844',
};
