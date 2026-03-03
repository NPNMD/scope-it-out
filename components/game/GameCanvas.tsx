import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { View, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import {
  Canvas,
  useImage,
  Group,
  Rect,
  Skia,
} from '@shopify/react-native-skia';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameLoop } from '@/engine/gameLoop';
import {
  Camera,
  clampCamera,
  getCanvasScale,
  INTERNAL_WIDTH,
  INTERNAL_HEIGHT,
} from '@/engine/camera';
import { NPC, updateNPC, spawnCrowdAndTarget, triggerFlee, triggerScatter } from '@/engine/npcManager';
import { getCrowdAssets, getTargetAssets, getEnvAsset, CROWD_COUNT } from '@/engine/assetRegistry';
import { generateCityGrid } from '@/engine/levelLayout';
import { ScopeState, createScopeState, updateScopePhysics, toggleZoom as toggleScopeZoom } from '@/engine/scopePhysics';
import { detectHit } from '@/engine/hitDetection';
import { SplatDecal, ScreenShake, processHitEffect, updateScreenShake, updateSplats } from '@/components/game/SplatEffect';
import { useInput } from '@/contexts/InputContext';
import { useGameState } from '@/contexts/GameStateContext';
import { GameColors } from '@/constants/colors';
import { EnvironmentRenderer } from './EnvironmentRenderer';
import { NpcLayer } from './NpcLayer';
import { ScopeVignette, ScopeCrosshair, getScopeRadius, getScopeMagnification } from './ScopeOverlay';
import { SplatLayer } from './SplatEffect';

const RENDER_THROTTLE_MS = 50;

export function GameCanvas() {
  const { width: deviceWidth, height: deviceHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { inputState, consumePanDelta, consumeFire } = useInput();
  const {
    updateScopeState,
    updateTimeRemaining,
    currentContract,
    completeContract,
    failContract,
    gamePhase,
  } = useGameState();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const availableHeight = deviceHeight - topInset - bottomInset;
  const { scale, offsetX, offsetY, viewportW, viewportH } = getCanvasScale(deviceWidth, availableHeight);

  const canvasWidth = deviceWidth;
  const canvasHeight = availableHeight;

  const crowdAssets = getCrowdAssets();
  const targetAssets = getTargetAssets();

  const onImgError = useCallback((err: Error) => {
    console.warn('Skia image load error:', err.message);
  }, []);

  const crowdImages = [
    useImage(crowdAssets[0], onImgError),
    useImage(crowdAssets[1], onImgError),
    useImage(crowdAssets[2], onImgError),
    useImage(crowdAssets[3], onImgError),
    useImage(crowdAssets[4], onImgError),
    useImage(crowdAssets[5], onImgError),
    useImage(crowdAssets[6], onImgError),
    useImage(crowdAssets[7], onImgError),
    useImage(crowdAssets[8], onImgError),
    useImage(crowdAssets[9], onImgError),
  ];

  const targetImagesList = [
    useImage(targetAssets[0], onImgError),
    useImage(targetAssets[1], onImgError),
    useImage(targetAssets[2], onImgError),
    useImage(targetAssets[3], onImgError),
    useImage(targetAssets[4], onImgError),
    useImage(targetAssets[5], onImgError),
    useImage(targetAssets[6], onImgError),
    useImage(targetAssets[7], onImgError),
    useImage(targetAssets[8], onImgError),
    useImage(targetAssets[9], onImgError),
  ];

  const sidewalkImg = useImage(getEnvAsset('tileset-sidewalk')!, onImgError);
  const roadImg = useImage(getEnvAsset('tileset-road')!, onImgError);
  const buildingApt = useImage(getEnvAsset('building-apartment-01')!, onImgError);
  const buildingOffice = useImage(getEnvAsset('building-office-01')!, onImgError);
  const buildingShop = useImage(getEnvAsset('building-shop-01')!, onImgError);
  const carImg1 = useImage(getEnvAsset('prop-car-01')!, onImgError);
  const carImg2 = useImage(getEnvAsset('prop-car-02')!, onImgError);
  const treeImg = useImage(getEnvAsset('prop-tree')!, onImgError);

  const envImages = useMemo(() => ({
    'tileset-sidewalk': sidewalkImg,
    'tileset-road': roadImg,
    'building-apartment-01': buildingApt,
    'building-office-01': buildingOffice,
    'building-shop-01': buildingShop,
    'prop-car-01': carImg1,
    'prop-car-02': carImg2,
    'prop-tree': treeImg,
  }), [sidewalkImg, roadImg, buildingApt, buildingOffice, buildingShop, carImg1, carImg2, treeImg]);

  const contractKey = currentContract?.contractIndex ?? -1;
  const targetIndex = currentContract?.targetIndex ?? 0;
  const crowdDensity = currentContract?.crowdDensity ?? 60;
  const timeLimit = currentContract?.timeLimit ?? 90;

  const layoutRef = useRef(generateCityGrid(targetIndex));
  const npcsRef = useRef<NPC[]>([]);
  const cameraRef = useRef<Camera>({ x: 0, y: 0, zoom: 1 });
  const scopeRef = useRef<ScopeState>(createScopeState());
  const splatsRef = useRef<SplatDecal[]>([]);
  const shakeRef = useRef<ScreenShake>({ active: false, duration: 0, elapsed: 0, intensity: 0, offsetX: 0, offsetY: 0 });
  const prevZoomRef = useRef(inputState.isZoomToggled);

  const shotsFiredRef = useRef(0);
  const civiliansKilledRef = useRef(0);
  const timeElapsedRef = useRef(0);
  const gameEndedRef = useRef(false);

  const [, setRenderTick] = useState(0);
  const lastRenderTime = useRef(0);

  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  const [scopeState, setScopeState] = useState<ScopeState>(createScopeState());
  const [splatDecals, setSplatDecals] = useState<SplatDecal[]>([]);
  const [screenShake, setScreenShake] = useState<ScreenShake>(shakeRef.current);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);

  useEffect(() => {
    if (gamePhase !== 'playing' || !currentContract) return;

    const layout = generateCityGrid(targetIndex);
    layoutRef.current = layout;

    npcsRef.current = spawnCrowdAndTarget(crowdDensity, CROWD_COUNT, targetIndex, layout);

    const cx = layout.worldWidth / 2 - viewportW / 2;
    const cy = layout.worldHeight / 2 - viewportH / 2;
    cameraRef.current = { x: cx, y: cy, zoom: 1 };
    scopeRef.current = createScopeState(cx, cy);
    splatsRef.current = [];
    shakeRef.current = { active: false, duration: 0, elapsed: 0, intensity: 0, offsetX: 0, offsetY: 0 };
    prevZoomRef.current = false;

    shotsFiredRef.current = 0;
    civiliansKilledRef.current = 0;
    timeElapsedRef.current = 0;
    gameEndedRef.current = false;

    setCamera({ x: cx, y: cy, zoom: 1 });
    setScopeState(scopeRef.current);
    setSplatDecals([]);
    setScreenShake(shakeRef.current);
    setTimeRemaining(currentContract.timeLimit);
  }, [contractKey, gamePhase]);

  const layout = layoutRef.current;

  const update = useCallback((dt: number) => {
    if (gameEndedRef.current) return;

    timeElapsedRef.current += dt;
    const remaining = Math.max(0, timeLimit - timeElapsedRef.current);

    if (remaining <= 0) {
      gameEndedRef.current = true;
      failContract('timeout', timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
      return;
    }

    const targetWasFleeing = npcsRef.current.some(n => n.isTarget && n.state === 'fleeing');

    for (const npc of npcsRef.current) {
      updateNPC(npc, dt);
    }

    if (targetWasFleeing) {
      const targetNpc = npcsRef.current.find(n => n.isTarget);
      if (targetNpc && !targetNpc.isAlive && targetNpc.state === 'dead') {
        gameEndedRef.current = true;
        failContract('escaped', timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
        return;
      }
    }

    const { dx, dy } = consumePanDelta();
    scopeRef.current.x += dx / scale;
    scopeRef.current.y += dy / scale;

    scopeRef.current = updateScopePhysics(scopeRef.current, dt, inputState.isHoldingBreath);

    if (inputState.isZoomToggled !== prevZoomRef.current) {
      prevZoomRef.current = inputState.isZoomToggled;
      scopeRef.current = toggleScopeZoom(scopeRef.current);
    }

    cameraRef.current = clampCamera({
      x: scopeRef.current.x,
      y: scopeRef.current.y,
      zoom: scopeRef.current.zoom,
    }, { width: layout.worldWidth, height: layout.worldHeight }, viewportW, viewportH);

    scopeRef.current.x = cameraRef.current.x;
    scopeRef.current.y = cameraRef.current.y;

    const fired = consumeFire();
    if (fired) {
      shotsFiredRef.current++;

      const crosshairWorldX = cameraRef.current.x + (viewportW / 2 + scopeRef.current.swayX) / cameraRef.current.zoom;
      const crosshairWorldY = cameraRef.current.y + (viewportH / 2 + scopeRef.current.swayY) / cameraRef.current.zoom;
      const crosshairWorld = { x: crosshairWorldX, y: crosshairWorldY };

      const hitResult = detectHit(crosshairWorld, npcsRef.current);
      const { splat, shake } = processHitEffect(hitResult, crosshairWorld);

      if (splat) {
        const MAX_SPLATS = 20;
        const newSplats = [...splatsRef.current, splat];
        splatsRef.current = newSplats.length > MAX_SPLATS
          ? newSplats.slice(newSplats.length - MAX_SPLATS)
          : newSplats;
      }
      if (shake) {
        shakeRef.current = shake;
      }

      if (hitResult.type === 'target') {
        gameEndedRef.current = true;
        triggerScatter(npcsRef.current, crosshairWorld);
        setTimeout(() => {
          completeContract(timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
        }, 1500);
      } else if (hitResult.type === 'civilian') {
        civiliansKilledRef.current++;
        const aliveTarget = npcsRef.current.find(n => n.isTarget && n.isAlive);
        if (aliveTarget) {
          triggerFlee(aliveTarget, { width: layout.worldWidth, height: layout.worldHeight });
        }
        triggerScatter(npcsRef.current, crosshairWorld);
      } else {
        triggerScatter(npcsRef.current, crosshairWorld, 100);
      }
    }

    splatsRef.current = updateSplats(splatsRef.current, dt);

    if (shakeRef.current.active) {
      shakeRef.current = updateScreenShake(shakeRef.current, dt);
    }

    const now = performance.now();
    if (now - lastRenderTime.current >= RENDER_THROTTLE_MS) {
      lastRenderTime.current = now;
      setCamera({ ...cameraRef.current });
      setScopeState({ ...scopeRef.current });
      setSplatDecals([...splatsRef.current]);
      setScreenShake({ ...shakeRef.current });
      const tr = Math.max(0, timeLimit - timeElapsedRef.current);
      setTimeRemaining(tr);
      updateScopeState({ ...scopeRef.current });
      updateTimeRemaining(tr);
      setRenderTick(t => t + 1);
    }
  }, [scale, viewportW, viewportH, inputState.isHoldingBreath, inputState.isZoomToggled, timeLimit, completeContract, failContract, updateTimeRemaining]);

  const isPlaying = gamePhase === 'playing' && !gameEndedRef.current;
  useGameLoop(update, isPlaying);

  const allImagesLoaded = sidewalkImg !== null && crowdImages.some(img => img !== null);

  const sortedNpcs = [...npcsRef.current].sort((a, b) => a.zIndex - b.zIndex);

  const shakeOffsetX = screenShake.active ? screenShake.offsetX : 0;
  const shakeOffsetY = screenShake.active ? screenShake.offsetY : 0;

  const centerX = viewportW / 2;
  const centerY = viewportH / 2;
  const scopeRadius = getScopeRadius(scopeState.zoom);
  const scopeMag = getScopeMagnification(scopeState.zoom);

  const scopeClip = useMemo(() => {
    const p = Skia.Path.Make();
    p.addCircle(centerX, centerY, scopeRadius);
    return p;
  }, [scopeRadius, centerX, centerY]);

  return (
    <View style={[styles.container, { backgroundColor: GameColors.background }]}>
      <View style={{ height: topInset }} />
      <Canvas
        style={{
          width: canvasWidth,
          height: canvasHeight,
        }}
      >
        <Rect x={0} y={0} width={canvasWidth} height={canvasHeight} color="#1a1a2e" />

        {allImagesLoaded && (
          <Group transform={[{ scale }]}>
            <Group transform={[
              { translateX: -camera.x + shakeOffsetX },
              { translateY: -camera.y + shakeOffsetY },
            ]}>
              <EnvironmentRenderer
                layout={layout}
                images={envImages}
                camera={camera}
                viewportW={viewportW}
                viewportH={viewportH}
              />

              <NpcLayer
                npcs={sortedNpcs}
                crowdImages={crowdImages}
                targetImages={targetImagesList}
                camera={camera}
                viewportW={viewportW}
                viewportH={viewportH}
              />

              <SplatLayer decals={splatDecals} />
            </Group>

            <ScopeVignette
              scopeState={scopeState}
              canvasScale={scale}
              viewportW={viewportW}
              viewportH={viewportH}
            />

            <Group clip={scopeClip}>
              <Rect x={0} y={0} width={viewportW} height={viewportH} color="#1a1a2e" />
              <Group transform={[
                { translateX: shakeOffsetX },
                { translateY: shakeOffsetY },
                { translateX: centerX },
                { translateY: centerY },
                { scale: scopeMag },
                { translateX: -centerX },
                { translateY: -centerY },
                { translateX: -camera.x },
                { translateY: -camera.y },
              ]}>
                <EnvironmentRenderer
                  layout={layout}
                  images={envImages}
                  camera={camera}
                  viewportW={viewportW}
                  viewportH={viewportH}
                />

                <NpcLayer
                  npcs={sortedNpcs}
                  crowdImages={crowdImages}
                  targetImages={targetImagesList}
                  camera={camera}
                  viewportW={viewportW}
                  viewportH={viewportH}
                />

                <SplatLayer decals={splatDecals} />
              </Group>
            </Group>

            <ScopeCrosshair
              scopeState={scopeState}
              canvasScale={scale}
              viewportW={viewportW}
              viewportH={viewportH}
            />
          </Group>
        )}

        {!allImagesLoaded && (
          <Rect x={canvasWidth / 2 - 60} y={canvasHeight / 2 - 10} width={120} height={20} color="#333355" />
        )}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
