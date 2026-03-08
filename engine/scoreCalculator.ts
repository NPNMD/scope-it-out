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
  PerformanceType,
} from './cardSystem';

export interface BountyPerformance {
  targetKilled: boolean;
  isHeadshot: boolean;
  shotsFired: number;
  timeElapsed: number;
  timeLimit: number;
  civiliansKilled: number;
  consecutiveKills: number;
  crowdDensity: number;
  targetsKilled?: number;
  bulletsRemaining?: number;
  headshotCount?: number;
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
  isHeadshot: boolean;
  headshotCount: number;
}

export function calculateBountyScore(
  baseCash: number,
  performance: BountyPerformance,
  ownedItems: OwnedItem[],
  activeConsumableIds: string[],
  equippedMods: string[] = [],
  intelLevels: Record<string, number> = {},
  activeContracts: string[] = [],
  dossierFlatMult: number = 0,
  currentLevel: number = 1,
  dossierXMult: number = 1,
  safeHouseCashBonus: number = 0,
  assassinCreedMult: number = 0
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
      isHeadshot: false,
      headshotCount: 0,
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

  const headshotCount = performance.headshotCount ?? (performance.isHeadshot ? 1 : 0);
  if (performance.isHeadshot) {
    adjustedBaseCash = Math.floor(adjustedBaseCash * 1.5);
    bonuses.push('HEADSHOT: 1.5x base');
  }

  const hasHeadhunter = activeContracts.includes('contract-headhunter');
  if (hasHeadhunter) {
    adjustedBaseCash *= 3;
    bonuses.push('Headhunter: 3x base');
  }

  const hasCashInfusion = activeContracts.includes('contract-cash-infusion');
  if (hasCashInfusion) {
    flatCashBonus += 500;
    bonuses.push('Cash Infusion: +$500');
  }

  if (safeHouseCashBonus > 0) {
    flatCashBonus += safeHouseCashBonus;
    bonuses.push(`Safe House: +$${safeHouseCashBonus}`);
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
    let cleanVal = cleanKillBonus;
    if (assassinCreedMult > 0) {
      cleanVal += assassinCreedMult;
      bonuses.push(`Assassin's Creed: +${assassinCreedMult.toFixed(1)}x clean kill`);
    }
    performanceMult += cleanVal;
    bonuses.push(`Clean Kill: +${cleanVal.toFixed(1)}x`);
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
    const hasCrowdedStreets = activeContracts.includes('contract-crowded-streets');
    if (hasCrowdedStreets) {
      collateralValue *= 2;
      bonuses.push('Crowded Streets: no collateral 2x');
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

  const hasOneInChamber = activeContracts.includes('contract-one-chamber');
  if (hasOneInChamber) {
    performanceMult += 2.5;
    bonuses.push('One In Chamber: +2.5x');
  }

  const hasBulletFrenzy = activeContracts.includes('contract-bullet-frenzy');
  if (hasBulletFrenzy) {
    performanceMult -= 0.3;
    bonuses.push('Bullet Frenzy: -0.3x');
  }

  const hasSilentOp = activeContracts.includes('contract-silent-op');
  if (hasSilentOp) {
    const targetsKilled = performance.targetsKilled ?? 1;
    if (performance.shotsFired <= targetsKilled) {
      performanceMult += 2.0;
      bonuses.push('Silent Op: +2.0x (no misses!)');
    }
  }

  const hasVeteranBonus = activeContracts.includes('contract-veteran');
  if (hasVeteranBonus) {
    const vetMult = 0.15 * currentLevel;
    performanceMult += vetMult;
    bonuses.push(`Veteran Bonus: +${vetMult.toFixed(2)}x (lvl ${currentLevel})`);
  }

  const hasAdrenaline = activeContracts.includes('contract-adrenaline');
  if (hasAdrenaline) {
    performanceMult += 1.0;
    bonuses.push('Adrenaline Rush: +1.0x');
  }

  const hasNightShift = activeContracts.includes('contract-night-shift');
  if (hasNightShift) {
    performanceMult += 0.5;
    bonuses.push('Night Shift: +0.5x');
  }

  const lastSecondBonus = getPerformanceBonusWithIntel('lastSecond', intelLevels);
  if (timeRatio > 0.8 && performance.targetKilled) {
    performanceMult += lastSecondBonus;
    bonuses.push(`Clutch Kill: +${lastSecondBonus.toFixed(1)}x`);
  }

  const targetsKilled = performance.targetsKilled ?? 1;
  const fullAccBonus = getPerformanceBonusWithIntel('fullAccuracy', intelLevels);
  if (performance.shotsFired <= targetsKilled && performance.shotsFired > 0) {
    performanceMult += fullAccBonus;
    bonuses.push(`Full Accuracy: +${fullAccBonus.toFixed(1)}x`);
  }

  const crowdWorkBonus = getPerformanceBonusWithIntel('crowdWork', intelLevels);
  if (performance.crowdDensity > 60) {
    performanceMult += crowdWorkBonus;
    bonuses.push(`Crowd Work: +${crowdWorkBonus.toFixed(1)}x`);
  }

  const perfectBonus = getPerformanceBonusWithIntel('perfectRound', intelLevels);
  if (isCleanKill && performance.civiliansKilled === 0 && timeRatio < 0.3) {
    performanceMult += perfectBonus;
    bonuses.push(`Perfect Round: +${perfectBonus.toFixed(1)}x`);
  }

  if (performance.consecutiveKills > 3) {
    const marathonBonus = getPerformanceBonusWithIntel('marathon', intelLevels);
    performanceMult += marathonBonus;
    bonuses.push(`Marathon: +${marathonBonus.toFixed(1)}x`);
  }

  if (timeRatio > 0.5 && timeRatio <= 0.8) {
    const survBonus = getPerformanceBonusWithIntel('survivalist', intelLevels);
    performanceMult += survBonus;
    bonuses.push(`Survivalist: +${survBonus.toFixed(1)}x`);
  }

  const headshotBonus = getPerformanceBonusWithIntel('headshot', intelLevels);
  if (isCleanKill && performance.timeElapsed < 10) {
    performanceMult += headshotBonus;
    bonuses.push(`Headshot: +${headshotBonus.toFixed(1)}x`);
  }

  if (timeRatio > 0.85) {
    const upBonus = getPerformanceBonusWithIntel('underPressure', intelLevels);
    performanceMult += upBonus;
    bonuses.push(`Under Pressure: +${upBonus.toFixed(1)}x`);
  }

  const bulletsRemaining = performance.bulletsRemaining ?? 0;
  if (bulletsRemaining >= 2) {
    const okBonus = getPerformanceBonusWithIntel('overkill', intelLevels);
    performanceMult += okBonus;
    bonuses.push(`Overkill: +${okBonus.toFixed(1)}x`);
  }

  const overwatchIntelLevel = intelLevels['intel-overwatch'] ?? 0;
  if (overwatchIntelLevel > 0) {
    const lrBonus = getPerformanceBonusWithIntel('longRange', intelLevels);
    performanceMult += lrBonus;
    bonuses.push(`Overwatch: +${lrBonus.toFixed(1)}x`);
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
  let xMultProduct = 1;

  for (const modId of equippedMods) {
    const mod = getModDefinition(modId);
    if (!mod) continue;

    if (mod.effect.flatMult) {
      modMult += mod.effect.flatMult;
      bonuses.push(`${mod.name}: +${mod.effect.flatMult}x`);
    }

    if (mod.effect.xMult) {
      xMultProduct *= mod.effect.xMult;
      bonuses.push(`${mod.name}: x${mod.effect.xMult} MULT`);
    }

    if (mod.effect.baseCashBonus) {
      flatCashBonus += mod.effect.baseCashBonus;
      bonuses.push(`${mod.name}: +$${mod.effect.baseCashBonus}`);
    }

    if (mod.effect.levelScaling) {
      const scaledMult = mod.effect.levelScaling * currentLevel;
      modMult += scaledMult;
      bonuses.push(`${mod.name}: +${scaledMult.toFixed(2)}x (lvl ${currentLevel})`);
    }

    if (mod.effect.modSynergy) {
      const otherModCount = equippedMods.length - 1;
      if (otherModCount > 0) {
        const synMult = mod.effect.modSynergy * otherModCount;
        modMult += synMult;
        bonuses.push(`${mod.name}: +${synMult.toFixed(1)}x (${otherModCount} mods)`);
      }
    }

    if (mod.effect.crowdScaling) {
      const crowdMult = mod.effect.crowdScaling * performance.crowdDensity;
      modMult += crowdMult;
      bonuses.push(`${mod.name}: +${crowdMult.toFixed(2)}x (crowd ${performance.crowdDensity}%)`);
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
          if (performance.civiliansKilled === 0) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (no collateral)`);
          }
          break;
        case 'lastSecond':
          if (timeRatio > 0.8) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (clutch)`);
          }
          break;
        case 'underPressure':
          if (timeRatio > 0.85) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (pressure)`);
          }
          break;
        case 'fullAccuracy':
          if (performance.shotsFired <= targetsKilled) {
            modMult += value;
            bonuses.push(`${mod.name}: +${value}x (perfect aim)`);
          }
          break;
        case 'streakKill':
          if (performance.consecutiveKills > 0) {
            const streakVal = value * performance.consecutiveKills;
            modMult += streakVal;
            bonuses.push(`${mod.name}: +${streakVal.toFixed(1)}x (streak)`);
          }
          break;
      }
    }
  }

  if (dossierFlatMult > 0) {
    modMult += dossierFlatMult;
    bonuses.push(`Dossier Power: +${dossierFlatMult.toFixed(1)}x`);
  }

  if (dossierXMult > 1) {
    xMultProduct *= dossierXMult;
    bonuses.push(`Dossier xMult: x${dossierXMult.toFixed(1)} MULT`);
  }

  let consumableMult = 0;
  for (const consumableId of activeConsumableIds) {
    const def = getItemDefinition(consumableId);
    if (def?.effect.tempMult) {
      consumableMult += def.effect.tempMult;
      bonuses.push(`${def.name}: +${def.effect.tempMult}x (one-time)`);
    }
  }

  const additiveMult = 1 + performanceMult + itemMult + modMult + consumableMult;
  const totalMult = additiveMult * xMultProduct;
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
    isHeadshot: performance.isHeadshot,
    headshotCount,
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

export interface ScoringPowerResult {
  adjustedBaseCash: number;
  flatCashBonus: number;
  passiveMult: number;
  estimatedBountyScore: number;
  estimatedLevelScore: number;
  multSources: { name: string; value: string; type: 'flat' | 'conditional' | 'xMult' }[];
}

export function calculateScoringPower(
  baseCash: number,
  bountyCount: number,
  ownedItems: OwnedItem[],
  crowdDensity: number
): ScoringPowerResult {
  const permanentItems = getOwnedPermanentItems(ownedItems);
  const multSources: ScoringPowerResult['multSources'] = [];

  let passiveMult = 0;
  let flatCashBonus = 0;
  let adjustedBaseCash = baseCash;

  for (const item of permanentItems) {
    if (item.effect.flatMult) {
      passiveMult += item.effect.flatMult;
      multSources.push({ name: item.name, value: `+${item.effect.flatMult}x`, type: 'flat' });
    }
    if (item.effect.baseCashMult) {
      adjustedBaseCash = Math.floor(adjustedBaseCash * (1 + item.effect.baseCashMult));
    }
    if (item.effect.flatCashBonus) {
      flatCashBonus += item.effect.flatCashBonus;
    }
    if (item.effect.conditionalMult) {
      multSources.push({
        name: item.name,
        value: `+${item.effect.conditionalMult.value}x?`,
        type: 'conditional',
      });
    }
  }

  const totalMult = 1 + passiveMult;
  const estimatedBountyScore = Math.floor((adjustedBaseCash + flatCashBonus) * totalMult);
  const estimatedLevelScore = estimatedBountyScore * bountyCount;

  return {
    adjustedBaseCash,
    flatCashBonus,
    passiveMult: Math.round(passiveMult * 100) / 100,
    estimatedBountyScore,
    estimatedLevelScore,
    multSources,
  };
}
