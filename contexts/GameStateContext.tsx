import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { ScopeState, createScopeState } from '@/engine/scopePhysics';
import {
  Contract,
  ContractResult,
  FailReason,
  generateContract,
  calculateResult,
  MAX_FAILURES,
} from '@/engine/contractManager';

export type GamePhase = 'menu' | 'briefing' | 'playing' | 'results' | 'gameover' | 'settings';

interface GameState {
  gamePhase: GamePhase;
  currentContract: Contract | null;
  contractIndex: number;
  totalScore: number;
  failCount: number;
  contractsCompleted: number;
  contractResult: ContractResult | null;
  scopeState: ScopeState;
  timeRemaining: number;
}

interface GameStateContextValue extends GameState {
  targetIndex: number;
  updateScopeState: (state: ScopeState) => void;
  updateTimeRemaining: (time: number) => void;
  startRun: () => void;
  startContract: () => void;
  completeContract: (timeElapsed: number, shotsFired: number, civiliansKilled: number) => void;
  failContract: (reason: FailReason, timeElapsed: number, shotsFired: number, civiliansKilled: number) => void;
  nextContract: () => void;
  returnToMenu: () => void;
  openSettings: () => void;
  closeSettings: () => void;
}

const GameStateContext = createContext<GameStateContextValue | null>(null);

function createInitialState(): GameState {
  return {
    gamePhase: 'menu',
    currentContract: null,
    contractIndex: 0,
    totalScore: 0,
    failCount: 0,
    contractsCompleted: 0,
    contractResult: null,
    scopeState: createScopeState(),
    timeRemaining: 0,
  };
}

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(createInitialState);

  const updateScopeState = useCallback((scopeState: ScopeState) => {
    setState(prev => ({ ...prev, scopeState }));
  }, []);

  const updateTimeRemaining = useCallback((timeRemaining: number) => {
    setState(prev => ({ ...prev, timeRemaining }));
  }, []);

  const startRun = useCallback(() => {
    const contract = generateContract(0);
    setState({
      ...createInitialState(),
      gamePhase: 'briefing',
      currentContract: contract,
      contractIndex: 0,
    });
  }, []);

  const startContract = useCallback(() => {
    setState(prev => ({ ...prev, gamePhase: 'playing' }));
  }, []);

  const completeContract = useCallback((
    timeElapsed: number,
    shotsFired: number,
    civiliansKilled: number
  ) => {
    setState(prev => {
      if (!prev.currentContract) return prev;
      const result = calculateResult(
        prev.currentContract,
        true, false, false,
        timeElapsed, shotsFired, civiliansKilled
      );
      return {
        ...prev,
        gamePhase: 'results',
        contractResult: result,
        totalScore: prev.totalScore + result.scoreEarned,
        contractsCompleted: prev.contractsCompleted + 1,
      };
    });
  }, []);

  const failContract = useCallback((
    reason: FailReason,
    timeElapsed: number,
    shotsFired: number,
    civiliansKilled: number
  ) => {
    setState(prev => {
      if (!prev.currentContract) return prev;
      const result = calculateResult(
        prev.currentContract,
        false,
        reason === 'escaped',
        reason === 'timeout',
        timeElapsed, shotsFired, civiliansKilled
      );
      const newFailCount = prev.failCount + 1;
      return {
        ...prev,
        gamePhase: newFailCount >= MAX_FAILURES ? 'gameover' : 'results',
        contractResult: result,
        failCount: newFailCount,
      };
    });
  }, []);

  const nextContract = useCallback(() => {
    setState(prev => {
      const nextIdx = prev.contractIndex + 1;
      const contract = generateContract(nextIdx);
      return {
        ...prev,
        gamePhase: 'briefing',
        currentContract: contract,
        contractIndex: nextIdx,
        contractResult: null,
      };
    });
  }, []);

  const returnToMenu = useCallback(() => {
    setState(createInitialState());
  }, []);

  const openSettings = useCallback(() => {
    setState(prev => ({ ...prev, gamePhase: 'settings' }));
  }, []);

  const closeSettings = useCallback(() => {
    setState(prev => ({ ...prev, gamePhase: 'menu' }));
  }, []);

  const value = useMemo<GameStateContextValue>(() => ({
    ...state,
    targetIndex: state.currentContract?.targetIndex ?? 0,
    updateScopeState,
    updateTimeRemaining,
    startRun,
    startContract,
    completeContract,
    failContract,
    nextContract,
    returnToMenu,
    openSettings,
    closeSettings,
  }), [state, updateScopeState, updateTimeRemaining, startRun, startContract, completeContract, failContract, nextContract, returnToMenu, openSettings, closeSettings]);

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
