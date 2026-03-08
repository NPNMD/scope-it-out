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

const SWAY_AMPLITUDE_X = 8;
const SWAY_AMPLITUDE_Y = 6;
const SWAY_FREQUENCY_X = 0.4;
const SWAY_FREQUENCY_Y = 0.18;
const BREATH_HOLD_SWAY_REDUCTION = 0.3;
const MAX_BREATH_STAMINA = 3;
const BREATH_RECHARGE_RATE = 1;
const ZOOM_LEVELS = [1, 2] as const;
let dynamicMaxZoom = 2;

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

  const noiseX = perlin2d(elapsedTime * SWAY_FREQUENCY_X, 0);
  const breathY = Math.sin(elapsedTime * SWAY_FREQUENCY_Y * Math.PI * 2);

  const swayMultiplier = isHolding && state.breathStamina > 0
    ? BREATH_HOLD_SWAY_REDUCTION
    : 1;

  const swayX = noiseX * SWAY_AMPLITUDE_X * swayMultiplier;
  const swayY = breathY * SWAY_AMPLITUDE_Y * swayMultiplier;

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

export function toggleZoom(state: ScopeState, maxZoom?: number): ScopeState {
  const effectiveMax = maxZoom ?? dynamicMaxZoom;
  const zoomLevels: number[] = [1];
  if (effectiveMax >= 2) zoomLevels.push(2);
  if (effectiveMax >= 3) zoomLevels.push(3);
  if (effectiveMax >= 4) zoomLevels.push(4);
  if (effectiveMax >= 5) zoomLevels.push(5);

  const currentIdx = zoomLevels.indexOf(state.zoom);
  const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % zoomLevels.length : 0;
  return {
    ...state,
    zoom: zoomLevels[nextIdx],
  };
}

export function setDynamicMaxZoom(maxZoom: number): void {
  dynamicMaxZoom = maxZoom;
}

export function resetScopeElapsedTime(): void {
  elapsedTime = 0;
}

export interface WeaponScopeModifiers {
  swayMultiplier: number;
  swayXMultiplier: number;
  swayYMultiplier: number;
  maxZoom: number;
  breathDurationMod: number;
  scopeSpeedMult: number;
}

export function applyWeaponModifiers(
  state: ScopeState,
  dt: number,
  isHolding: boolean,
  modifiers: WeaponScopeModifiers
): ScopeState {
  elapsedTime += dt;

  const noiseX = perlin2d(elapsedTime * SWAY_FREQUENCY_X, 0);
  const breathY = Math.sin(elapsedTime * SWAY_FREQUENCY_Y * Math.PI * 2);

  const effectiveSwayX = SWAY_AMPLITUDE_X * modifiers.swayMultiplier * modifiers.swayXMultiplier;
  const effectiveSwayY = SWAY_AMPLITUDE_Y * modifiers.swayMultiplier * modifiers.swayYMultiplier;
  const holdReduction = isHolding && state.breathStamina > 0 ? BREATH_HOLD_SWAY_REDUCTION : 1;

  const swayX = noiseX * effectiveSwayX * holdReduction;
  const swayY = breathY * effectiveSwayY * holdReduction;

  const effectiveMaxBreath = MAX_BREATH_STAMINA + modifiers.breathDurationMod;

  let breathStamina = state.breathStamina;
  if (isHolding && breathStamina > 0) {
    breathStamina = Math.max(0, breathStamina - dt);
  } else if (!isHolding && breathStamina < effectiveMaxBreath) {
    breathStamina = Math.min(effectiveMaxBreath, breathStamina + dt * BREATH_RECHARGE_RATE);
  }

  return {
    ...state,
    swayX,
    swayY,
    isHoldingBreath: isHolding && breathStamina > 0,
    breathStamina,
    maxBreathStamina: effectiveMaxBreath,
  };
}
