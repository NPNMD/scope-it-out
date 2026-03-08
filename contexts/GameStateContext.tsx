import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { ScopeState, createScopeState } from '@/engine/scopePhysics';
import { TARGET_COUNT } from '@/engine/assetRegistry';
import {
  OwnedItem,
  ItemDefinition,
  getItemDefinition,
  getTotalExtraBullets,
  getTotalExtraBounties,
  canAddPermanentItem,
  canAddConsumable,
  getSellPrice,
} from '@/engine/itemSystem';
import {
  WeaponDefinition,
  DEFAULT_WEAPON_ID,
  getWeaponDefinition,
  getWeaponStats,
} from '@/engine/weaponSystem';
import {
  WeaponPartType,
  WeaponPartsState,
  upgradeWeaponPart as upgradeWeaponPartFn,
  getWeaponPartsForWeapon,
  canUpgradePart,
} from '@/engine/weaponParts';
import {
  BountyPerformance,
  ScoreBreakdown,
  calculateBountyScore,
  applyPerfectionistBonus,
} from '@/engine/scoreCalculator';
import { getLevelConfig as getLevelConfigFromManager, LevelConfig } from '@/engine/levelManager';
import {
  WeaponModDefinition,
  IntelCardDefinition,
  ContractModifierDefinition,
  DossierDefinition,
  GunsmithCardDefinition,
  getModDefinition,
  getModSellPrice,
  MAX_WEAPON_MOD_SLOTS,
  getAnyCardDefinition,
} from '@/engine/cardSystem';
import { WEAPON_PART_TYPES } from '@/engine/weaponParts';

export type GamePhase =
  | 'menu'
  | 'levelStart'
  | 'briefing'
  | 'playing'
  | 'bountyResult'
  | 'levelComplete'
  | 'levelFailed'
  | 'shop'
  | 'gameover'
  | 'settings'
  | 'glossary';

export type { LevelConfig };

export interface BountyTarget {
  targetIndices: number[];
  bountyIndex: number;
}

export function getLevelConfig(level: number): LevelConfig {
  return getLevelConfigFromManager(level);
}

function generateBountyTargets(bountyCount: number, targetsPerBounty: number): BountyTarget[] {
  const bounties: BountyTarget[] = [];
  const allUsed: number[] = [];

  for (let b = 0; b < bountyCount; b++) {
    const available: number[] = [];
    for (let i = 0; i < TARGET_COUNT; i++) {
      if (!allUsed.includes(i)) {
        available.push(i);
      }
    }
    if (available.length < targetsPerBounty) {
      for (let i = 0; i < TARGET_COUNT; i++) {
        if (!available.includes(i)) {
          available.push(i);
        }
      }
    }
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, targetsPerBounty);
    allUsed.push(...selected);

    bounties.push({
      targetIndices: selected,
      bountyIndex: b,
    });
  }

  return bounties;
}

interface GameState {
  gamePhase: GamePhase;
  previousPhase: GamePhase | null;

  currentLevel: number;
  levelConfig: LevelConfig | null;
  isEndless: boolean;

  bounties: BountyTarget[];
  currentBountyIndex: number;
  bountiesRemaining: number;
  bulletsRemaining: number;

  levelScore: number;
  totalRunScore: number;
  runCash: number;

  equippedWeaponId: string;
  ownedItems: OwnedItem[];
  activeConsumableIds: string[];
  consecutiveKills: number;

  equippedMods: string[];
  intelLevels: Record<string, number>;
  activeContracts: string[];
  dossierFlatMult: number;
  dossierXMult: number;
  safeHouseCashPerBounty: number;
  assassinCreedMult: number;
  overwatchHighlight: number;
  modSlotsBonus: number;
  deepCoverBounties: number;
  thresholdReduction: number;
  discoveredCards: string[];
  maxPermanentSlots: number;

  currentBountyResult: ScoreBreakdown | null;
  levelScoreBreakdowns: ScoreBreakdown[];

  scopeState: ScopeState;
  timeRemaining: number;
  shotsFired: number;
  civiliansKilled: number;
  targetsKilledInBounty: number;
  killedTargetIndices: number[];
  headshotCount: number;
  lastBountyHeadshot: boolean;
  weaponParts: WeaponPartsState;
}

interface GameStateContextValue extends GameState {
  targetIndex: number;
  targetIndices: number[];
  targetsPerBounty: number;
  totalBounties: number;
  effectiveBulletsPerBounty: number;
  effectiveBountyCount: number;

  updateScopeState: (state: ScopeState) => void;
  updateTimeRemaining: (time: number) => void;

  startRun: () => void;
  startLevel: () => void;
  startBounty: () => void;
  fireBullet: () => number;
  recordTargetKill: (targetSpriteIndex?: number) => void;
  recordHeadshot: () => void;
  completeBounty: (timeElapsed: number, shotsFired: number, civiliansKilled: number) => void;
  failBounty: (reason: 'noAmmo' | 'timeout', timeElapsed: number, shotsFired: number, civiliansKilled: number) => void;
  nextBounty: () => void;
  proceedFromLevelResult: () => void;
  buyItem: (itemDef: ItemDefinition) => boolean;
  sellItem: (definitionId: string) => void;
  buyWeapon: (weaponDef: WeaponDefinition) => boolean;
  useConsumable: (definitionId: string) => void;
  buyWeaponMod: (mod: WeaponModDefinition) => boolean;
  sellWeaponMod: (modId: string) => void;
  buyIntelCard: (intel: IntelCardDefinition) => boolean;
  buyContractModifier: (contract: ContractModifierDefinition) => boolean;
  buyDossier: (dossier: DossierDefinition) => boolean;
  buyGunsmith: (gunsmith: GunsmithCardDefinition) => boolean;
  upgradeWeaponPart: (partType: WeaponPartType) => boolean;
  exitShop: () => void;
  returnToMenu: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  openGlossary: () => void;
  closeGlossary: () => void;
}

const GameStateContext = createContext<GameStateContextValue | null>(null);

function createInitialState(): GameState {
  return {
    gamePhase: 'menu',
    previousPhase: null,
    currentLevel: 0,
    levelConfig: null,
    isEndless: false,
    bounties: [],
    currentBountyIndex: 0,
    bountiesRemaining: 0,
    bulletsRemaining: 0,
    levelScore: 0,
    totalRunScore: 0,
    runCash: 0,
    equippedWeaponId: DEFAULT_WEAPON_ID,
    ownedItems: [],
    activeConsumableIds: [],
    consecutiveKills: 0,
    equippedMods: [],
    intelLevels: {},
    activeContracts: [],
    dossierFlatMult: 0,
    dossierXMult: 1,
    safeHouseCashPerBounty: 0,
    assassinCreedMult: 0,
    overwatchHighlight: 0,
    modSlotsBonus: 0,
    deepCoverBounties: 0,
    thresholdReduction: 0,
    discoveredCards: [],
    maxPermanentSlots: 5,
    currentBountyResult: null,
    levelScoreBreakdowns: [],
    scopeState: createScopeState(),
    timeRemaining: 0,
    shotsFired: 0,
    civiliansKilled: 0,
    targetsKilledInBounty: 0,
    killedTargetIndices: [],
    headshotCount: 0,
    lastBountyHeadshot: false,
    weaponParts: {},
  };
}

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(createInitialState);

  const weaponStats = useMemo(() => getWeaponStats(state.equippedWeaponId), [state.equippedWeaponId]);

  const effectiveBulletsPerBounty = useMemo(() => {
    const base = state.levelConfig?.bulletsPerBounty ?? 3;
    return base + getTotalExtraBullets(state.ownedItems) + weaponStats.bulletBonus;
  }, [state.levelConfig, state.ownedItems, weaponStats.bulletBonus]);

  const effectiveBountyCount = useMemo(() => {
    const base = state.levelConfig?.bountyCount ?? 3;
    return base + getTotalExtraBounties(state.ownedItems);
  }, [state.levelConfig, state.ownedItems]);

  const updateScopeState = useCallback((scopeState: ScopeState) => {
    setState(prev => ({ ...prev, scopeState }));
  }, []);

  const updateTimeRemaining = useCallback((timeRemaining: number) => {
    setState(prev => ({ ...prev, timeRemaining }));
  }, []);

  const startRun = useCallback(() => {
    const level = 1;
    const config = getLevelConfig(level);
    setState({
      ...createInitialState(),
      gamePhase: 'levelStart',
      currentLevel: level,
      levelConfig: config,
    });
  }, []);

  const startLevel = useCallback(() => {
    setState(prev => {
      if (!prev.levelConfig) return prev;
      const totalBounties = prev.levelConfig.bountyCount + getTotalExtraBounties(prev.ownedItems);
      const targetsPerBounty = prev.levelConfig.targetsPerBounty ?? 3;
      const bounties = generateBountyTargets(totalBounties, targetsPerBounty);
      return {
        ...prev,
        gamePhase: 'briefing',
        bounties,
        currentBountyIndex: 0,
        bountiesRemaining: totalBounties,
        bulletsRemaining: prev.levelConfig.bulletsPerBounty + getTotalExtraBullets(prev.ownedItems) + getWeaponStats(prev.equippedWeaponId).bulletBonus,
        levelScore: 0,
        levelScoreBreakdowns: [],
        currentBountyResult: null,
        shotsFired: 0,
        civiliansKilled: 0,
        timeRemaining: prev.levelConfig.timeLimit,
        targetsKilledInBounty: 0,
        killedTargetIndices: [],
      };
    });
  }, []);

  const startBounty = useCallback(() => {
    setState(prev => ({
      ...prev,
      gamePhase: 'playing',
      shotsFired: 0,
      civiliansKilled: 0,
      targetsKilledInBounty: 0,
      killedTargetIndices: [],
      lastBountyHeadshot: false,
      timeRemaining: prev.activeContracts.includes('contract-adrenaline')
        ? 20
        : prev.activeContracts.includes('contract-time-pressure')
          ? Math.floor((prev.levelConfig?.timeLimit ?? 90) / 2)
          : (prev.levelConfig?.timeLimit ?? 90),
      bulletsRemaining: (prev.levelConfig?.bulletsPerBounty ?? 3) + getTotalExtraBullets(prev.ownedItems) + getWeaponStats(prev.equippedWeaponId).bulletBonus
        + (prev.activeContracts.includes('contract-bullet-frenzy') ? 3 : 0)
        + (prev.activeContracts.includes('contract-one-chamber') ? -(prev.levelConfig?.bulletsPerBounty ?? 3) + 1 : 0),
    }));
  }, []);

  const fireBullet = useCallback((): number => {
    let remaining = 0;
    setState(prev => {
      remaining = Math.max(0, prev.bulletsRemaining - 1);
      return {
        ...prev,
        bulletsRemaining: remaining,
        shotsFired: prev.shotsFired + 1,
      };
    });
    return remaining;
  }, []);

  const recordTargetKill = useCallback((targetSpriteIndex?: number) => {
    setState(prev => ({
      ...prev,
      targetsKilledInBounty: prev.targetsKilledInBounty + 1,
      killedTargetIndices: targetSpriteIndex !== undefined
        ? [...prev.killedTargetIndices, targetSpriteIndex]
        : prev.killedTargetIndices,
    }));
  }, []);

  const recordHeadshot = useCallback(() => {
    setState(prev => ({
      ...prev,
      headshotCount: prev.headshotCount + 1,
      lastBountyHeadshot: true,
    }));
  }, []);

  const completeBounty = useCallback((
    timeElapsed: number,
    shotsFired: number,
    civiliansKilled: number
  ) => {
    setState(prev => {
      if (!prev.levelConfig) return prev;

      const performance: BountyPerformance = {
        targetKilled: true,
        isHeadshot: prev.lastBountyHeadshot,
        shotsFired,
        civiliansKilled,
        timeElapsed,
        timeLimit: prev.levelConfig.timeLimit,
        crowdDensity: prev.levelConfig.crowdDensity,
        consecutiveKills: prev.consecutiveKills + 1,
        targetsKilled: prev.targetsKilledInBounty || 1,
        bulletsRemaining: prev.bulletsRemaining,
        headshotCount: prev.headshotCount,
      };

      const scoreBreakdown = calculateBountyScore(
        prev.levelConfig.baseCashPerBounty,
        performance,
        prev.ownedItems,
        prev.activeConsumableIds,
        prev.equippedMods,
        prev.intelLevels,
        prev.activeContracts,
        prev.dossierFlatMult,
        prev.currentLevel,
        prev.dossierXMult,
        prev.safeHouseCashPerBounty,
        prev.assassinCreedMult
      );

      const newLevelScore = prev.levelScore + scoreBreakdown.bountyScore;
      const newBountiesRemaining = prev.bountiesRemaining - 1;

      const newBreakdowns = [...prev.levelScoreBreakdowns, scoreBreakdown];

      const consumedIds = prev.activeConsumableIds;
      const newOwnedItems = prev.ownedItems.filter(item => {
        const def = getItemDefinition(item.definitionId);
        if (def?.duration === 'consumable' && consumedIds.includes(item.definitionId)) {
          return false;
        }
        return true;
      });

      const newDeepCover = prev.deepCoverBounties > 0 ? prev.deepCoverBounties - 1 : 0;

      return {
        ...prev,
        gamePhase: 'bountyResult' as GamePhase,
        currentBountyResult: scoreBreakdown,
        levelScore: newLevelScore,
        totalRunScore: prev.totalRunScore + scoreBreakdown.bountyScore,
        runCash: prev.runCash + scoreBreakdown.bountyScore,
        bountiesRemaining: newBountiesRemaining,
        consecutiveKills: prev.consecutiveKills + 1,
        levelScoreBreakdowns: newBreakdowns,
        ownedItems: newOwnedItems,
        activeConsumableIds: [],
        activeContracts: [],
        deepCoverBounties: newDeepCover,
      };
    });
  }, []);

  const failBounty = useCallback((
    _reason: 'noAmmo' | 'timeout',
    timeElapsed: number,
    shotsFired: number,
    civiliansKilled: number
  ) => {
    setState(prev => {
      if (!prev.levelConfig) return prev;

      const performance: BountyPerformance = {
        targetKilled: false,
        isHeadshot: false,
        shotsFired,
        civiliansKilled,
        timeElapsed,
        timeLimit: prev.levelConfig.timeLimit,
        crowdDensity: prev.levelConfig.crowdDensity,
        consecutiveKills: 0,
      };

      const scoreBreakdown = calculateBountyScore(
        prev.levelConfig.baseCashPerBounty,
        performance,
        prev.ownedItems,
        []
      );

      const newBountiesRemaining = prev.bountiesRemaining - 1;
      const newBreakdowns = [...prev.levelScoreBreakdowns, scoreBreakdown];

      return {
        ...prev,
        gamePhase: 'bountyResult' as GamePhase,
        currentBountyResult: scoreBreakdown,
        bountiesRemaining: newBountiesRemaining,
        consecutiveKills: 0,
        levelScoreBreakdowns: newBreakdowns,
        activeConsumableIds: [],
      };
    });
  }, []);

  const nextBounty = useCallback(() => {
    setState(prev => {
      if (prev.bountiesRemaining <= 0) {
        if (!prev.levelConfig) return prev;
        const thresholdMet = prev.levelScore >= prev.levelConfig.threshold;
        if (thresholdMet) {
          const perfectionist = applyPerfectionistBonus(prev.levelScoreBreakdowns, prev.ownedItems);
          return {
            ...prev,
            gamePhase: 'levelComplete' as GamePhase,
            levelScore: prev.levelScore + perfectionist.bonusScore,
            totalRunScore: prev.totalRunScore + perfectionist.bonusScore,
            runCash: prev.runCash + perfectionist.bonusScore,
          };
        } else {
          return {
            ...prev,
            gamePhase: 'levelFailed' as GamePhase,
          };
        }
      }

      const nextIdx = prev.currentBountyIndex + 1;
      return {
        ...prev,
        gamePhase: 'briefing' as GamePhase,
        currentBountyIndex: nextIdx,
        currentBountyResult: null,
        shotsFired: 0,
        civiliansKilled: 0,
        targetsKilledInBounty: 0,
        killedTargetIndices: [],
      };
    });
  }, []);

  const proceedFromLevelResult = useCallback(() => {
    setState(prev => {
      if (!prev.levelConfig) {
        return { ...prev, gamePhase: 'gameover' as GamePhase };
      }

      const thresholdMet = prev.levelScore >= prev.levelConfig.threshold;

      if (thresholdMet) {
        const perfectionist = applyPerfectionistBonus(prev.levelScoreBreakdowns, prev.ownedItems);
        return {
          ...prev,
          gamePhase: 'shop' as GamePhase,
          levelScore: prev.gamePhase !== 'levelComplete'
            ? prev.levelScore + perfectionist.bonusScore
            : prev.levelScore,
          totalRunScore: prev.gamePhase !== 'levelComplete'
            ? prev.totalRunScore + perfectionist.bonusScore
            : prev.totalRunScore,
          runCash: prev.gamePhase !== 'levelComplete'
            ? prev.runCash + perfectionist.bonusScore
            : prev.runCash,
        };
      }

      return {
        ...prev,
        gamePhase: 'gameover' as GamePhase,
      };
    });
  }, []);

  function discoverCard(cardId: string, prev: GameState): string[] {
    if (prev.discoveredCards.includes(cardId)) return prev.discoveredCards;
    return [...prev.discoveredCards, cardId];
  }

  const buyItem = useCallback((itemDef: ItemDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < itemDef.cost) return prev;

      if (itemDef.duration === 'permanent' && !canAddPermanentItem(prev.ownedItems, prev.maxPermanentSlots)) return prev;
      if (itemDef.duration === 'consumable' && !canAddConsumable(prev.ownedItems)) return prev;

      const newItem: OwnedItem = {
        definitionId: itemDef.id,
        acquiredAtLevel: prev.currentLevel,
      };

      success = true;
      return {
        ...prev,
        runCash: prev.runCash - itemDef.cost,
        ownedItems: [...prev.ownedItems, newItem],
        discoveredCards: discoverCard(itemDef.id, prev),
      };
    });
    return success;
  }, []);

  const sellItem = useCallback((definitionId: string) => {
    setState(prev => {
      const def = getItemDefinition(definitionId);
      if (!def) return prev;
      const sellPrice = getSellPrice(def);
      const idx = prev.ownedItems.findIndex(item => item.definitionId === definitionId);
      if (idx === -1) return prev;
      const newOwned = [...prev.ownedItems];
      newOwned.splice(idx, 1);
      return {
        ...prev,
        runCash: prev.runCash + sellPrice,
        ownedItems: newOwned,
      };
    });
  }, []);

  const buyWeapon = useCallback((weaponDef: WeaponDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < weaponDef.cost) return prev;
      success = true;
      return {
        ...prev,
        runCash: prev.runCash - weaponDef.cost,
        equippedWeaponId: weaponDef.id,
        discoveredCards: discoverCard(weaponDef.id, prev),
      };
    });
    return success;
  }, []);

  const useConsumable = useCallback((definitionId: string) => {
    setState(prev => {
      const owned = prev.ownedItems.find(item => item.definitionId === definitionId);
      if (!owned) return prev;
      const def = getItemDefinition(definitionId);
      if (!def || def.duration !== 'consumable') return prev;
      return {
        ...prev,
        activeConsumableIds: [...prev.activeConsumableIds, definitionId],
      };
    });
  }, []);

  const buyWeaponMod = useCallback((mod: WeaponModDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < mod.cost) return prev;
      if (prev.equippedMods.length >= MAX_WEAPON_MOD_SLOTS + prev.modSlotsBonus) return prev;
      if (prev.equippedMods.includes(mod.id)) return prev;
      success = true;
      return {
        ...prev,
        runCash: prev.runCash - mod.cost,
        equippedMods: [...prev.equippedMods, mod.id],
        discoveredCards: discoverCard(mod.id, prev),
      };
    });
    return success;
  }, []);

  const sellWeaponMod = useCallback((modId: string) => {
    setState(prev => {
      const mod = getModDefinition(modId);
      if (!mod) return prev;
      const idx = prev.equippedMods.indexOf(modId);
      if (idx === -1) return prev;
      const newMods = [...prev.equippedMods];
      newMods.splice(idx, 1);
      return {
        ...prev,
        runCash: prev.runCash + getModSellPrice(mod),
        equippedMods: newMods,
      };
    });
  }, []);

  const buyIntelCard = useCallback((intel: IntelCardDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < intel.cost) return prev;
      const currentLevel = prev.intelLevels[intel.id] ?? 0;
      if (currentLevel >= intel.baseBonusValues.length) return prev;
      success = true;
      return {
        ...prev,
        runCash: prev.runCash - intel.cost,
        intelLevels: { ...prev.intelLevels, [intel.id]: currentLevel + 1 },
        discoveredCards: discoverCard(intel.id, prev),
      };
    });
    return success;
  }, []);

  const buyContractModifier = useCallback((contract: ContractModifierDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < contract.cost) return prev;
      success = true;
      return {
        ...prev,
        runCash: prev.runCash - contract.cost,
        activeContracts: [...prev.activeContracts, contract.id],
        discoveredCards: discoverCard(contract.id, prev),
      };
    });
    return success;
  }, []);

  const buyDossier = useCallback((dossier: DossierDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < dossier.cost) return prev;
      success = true;
      const newState = {
        ...prev,
        runCash: prev.runCash - dossier.cost,
        discoveredCards: discoverCard(dossier.id, prev),
      };

      const maxSlots = MAX_WEAPON_MOD_SLOTS + prev.modSlotsBonus;
      switch (dossier.effectType) {
        case 'doubleAgent': {
          if (prev.equippedMods.length > 0 && prev.equippedMods.length < maxSlots) {
            const randomMod = prev.equippedMods[Math.floor(Math.random() * prev.equippedMods.length)];
            newState.equippedMods = [...prev.equippedMods, randomMod];
          }
          break;
        }
        case 'burnNotice': {
          if (prev.equippedMods.length > 0) {
            const removedIdx = Math.floor(Math.random() * prev.equippedMods.length);
            const newMods = [...prev.equippedMods];
            newMods.splice(removedIdx, 1);
            newState.equippedMods = newMods;
            newState.dossierFlatMult = prev.dossierFlatMult + 1.0;
          } else {
            success = false;
          }
          break;
        }
        case 'deepCover': {
          newState.deepCoverBounties = prev.deepCoverBounties + 3;
          break;
        }
        case 'bloodOath': {
          if (prev.maxPermanentSlots <= 1) {
            success = false;
          } else {
            newState.maxPermanentSlots = prev.maxPermanentSlots - 1;
            newState.dossierFlatMult = prev.dossierFlatMult + 0.5;
          }
          break;
        }
        case 'insideJob': {
          newState.thresholdReduction = prev.thresholdReduction + 0.3;
          break;
        }
        case 'weaponMaster': {
          newState.modSlotsBonus = prev.modSlotsBonus + 1;
          break;
        }
        case 'armsDealer': {
          newState.runCash = newState.runCash + 2000;
          break;
        }
        case 'assassinCreed': {
          newState.assassinCreedMult = prev.assassinCreedMult + 0.5;
          break;
        }
        case 'lastResort': {
          newState.runCash = Math.floor(newState.runCash * 0.5);
          newState.dossierXMult = prev.dossierXMult * 1.5;
          break;
        }
        case 'masterPlan': {
          newState.thresholdReduction = prev.thresholdReduction + 0.5;
          break;
        }
        case 'cleanSlate': {
          newState.thresholdReduction = 0;
          newState.runCash = newState.runCash + 1000;
          break;
        }
        case 'overwatchDossier': {
          newState.overwatchHighlight = prev.overwatchHighlight + 3;
          break;
        }
        case 'doubleTap': {
          if (prev.equippedMods.length > 0) {
            let bestMod = prev.equippedMods[0];
            let bestValue = 0;
            for (const modId of prev.equippedMods) {
              const mod = getModDefinition(modId);
              if (!mod) continue;
              const val = (mod.effect.flatMult ?? 0) + (mod.effect.xMult ? mod.effect.xMult - 1 : 0);
              if (val > bestValue) { bestValue = val; bestMod = modId; }
            }
            if (prev.equippedMods.length < maxSlots) {
              newState.equippedMods = [...prev.equippedMods, bestMod];
            } else {
              newState.dossierFlatMult = prev.dossierFlatMult + bestValue;
            }
          }
          break;
        }
        case 'safeHouse': {
          newState.safeHouseCashPerBounty = prev.safeHouseCashPerBounty + 300;
          break;
        }
        case 'extraction': {
          if (prev.levelConfig) {
            const autoScore = prev.levelConfig.baseCashPerBounty * 2;
            newState.runCash = newState.runCash + autoScore;
            newState.totalRunScore = prev.totalRunScore + autoScore;
          }
          break;
        }
      }

      return success ? newState : prev;
    });
    return success;
  }, []);

  const buyGunsmith = useCallback((gunsmith: GunsmithCardDefinition): boolean => {
    let success = false;
    setState(prev => {
      if (prev.runCash < gunsmith.cost) return prev;

      let newWeaponParts = { ...prev.weaponParts };
      const { effect } = gunsmith;

      if (effect.allParts) {
        for (const pt of WEAPON_PART_TYPES) {
          newWeaponParts = upgradeWeaponPartFn(newWeaponParts, prev.equippedWeaponId, pt, effect.levels);
        }
      } else if (effect.randomPart) {
        const parts = getWeaponPartsForWeapon(newWeaponParts, prev.equippedWeaponId);
        const upgradeable = WEAPON_PART_TYPES.filter(pt => canUpgradePart(parts, pt));
        if (upgradeable.length === 0) return prev;
        const randomPt = upgradeable[Math.floor(Math.random() * upgradeable.length)];
        newWeaponParts = upgradeWeaponPartFn(newWeaponParts, prev.equippedWeaponId, randomPt, effect.levels);
      } else if (effect.partType) {
        const parts = getWeaponPartsForWeapon(newWeaponParts, prev.equippedWeaponId);
        if (!canUpgradePart(parts, effect.partType)) return prev;
        newWeaponParts = upgradeWeaponPartFn(newWeaponParts, prev.equippedWeaponId, effect.partType, effect.levels);
      }

      success = true;
      return {
        ...prev,
        runCash: prev.runCash - gunsmith.cost,
        weaponParts: newWeaponParts,
        discoveredCards: discoverCard(gunsmith.id, prev),
      };
    });
    return success;
  }, []);

  const upgradeWeaponPart = useCallback((partType: WeaponPartType): boolean => {
    let success = false;
    setState(prev => {
      const parts = getWeaponPartsForWeapon(prev.weaponParts, prev.equippedWeaponId);
      if (!canUpgradePart(parts, partType)) return prev;
      success = true;
      return {
        ...prev,
        weaponParts: upgradeWeaponPartFn(prev.weaponParts, prev.equippedWeaponId, partType),
      };
    });
    return success;
  }, []);

  const exitShop = useCallback(() => {
    setState(prev => {
      const nextLevel = prev.currentLevel + 1;
      const config = getLevelConfig(nextLevel);
      const isEndless = nextLevel > 8;
      return {
        ...prev,
        gamePhase: 'levelStart' as GamePhase,
        currentLevel: nextLevel,
        levelConfig: config,
        isEndless,
        currentBountyResult: null,
        levelScoreBreakdowns: [],
        activeContracts: [],
        thresholdReduction: 0,
      };
    });
  }, []);

  const returnToMenu = useCallback(() => {
    setState(createInitialState());
  }, []);

  const openSettings = useCallback(() => {
    setState(prev => ({ ...prev, previousPhase: prev.gamePhase, gamePhase: 'settings' as GamePhase }));
  }, []);

  const closeSettings = useCallback(() => {
    setState(prev => ({ ...prev, gamePhase: prev.previousPhase ?? 'menu', previousPhase: null }));
  }, []);

  const openGlossary = useCallback(() => {
    setState(prev => ({ ...prev, previousPhase: prev.gamePhase, gamePhase: 'glossary' as GamePhase }));
  }, []);

  const closeGlossary = useCallback(() => {
    setState(prev => ({ ...prev, gamePhase: prev.previousPhase ?? 'menu', previousPhase: null }));
  }, []);

  const value = useMemo<GameStateContextValue>(() => {
    const currentBounty = state.bounties[state.currentBountyIndex];
    const tIndices = currentBounty?.targetIndices ?? [0];
    return {
      ...state,
      targetIndex: tIndices[0] ?? 0,
      targetIndices: tIndices,
      targetsPerBounty: state.levelConfig?.targetsPerBounty ?? 3,
      totalBounties: state.bounties.length,
      effectiveBulletsPerBounty,
      effectiveBountyCount,
      updateScopeState,
      updateTimeRemaining,
      startRun,
      startLevel,
      startBounty,
      fireBullet,
      recordTargetKill,
      recordHeadshot,
      completeBounty,
      failBounty,
      nextBounty,
      proceedFromLevelResult,
      buyItem,
      sellItem,
      buyWeapon,
      useConsumable,
      buyWeaponMod,
      sellWeaponMod,
      buyIntelCard,
      buyContractModifier,
      buyDossier,
      buyGunsmith,
      upgradeWeaponPart,
      exitShop,
      returnToMenu,
      openSettings,
      closeSettings,
      openGlossary,
      closeGlossary,
    };
  }, [
    state,
    updateScopeState,
    updateTimeRemaining,
    startRun,
    startLevel,
    startBounty,
    fireBullet,
    recordTargetKill,
    recordHeadshot,
    completeBounty,
    failBounty,
    nextBounty,
    proceedFromLevelResult,
    buyItem,
    sellItem,
    buyWeapon,
    useConsumable,
    buyWeaponMod,
    sellWeaponMod,
    buyIntelCard,
    buyContractModifier,
    buyDossier,
    buyGunsmith,
    upgradeWeaponPart,
    exitShop,
    returnToMenu,
    openSettings,
    closeSettings,
    openGlossary,
    closeGlossary,
    effectiveBulletsPerBounty,
    effectiveBountyCount,
  ]);

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}

export function useGameState(): GameStateContextValue {
  const context = useContext(GameStateContext);
  if (!context) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
}
