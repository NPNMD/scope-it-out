import { TARGET_COUNT } from './assetRegistry';

export interface Contract {
  contractIndex: number;
  targetIndex: number;
  difficulty: number;
  timeLimit: number;
  reward: number;
  crowdDensity: number;
}

export interface ContractResult {
  targetKilled: boolean;
  targetEscaped: boolean;
  timeExpired: boolean;
  timeElapsed: number;
  shotsFired: number;
  civiliansKilled: number;
  scoreEarned: number;
  rating: Rating;
}

export type Rating = 'S' | 'A' | 'B' | 'C' | 'F';
export type FailReason = 'escaped' | 'timeout';

const BASE_TIME_LIMIT = 90;
const MIN_TIME_LIMIT = 40;
const BASE_CROWD = 150;
const MAX_CROWD = 250;
const BASE_REWARD = 1000;

export function generateContract(contractIndex: number): Contract {
  const difficulty = Math.min(contractIndex + 1, 10);
  const targetIndex = contractIndex % TARGET_COUNT;
  const timeLimit = Math.max(MIN_TIME_LIMIT, BASE_TIME_LIMIT - contractIndex * 5);
  const crowdDensity = Math.min(MAX_CROWD, BASE_CROWD + contractIndex * 8);
  const reward = BASE_REWARD + contractIndex * 250;

  return {
    contractIndex,
    targetIndex,
    difficulty,
    timeLimit,
    reward,
    crowdDensity,
  };
}

export function calculateResult(
  contract: Contract,
  targetKilled: boolean,
  targetEscaped: boolean,
  timeExpired: boolean,
  timeElapsed: number,
  shotsFired: number,
  civiliansKilled: number
): ContractResult {
  let scoreEarned = 0;

  if (targetKilled) {
    scoreEarned = contract.reward;

    const timeRatio = 1 - (timeElapsed / contract.timeLimit);
    scoreEarned += Math.floor(contract.reward * 0.3 * Math.max(0, timeRatio));

    if (shotsFired === 1) {
      scoreEarned += Math.floor(contract.reward * 0.5);
    } else if (shotsFired <= 3) {
      scoreEarned += Math.floor(contract.reward * 0.2);
    }

    scoreEarned -= civiliansKilled * 500;
    scoreEarned = Math.max(0, scoreEarned);
  }

  const rating = calculateRating(targetKilled, shotsFired, civiliansKilled, timeElapsed, contract.timeLimit);

  return {
    targetKilled,
    targetEscaped,
    timeExpired,
    timeElapsed,
    shotsFired,
    civiliansKilled,
    scoreEarned,
    rating,
  };
}

function calculateRating(
  targetKilled: boolean,
  shotsFired: number,
  civiliansKilled: number,
  timeElapsed: number,
  timeLimit: number
): Rating {
  if (!targetKilled) return 'F';
  if (civiliansKilled > 0) return civiliansKilled >= 3 ? 'F' : 'C';
  if (shotsFired === 1 && timeElapsed < timeLimit * 0.4) return 'S';
  if (shotsFired <= 2 && timeElapsed < timeLimit * 0.6) return 'A';
  if (shotsFired <= 4) return 'B';
  return 'C';
}

export function getDifficultyLabel(difficulty: number): string {
  if (difficulty <= 2) return 'Routine';
  if (difficulty <= 4) return 'Standard';
  if (difficulty <= 6) return 'Challenging';
  if (difficulty <= 8) return 'Dangerous';
  return 'Lethal';
}

export const MAX_FAILURES = 3;
