import React, { useMemo } from 'react';
import {
  Group,
  Circle,
  Line,
  Path,
  Skia,
  vec,
  FillType,
} from '@shopify/react-native-skia';
import { INTERNAL_WIDTH, INTERNAL_HEIGHT } from '@/engine/camera';
import { ScopeState } from '@/engine/scopePhysics';
import { GameColors } from '@/constants/colors';

interface ScopeOverlayProps {
  scopeState: ScopeState;
  canvasScale: number;
  viewportW?: number;
  viewportH?: number;
}

export const SCOPE_RADIUS_1X = Math.min(INTERNAL_WIDTH, INTERNAL_HEIGHT) * 0.38;
export const SCOPE_BASE_MAG = 1.8;
const CROSSHAIR_SIZE = 14;
const CROSSHAIR_GAP = 4;
const CROSSHAIR_THICKNESS = 1.5;
const RING_THICKNESS = 2;

export function getScopeRadius(zoom: number): number {
  return SCOPE_RADIUS_1X / zoom;
}

export function getScopeMagnification(zoom: number): number {
  return SCOPE_BASE_MAG + (zoom - 1) * 0.8;
}

export function ScopeVignette({ scopeState, viewportW, viewportH }: ScopeOverlayProps) {
  const vw = viewportW ?? INTERNAL_WIDTH;
  const vh = viewportH ?? INTERNAL_HEIGHT;
  const centerX = vw / 2;
  const centerY = vh / 2;
  const scopeRadius = getScopeRadius(scopeState.zoom);

  const vignettePath = useMemo(() => {
    const p = Skia.Path.Make();
    p.addRect(Skia.XYWHRect(0, 0, vw, vh));
    p.addCircle(centerX, centerY, scopeRadius);
    p.setFillType(FillType.EvenOdd);
    return p;
  }, [scopeRadius, centerX, centerY, vw, vh]);

  return (
    <Group>
      <Path
        path={vignettePath}
        color="rgba(0, 0, 0, 0.82)"
      />
    </Group>
  );
}

export function ScopeCrosshair({ scopeState, viewportW, viewportH }: ScopeOverlayProps) {
  const vw = viewportW ?? INTERNAL_WIDTH;
  const vh = viewportH ?? INTERNAL_HEIGHT;
  const centerX = vw / 2;
  const centerY = vh / 2;
  const scopeRadius = getScopeRadius(scopeState.zoom);

  const crossX = centerX + scopeState.swayX;
  const crossY = centerY + scopeState.swayY;

  return (
    <Group>
      <Circle
        cx={centerX}
        cy={centerY}
        r={scopeRadius}
        color={GameColors.scopeRing}
        style="stroke"
        strokeWidth={RING_THICKNESS}
      />
      <Circle
        cx={centerX}
        cy={centerY}
        r={scopeRadius + RING_THICKNESS}
        color="rgba(170, 170, 170, 0.3)"
        style="stroke"
        strokeWidth={0.5}
      />

      <Line
        p1={vec(crossX - CROSSHAIR_SIZE, crossY)}
        p2={vec(crossX - CROSSHAIR_GAP, crossY)}
        color={GameColors.crosshairRed}
        strokeWidth={CROSSHAIR_THICKNESS}
      />
      <Line
        p1={vec(crossX + CROSSHAIR_GAP, crossY)}
        p2={vec(crossX + CROSSHAIR_SIZE, crossY)}
        color={GameColors.crosshairRed}
        strokeWidth={CROSSHAIR_THICKNESS}
      />
      <Line
        p1={vec(crossX, crossY - CROSSHAIR_SIZE)}
        p2={vec(crossX, crossY - CROSSHAIR_GAP)}
        color={GameColors.crosshairRed}
        strokeWidth={CROSSHAIR_THICKNESS}
      />
      <Line
        p1={vec(crossX, crossY + CROSSHAIR_GAP)}
        p2={vec(crossX, crossY + CROSSHAIR_SIZE)}
        color={GameColors.crosshairRed}
        strokeWidth={CROSSHAIR_THICKNESS}
      />

      <Circle
        cx={crossX}
        cy={crossY}
        r={1.5}
        color={GameColors.crosshairRed}
      />
    </Group>
  );
}
