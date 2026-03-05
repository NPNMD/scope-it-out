import { Platform } from 'react-native';

export interface InputState {
  panDeltaX: number;
  panDeltaY: number;
  isHoldingBreath: boolean;
  isFiring: boolean;
  isZoomToggled: boolean;
  isScopeActive: boolean;
  sensitivity: number;
}

export type InputAction = 'scopePan' | 'breathHold' | 'fire' | 'zoomToggle' | 'scopeToggle';

const DEFAULT_SENSITIVITY: Record<string, number> = {
  ios: 1.4,
  android: 1.4,
  web: 1.0,
};

export function getDefaultSensitivity(): number {
  return DEFAULT_SENSITIVITY[Platform.OS] ?? 1.0;
}

export function createInputState(): InputState {
  return {
    panDeltaX: 0,
    panDeltaY: 0,
    isHoldingBreath: false,
    isFiring: false,
    isZoomToggled: false,
    isScopeActive: false,
    sensitivity: getDefaultSensitivity(),
  };
}

export function applyPanDelta(
  state: InputState,
  dx: number,
  dy: number
): InputState {
  return {
    ...state,
    panDeltaX: dx * state.sensitivity,
    panDeltaY: dy * state.sensitivity,
  };
}

export function resetPanDelta(state: InputState): InputState {
  return {
    ...state,
    panDeltaX: 0,
    panDeltaY: 0,
  };
}

export function setBreathHold(state: InputState, holding: boolean): InputState {
  return { ...state, isHoldingBreath: holding };
}

export function setFiring(state: InputState, firing: boolean): InputState {
  return { ...state, isFiring: firing };
}

export function toggleZoom(state: InputState): InputState {
  return { ...state, isZoomToggled: !state.isZoomToggled };
}

export function toggleScope(state: InputState): InputState {
  return { ...state, isScopeActive: !state.isScopeActive };
}

export const KEY_BINDINGS: Record<string, InputAction> = {
  ' ': 'breathHold',
  Shift: 'breathHold',
  z: 'scopeToggle',
  Z: 'scopeToggle',
};

export type PanDirection = 'up' | 'down' | 'left' | 'right';

export const PAN_KEY_BINDINGS: Record<string, PanDirection> = {
  w: 'up',
  W: 'up',
  a: 'left',
  A: 'left',
  s: 'down',
  S: 'down',
  d: 'right',
  D: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

export const PAN_SPEED = 3.5;
