import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import { ScopeState, createScopeState } from '@/engine/scopePhysics';

interface GameStateContextValue {
  scopeState: ScopeState;
  updateScopeState: (state: ScopeState) => void;
  targetIndex: number;
}

const GameStateContext = createContext<GameStateContextValue | null>(null);

export function GameStateProvider({ children, targetIndex = 0 }: { children: ReactNode; targetIndex?: number }) {
  const [scopeState, setScopeState] = useState<ScopeState>(createScopeState());

  const updateScopeState = useCallback((state: ScopeState) => {
    setScopeState(state);
  }, []);

  return (
    <GameStateContext.Provider value={{ scopeState, updateScopeState, targetIndex }}>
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
