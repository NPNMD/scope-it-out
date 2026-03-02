import React, { useCallback, useMemo, useRef, useState } from 'react';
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
  createCamera,
  clampCamera,
  getCanvasScale,
  INTERNAL_WIDTH,
  INTERNAL_HEIGHT,
} from '@/engine/camera';
import { NPC, updateNPC, spawnCrowd, spawnTarget, triggerFlee, triggerScatter } from '@/engine/npcManager';
import { getCrowdAssets, getTargetAssets, getEnvAsset, CROWD_COUNT } from '@/engine/assetRegistry';
import { CITY_BLOCK_LAYOUT } from '@/engine/levelLayout';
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

interface GameCanvasProps {
  isPaused?: boolean;
}

export function GameCanvas({ isPaused = false }: GameCanvasProps) {
  const { width: deviceWidth, height: deviceHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { inputState, consumePanDelta, consumeFire } = useInput();
  const { updateScopeState } = useGameState();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const availableHeight = deviceHeight - topInset - bottomInset;
  const { scale, offsetX, offsetY } = getCanvasScale(deviceWidth, availableHeight);

  const canvasWidth = INTERNAL_WIDTH * scale;
  const canvasHeight = INTERNAL_HEIGHT * scale;

  const layout = CITY_BLOCK_LAYOUT;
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

  const targetIndex = layout.targetSpriteIndex ?? 0;

  const initialNpcs = useMemo(() => {
    const crowd = spawnCrowd(layout.crowdDensity, CROWD_COUNT, layout);
    const target = spawnTarget(targetIndex, layout);
    return [...crowd, target];
  }, []);
  const npcsRef = useRef<NPC[]>(initialNpcs);

  const cameraRef = useRef<Camera>({
    x: layout.worldWidth / 2 - INTERNAL_WIDTH / 2,
    y: layout.worldHeight / 2 - INTERNAL_HEIGHT / 2,
    zoom: 1,
  });
  const scopeRef = useRef<ScopeState>(createScopeState(
    layout.worldWidth / 2 - INTERNAL_WIDTH / 2,
    layout.worldHeight / 2 - INTERNAL_HEIGHT / 2
  ));
  const splatsRef = useRef<SplatDecal[]>([]);
  const shakeRef = useRef<ScreenShake>({ active: false, duration: 0, elapsed: 0, intensity: 0, offsetX: 0, offsetY: 0 });
  const prevZoomRef = useRef(inputState.isZoomToggled);

  const [, setRenderTick] = useState(0);
  const lastRenderTime = useRef(0);

  const [camera, setCamera] = useState<Camera>(() => ({
    x: layout.worldWidth / 2 - INTERNAL_WIDTH / 2,
    y: layout.worldHeight / 2 - INTERNAL_HEIGHT / 2,
    zoom: 1,
  }));
  const [scopeState, setScopeState] = useState<ScopeState>(scopeRef.current);
  const [splatDecals, setSplatDecals] = useState<SplatDecal[]>([]);
  const [screenShake, setScreenShake] = useState<ScreenShake>(shakeRef.current);

  const update = useCallback((dt: number) => {
    for (const npc of npcsRef.current) {
      updateNPC(npc, dt);
    }

    const { dx, dy } = consumePanDelta();

    const newScopeX = scopeRef.current.x + dx / scale;
    const newScopeY = scopeRef.current.y + dy / scale;
    scopeRef.current.x = newScopeX;
    scopeRef.current.y = newScopeY;

    scopeRef.current = updateScopePhysics(scopeRef.current, dt, inputState.isHoldingBreath);

    if (inputState.isZoomToggled !== prevZoomRef.current) {
      prevZoomRef.current = inputState.isZoomToggled;
      scopeRef.current = toggleScopeZoom(scopeRef.current);
    }

    cameraRef.current = clampCamera({
      x: scopeRef.current.x,
      y: scopeRef.current.y,
      zoom: scopeRef.current.zoom,
    }, { width: layout.worldWidth, height: layout.worldHeight });

    scopeRef.current.x = cameraRef.current.x;
    scopeRef.current.y = cameraRef.current.y;

    const fired = consumeFire();
    if (fired) {
      const crosshairWorldX = cameraRef.current.x + (INTERNAL_WIDTH / 2 + scopeRef.current.swayX) / cameraRef.current.zoom;
      const crosshairWorldY = cameraRef.current.y + (INTERNAL_HEIGHT / 2 + scopeRef.current.swayY) / cameraRef.current.zoom;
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

      if (hitResult.type === 'civilian') {
        const targetNpc = npcsRef.current.find(n => n.isTarget && n.isAlive);
        if (targetNpc) {
          triggerFlee(targetNpc, { width: layout.worldWidth, height: layout.worldHeight });
        }
        triggerScatter(npcsRef.current, crosshairWorld);
      } else if (hitResult.type === 'target') {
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
      updateScopeState({ ...scopeRef.current });
      setRenderTick(t => t + 1);
    }
  }, [scale, inputState.isHoldingBreath, inputState.isZoomToggled]);

  useGameLoop(update, !isPaused);

  const allImagesLoaded = sidewalkImg !== null && crowdImages.some(img => img !== null);

  const sortedNpcs = [...npcsRef.current].sort((a, b) => a.zIndex - b.zIndex);

  const shakeOffsetX = screenShake.active ? screenShake.offsetX : 0;
  const shakeOffsetY = screenShake.active ? screenShake.offsetY : 0;

  const centerX = INTERNAL_WIDTH / 2;
  const centerY = INTERNAL_HEIGHT / 2;
  const scopeRadius = getScopeRadius(scopeState.zoom);
  const scopeMag = getScopeMagnification(scopeState.zoom);

  const scopeClip = useMemo(() => {
    const p = Skia.Path.Make();
    p.addCircle(centerX, centerY, scopeRadius);
    return p;
  }, [scopeRadius, centerX, centerY]);

  return (
    <View style={[styles.container, { backgroundColor: GameColors.background }]}>
      <View style={{ height: topInset + offsetY }} />
      <Canvas
        style={{
          width: canvasWidth,
          height: canvasHeight,
          marginLeft: offsetX,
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
              />

              <NpcLayer
                npcs={sortedNpcs}
                crowdImages={crowdImages}
                targetImages={targetImagesList}
                camera={camera}
              />

              <SplatLayer decals={splatDecals} />
            </Group>

            <ScopeVignette
              scopeState={scopeState}
              canvasScale={scale}
            />

            <Group clip={scopeClip}>
              <Rect x={0} y={0} width={INTERNAL_WIDTH} height={INTERNAL_HEIGHT} color="#1a1a2e" />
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
                />

                <NpcLayer
                  npcs={sortedNpcs}
                  crowdImages={crowdImages}
                  targetImages={targetImagesList}
                  camera={camera}
                />

                <SplatLayer decals={splatDecals} />
              </Group>
            </Group>

            <ScopeCrosshair
              scopeState={scopeState}
              canvasScale={scale}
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
