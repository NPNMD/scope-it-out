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

  const noiseX = perlin2d(elapsedTime * SWAY_FREQUENCY, 0);
  const noiseY = perlin2d(0, elapsedTime * SWAY_FREQUENCY + 100);

  const effectiveSway = SWAY_AMPLITUDE * modifiers.swayMultiplier;
  const holdReduction = isHolding && state.breathStamina > 0 ? BREATH_HOLD_SWAY_REDUCTION : 1;

  const swayX = noiseX * effectiveSway * holdReduction;
  const swayY = noiseY * effectiveSway * holdReduction;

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
