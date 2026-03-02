import { perlin2d } from '@/lib/perlin';

export interface ScopeState {
  x: number;
  y: number;
  swayX: number;
  swayY: number;
  zoom: number;
  isHoldingBreath: boolean;
  breathStamina: number;
  maxBreathStamina: number;
}

const SWAY_AMPLITUDE = 8;
const SWAY_FREQUENCY = 0.4;
const BREATH_HOLD_SWAY_REDUCTION = 0.3;
const MAX_BREATH_STAMINA = 3;
const BREATH_RECHARGE_RATE = 1;
const ZOOM_LEVELS = [1, 2] as const;

let elapsedTime = 0;

export function createScopeState(x: number = 0, y: number = 0): ScopeState {
  return {
    x,
    y,
    swayX: 0,
    swayY: 0,
    zoom: 1,
    isHoldingBreath: false,
    breathStamina: MAX_BREATH_STAMINA,
    maxBreathStamina: MAX_BREATH_STAMINA,
  };
}

export function updateScopePhysics(
  state: ScopeState,
  dt: number,
  isHolding: boolean
): ScopeState {
  elapsedTime += dt;

  const noiseX = perlin2d(elapsedTime * SWAY_FREQUENCY, 0);
  const noiseY = perlin2d(0, elapsedTime * SWAY_FREQUENCY + 100);

  const swayMultiplier = isHolding && state.breathStamina > 0
    ? BREATH_HOLD_SWAY_REDUCTION
    : 1;

  const swayX = noiseX * SWAY_AMPLITUDE * swayMultiplier;
  const swayY = noiseY * SWAY_AMPLITUDE * swayMultiplier;

  let breathStamina = state.breathStamina;
  if (isHolding && breathStamina > 0) {
    breathStamina = Math.max(0, breathStamina - dt);
  } else if (!isHolding && breathStamina < state.maxBreathStamina) {
    breathStamina = Math.min(state.maxBreathStamina, breathStamina + dt * BREATH_RECHARGE_RATE);
  }

  return {
    ...state,
    swayX,
    swayY,
    isHoldingBreath: isHolding && breathStamina > 0,
    breathStamina,
  };
}

export function toggleZoom(state: ScopeState): ScopeState {
  const currentIdx = ZOOM_LEVELS.indexOf(state.zoom as 1 | 2);
  const nextIdx = (currentIdx + 1) % ZOOM_LEVELS.length;
  return {
    ...state,
    zoom: ZOOM_LEVELS[nextIdx],
  };
}

export function resetScopeElapsedTime(): void {
  elapsedTime = 0;
}
