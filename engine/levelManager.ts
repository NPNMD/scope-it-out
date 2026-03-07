import { TARGET_COUNT } from './assetRegistry';
import { OwnedItem, getTotalExtraBullets, getTotalExtraBounties } from './itemSystem';
import { getLocationForLevel } from './locationManager';

export interface LevelConfig {
  level: number;
  threshold: number;
  bountyCount: number;
  bulletsPerBounty: number;
  baseCashPerBounty: number;
  crowdDensity: number;
  timeLimit: number;
  difficultyLabel: string;
  isEndless: boolean;
  targetsPerBounty: number;
  locationId: string;
}

export interface BountyConfig {
  bountyIndex: number;
  targetIndex: number;
  crowdDensity: number;
  timeLimit: number;
  baseCash: number;
  bulletsAvailable: number;
}

const LEVEL_TABLE: Omit<LevelConfig, 'isEndless'>[] = [
  { level: 1, threshold: 1500, bountyCount: 3, bulletsPerBounty: 5, baseCashPerBounty: 400, crowdDensity: 100, timeLimit: 90, difficultyLabel: 'Routine', targetsPerBounty: 3, locationId: 'downtown' },
  { level: 2, threshold: 3000, bountyCount: 3, bulletsPerBounty: 5, baseCashPerBounty: 600, crowdDensity: 120, timeLimit: 85, difficultyLabel: 'Routine', targetsPerBounty: 3, locationId: 'old-quarter' },
  { level: 3, threshold: 6000, bountyCount: 3, bulletsPerBounty: 6, baseCashPerBounty: 900, crowdDensity: 140, timeLimit: 75, difficultyLabel: 'Standard', targetsPerBounty: 3, locationId: 'embassy-row' },
  { level: 4, threshold: 10000, bountyCount: 4, bulletsPerBounty: 6, baseCashPerBounty: 1200, crowdDensity: 160, timeLimit: 70, difficultyLabel: 'Standard', targetsPerBounty: 4, locationId: 'market-district' },
  { level: 5, threshold: 16000, bountyCount: 4, bulletsPerBounty: 7, baseCashPerBounty: 1500, crowdDensity: 180, timeLimit: 60, difficultyLabel: 'Challenging', targetsPerBounty: 4, locationId: 'financial-center' },
  { level: 6, threshold: 24000, bountyCount: 4, bulletsPerBounty: 7, baseCashPerBounty: 2000, crowdDensity: 200, timeLimit: 55, difficultyLabel: 'Dangerous', targetsPerBounty: 4, locationId: 'waterfront' },
  { level: 7, threshold: 35000, bountyCount: 5, bulletsPerBounty: 8, baseCashPerBounty: 2500, crowdDensity: 220, timeLimit: 50, difficultyLabel: 'Dangerous', targetsPerBounty: 5, locationId: 'transit-hub' },
  { level: 8, threshold: 50000, bountyCount: 5, bulletsPerBounty: 8, baseCashPerBounty: 3000, crowdDensity: 250, timeLimit: 45, difficultyLabel: 'Lethal', targetsPerBounty: 5, locationId: 'industrial-zone' },
];

const MAX_CROWD_DENSITY = 250;
const MIN_TIME_LIMIT = 30;
const ENDLESS_THRESHOLD_SCALE = 1.3;
const ENDLESS_BASE_CASH_INCREMENT = 500;

export function getLevelConfig(level: number): LevelConfig {
  if (level >= 1 && level <= 8) {
    return { ...LEVEL_TABLE[level - 1], isEndless: false };
  }

  const endlessLevel = level - 8;
  let threshold: number;
  if (level === 9) {
    threshold = 70000;
  } else if (level === 10) {
    threshold = 95000;
  } else {
    threshold = Math.floor(95000 * Math.pow(ENDLESS_THRESHOLD_SCALE, endlessLevel - 2));
  }

  const baseCash = 3000 + endlessLevel * ENDLESS_BASE_CASH_INCREMENT;
  const timeLimit = Math.max(MIN_TIME_LIMIT, 45 - (endlessLevel - 1) * 3);

  const location = getLocationForLevel(level);
  return {
    level,
    threshold,
    bountyCount: 5,
    bulletsPerBounty: 8,
    baseCashPerBounty: baseCash,
    crowdDensity: MAX_CROWD_DENSITY,
    timeLimit,
    difficultyLabel: 'Lethal',
    isEndless: true,
    targetsPerBounty: 5,
    locationId: location.id,
  };
}

export function getEffectiveBountyCount(config: LevelConfig, ownedItems: OwnedItem[]): number {
  return config.bountyCount + getTotalExtraBounties(ownedItems);
}

export function getEffectiveBullets(config: LevelConfig, ownedItems: OwnedItem[]): number {
  return config.bulletsPerBounty + getTotalExtraBullets(ownedItems);
}

export function generateBounties(config: LevelConfig, ownedItems: OwnedItem[]): BountyConfig[] {
  const totalBounties = getEffectiveBountyCount(config, ownedItems);
  const bulletsAvailable = getEffectiveBullets(config, ownedItems);
  const bounties: BountyConfig[] = [];

  const usedTargets: number[] = [];

  for (let i = 0; i < totalBounties; i++) {
    let targetIndex: number;
    if (usedTargets.length >= TARGET_COUNT) {
      targetIndex = Math.floor(Math.random() * TARGET_COUNT);
    } else {
      do {
        targetIndex = Math.floor(Math.random() * TARGET_COUNT);
      } while (usedTargets.includes(targetIndex));
    }
    usedTargets.push(targetIndex);

    bounties.push({
      bountyIndex: i,
      targetIndex,
      crowdDensity: config.crowdDensity,
      timeLimit: config.timeLimit,
      baseCash: config.baseCashPerBounty,
      bulletsAvailable,
    });
  }

  return bounties;
}

export function getDifficultyLabel(level: number): string {
  const config = getLevelConfig(level);
  return config.difficultyLabel;
}

export function isEndlessLevel(level: number): boolean {
  return level > 8;
}

export function getNextLevel(currentLevel: number): number {
  return currentLevel + 1;
}

export function getTotalLevels(): number {
  return 8;
}
