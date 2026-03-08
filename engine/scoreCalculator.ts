import {
  OwnedItem,
  getOwnedPermanentItems,
  getOwnedConsumables,
  getItemDefinition,
} from './itemSystem';
import {
  getModDefinition,
  getPerformanceBonusWithIntel,
  getContractDefinition,
} from './cardSystem';

export interface BountyPerformance {
  targetKilled: boolean;
  shotsFired: number;
  civiliansKilled: number;
  timeElapsed: number;
  timeLimit: number;
  crowdDensity: number;
  consecutiveKills: number;
}

export interface ScoreBreakdown {
  baseCash: number;
  adjustedBaseCash: number;
  flatCashBonus: number;
  performanceMult: number;
  itemMult: number;
  consumableMult: number;
  totalMult: number;
  bountyScore: number;
  bonuses: string[];
}

export function calculateBountyScore(
  baseCash: number,
  performance: BountyPerformance,
  ownedItems: OwnedItem[],
  activeConsumableIds: string[],
  equippedMods: string[] = [],
  intelLevels: Record<string, number> = {},
  activeContracts: string[] = [],
  dossierFlatMult: number = 0
): ScoreBreakdown {
  const bonuses: string[] = [];

  if (!performance.targetKilled) {
    const hasDoubleNothing = activeContracts.includes('contract-double-nothing');
    return {
      baseCash,
      adjustedBaseCash: 0,
      flatCashBonus: 0,
      performanceMult: 0,
      itemMult: 0,
      consumableMult: 0,
      totalMult: 0,
      bountyScore: 0,
      bonuses: [hasDoubleNothing ? 'Double or Nothing: LOST' : 'Target escaped'],
    };
  }

  const permanentItems = getOwnedPermanentItems(ownedItems);

  let adjustedBaseCash = baseCash;
  let flatCashBonus = 0;

  const hasHighValue = activeContracts.includes('contract-high-value');
  if (hasHighValue) {
    adjustedBaseCash *= 2;
    bonuses.push('High Value Target: 2x base');
  }

  for (const item of permanentItems) {
    if (item.effect.baseCashMult) {
      adjustedBaseCash = Math.floor(adjustedBaseCash * (1 + item.effect.baseCashMult));
      bonuses.push(`${item.name}: +${Math.round(item.effect.baseCashMult * 100)}% base`);
    }
    if (item.effect.flatCashBonus) {
      flatCashBonus += item.effect.flatCashBonus;
      bonuses.push(`${item.name}: +$${item.effect.flatCashBonus}`);
    }
  }

  let performanceMult = 0;

  const isCleanKill = performance.shotsFired === 1;
  const cleanKillBonus = getPerformanceBonusWithIntel('cleanKill', intelLevels);
  if (isCleanKill) {
    performanceMult += cleanKillBonus;
    bonuses.push(`Clean Kill: +${cleanKillBonus.toFixed(1)}x`);
  }

  const timeRatio = performance.timeElapsed / performance.timeLimit;
  const speedBonus = getPerformanceBonusWithIntel('speed', intelLevels);
  if (timeRatio < 0.3) {
    let speedValue = speedBonus;
    const speedDemonItem = permanentItems.find((i) => i.effect.speedBonusMult !== undefined);
    if (speedDemonItem) {
      speedValue *= 1 + (speedDemonItem.effect.speedBonusMult ?? 0);
      bonuses.push(`${speedDemonItem.name}: speed bonus enhanced`);
    }
    performanceMult += speedValue;
    bonuses.push(`Speed Bonus: +${speedValue.toFixed(1)}x`);
  }

  const noCollateralBonus = getPerformanceBonusWithIntel('noCollateral', intelLevels);
  const hasGhostProtocol = activeContracts.includes('contract-ghost-protocol');
  if (performance.civiliansKilled === 0 || hasGhostProtocol) {
    let collateralValue = noCollateralBonus;
    const hasSuppressor = equippedMods.some(m => {
      const mod = getModDefinition(m);
      return mod?.effect.noCollateralDouble;
    });
    if (hasSuppressor) {
      collateralValue *= 2;
      bonuses.push('Suppressor: no collateral doubled');
    }
    performanceMult += collateralValue;
    bonuses.push(`No Collateral: +${collateralValue.toFixed(1)}x`);
    if (hasGhostProtocol && performance.civiliansKilled > 0) {
      bonuses.push('Ghost Protocol: collateral ignored');
    }
  }

  const efficiencyBonus = getPerformanceBonusWithIntel('efficiency', intelLevels);
  if (performance.shotsFired <= 2) {
    performanceMult += efficiencyBonus;
    bonuses.push(`Efficiency: +${efficiencyBonus.toFixed(1)}x`);
  }

  const hasTimePressure = activeContracts.includes('contract-time-pressure');
  if (hasTimePressure) {
    performanceMult += 1.5;
    bonuses.push('Time Pressure: +1.5x');
  }

  let itemMult = 0;

  for (const item of permanentItems) {
    if (item.effect.flatMult) {
      itemMult += item.effect.flatMult;
      bonuses.push(`${item.name}: +${item.effect.flatMult}x`);
    }

    if (item.effect.conditionalMult) {
      const { condition, value } = item.effect.conditionalMult;

      switch (condition) {
        case 'cleanKill':
          if (isCleanKill) {
            itemMult += value;
            bonuses.push(`${item.name}: +${value}x (clean kill)`);
          }
          break;
        case 'doubleShot':
          if (performance.shotsFired === 2) {
            itemMult += value;
            bonuses.push(`${item.name}: +${value}x (double tap)`);
          }
          break;
        case 'speedKill':
          if (performance.timeElapsed < 20) {
            itemMult += value;
            bonuses.push(`${item.name}: +${value}x (speed kill)`);
          }
          break;
        case 'crowdScale': {
          const crowdMult = (performance.crowdDensity / 100) * value;
          itemMult += crowdMult;
          bonuses.push(`${item.name}: +${crowdMult.toFixed(2)}x (crowd)`);
          break;
        }
        case 'streak':
          if (performance.consecutiveKills > 0) {
            const streakBonus = getPerformanceBonusWithIntel('streak', intelLevels);
            const streakMult = performance.consecutiveKills * streakBonus;
            itemMult += streakMult;
            bonuses.push(`${item.name}: +${streakMult.toFixed(1)}x (${performance.consecutiveKills} streak)`);
          }
          break;
        case 'perfectLevel':
          break;
      }
    }
  }

  let modMult = 0;
  for (const modId of equippedMods) {
    const mod = getModDefinition(modId);
    if (!mod) continue;

    if (mod.effect.flatMult) {
      modMult += mod.effect.flatMult;
      bonuses.push(`${mod.name}: +${mod.effect.flatMult}x`);
    }

    if (mod.effect.conditionalMult) {
      const { condition, value } = mod.effect.conditionalMult;
      switch (condition) {
        case 'cleanKill':
          if (isCleanKill) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (clean kill)`);
          }
          break;
        case 'speedKill':
          if (performance.timeElapsed < 20) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (speed kill)`);
          }
          break;
        case 'efficiency':
          if (performance.shotsFired <= 2) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (efficiency)`);
          }
          break;
        case 'noCollateral':
          break;
      }
    }
  }

  if (dossierFlatMult > 0) {
    modMult += dossierFlatMult;
    bonuses.push(`Dossier Power: +${dossierFlatMult.toFixed(1)}x`);
  }

  let consumableMult = 0;
  for (const consumableId of activeConsumableIds) {
    const def = getItemDefinition(consumableId);
    if (def?.effect.tempMult) {
      consumableMult += def.effect.tempMult;
      bonuses.push(`${def.name}: +${def.effect.tempMult}x (one-time)`);
    }
  }

  const totalMult = 1 + performanceMult + itemMult + modMult + consumableMult;
  let bountyScore = Math.floor((adjustedBaseCash + flatCashBonus) * totalMult);

  const hasDoubleNothing = activeContracts.includes('contract-double-nothing');
  if (hasDoubleNothing) {
    bountyScore *= 2;
    bonuses.push('Double or Nothing: 2x reward!');
  }

  return {
    baseCash,
    adjustedBaseCash,
    flatCashBonus,
    performanceMult,
    itemMult: itemMult + modMult,
    consumableMult,
    totalMult,
    bountyScore,
    bonuses,
  };
}

export function applyPerfectionistBonus(
  levelScoreBreakdowns: ScoreBreakdown[],
  ownedItems: OwnedItem[]
): { bonusMult: number; bonusScore: number } {
  const permanentItems = getOwnedPermanentItems(ownedItems);
  const perfectionist = permanentItems.find(
    (item) => item.effect.conditionalMult?.condition === 'perfectLevel'
  );

  if (!perfectionist) return { bonusMult: 0, bonusScore: 0 };

  const allClean = levelScoreBreakdowns.every((b) => b.bonuses.some((bonus) => bonus.includes('Clean Kill') || bonus.includes('Efficiency')));
  if (!allClean) return { bonusMult: 0, bonusScore: 0 };

  const totalBase = levelScoreBreakdowns.reduce((sum, b) => sum + b.adjustedBaseCash + b.flatCashBonus, 0);
  const bonusMult = perfectionist.effect.conditionalMult!.value;
  const bonusScore = Math.floor(totalBase * bonusMult);

  return { bonusMult, bonusScore };
}

export function calculateLevelScore(bountyScores: number[]): number {
  return bountyScores.reduce((sum, score) => sum + score, 0);
}

export function isThresholdMet(levelScore: number, threshold: number): boolean {
  return levelScore >= threshold;
}

export function calculateCashEarned(bountyScore: number): number {
  return bountyScore;
}

export interface ScoringPower {
  adjustedBaseCash: number;
  flatCashBonus: number;
  passiveMult: number;
  maxPerformanceMult: number;
  estimatedBountyScore: number;
  estimatedLevelScore: number;
  multSources: { name: string; value: string; type: 'flat' | 'conditional' | 'performance' | 'base' }[];
}

export function calculateScoringPower(
  baseCash: number,
  bountyCount: number,
  ownedItems: OwnedItem[],
  crowdDensity: number = 150
): ScoringPower {
  const permanentItems = getOwnedPermanentItems(ownedItems);
  const multSources: ScoringPower['multSources'] = [];

  let adjustedBaseCash = baseCash;
  let flatCashBonus = 0;

  for (const item of permanentItems) {
    if (item.effect.baseCashMult) {
      adjustedBaseCash = Math.floor(adjustedBaseCash * (1 + item.effect.baseCashMult));
      multSources.push({ name: item.name, value: `+${Math.round(item.effect.baseCashMult * 100)}% base`, type: 'base' });
    }
    if (item.effect.flatCashBonus) {
      flatCashBonus += item.effect.flatCashBonus;
      multSources.push({ name: item.name, value: `+$${item.effect.flatCashBonus}`, type: 'base' });
    }
  }

  let passiveMult = 0;

  for (const item of permanentItems) {
    if (item.effect.flatMult) {
      passiveMult += item.effect.flatMult;
      multSources.push({ name: item.name, value: `+${item.effect.flatMult}x`, type: 'flat' });
    }
    if (item.effect.conditionalMult) {
      const { condition, value } = item.effect.conditionalMult;
      switch (condition) {
        case 'crowdScale': {
          const crowdMult = (crowdDensity / 100) * value;
          passiveMult += crowdMult;
          multSources.push({ name: item.name, value: `+${crowdMult.toFixed(1)}x`, type: 'conditional' });
          break;
        }
        case 'cleanKill':
          multSources.push({ name: item.name, value: `+${value}x`, type: 'conditional' });
          break;
        case 'doubleShot':
          multSources.push({ name: item.name, value: `+${value}x`, type: 'conditional' });
          break;
        case 'speedKill':
          multSources.push({ name: item.name, value: `+${value}x`, type: 'conditional' });
          break;
        case 'streak':
          multSources.push({ name: item.name, value: `+${value}x/kill`, type: 'conditional' });
          break;
        case 'perfectLevel':
          multSources.push({ name: item.name, value: `+${value}x`, type: 'conditional' });
          break;
      }
    }
  }

  const maxPerformanceMult = 0.5 + 0.3 + 0.2 + 0.2;
  multSources.push({ name: 'Clean Kill', value: '+0.5x', type: 'performance' });
  multSources.push({ name: 'Speed Bonus', value: '+0.3x', type: 'performance' });
  multSources.push({ name: 'No Collateral', value: '+0.2x', type: 'performance' });
  multSources.push({ name: 'Efficiency', value: '+0.2x', type: 'performance' });

  const totalMult = 1 + passiveMult;
  const estimatedBountyScore = Math.floor((adjustedBaseCash + flatCashBonus) * totalMult);
  const estimatedLevelScore = estimatedBountyScore * bountyCount;

  return {
    adjustedBaseCash,
    flatCashBonus,
    passiveMult,
    maxPerformanceMult,
    estimatedBountyScore,
    estimatedLevelScore,
    multSources,
  };
}
