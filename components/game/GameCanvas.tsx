import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import ScorePopup from '@/components/hud/ScorePopup';
import { calculateBountyScore, BountyPerformance } from '@/engine/scoreCalculator';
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
import { generateLocationLayout } from '@/engine/locationManager';
import { ScopeState, createScopeState, updateScopePhysics, toggleZoom as toggleScopeZoom, applyWeaponModifiers, setDynamicMaxZoom } from '@/engine/scopePhysics';
import { getWeaponStats, getWeaponDefinition, getEffectiveWeaponMods } from '@/engine/weaponSystem';
import { WEAPON_MOD_CATALOG } from '@/engine/cardSystem';
import { getItemDefinition } from '@/engine/itemSystem';
import { detectHit } from '@/engine/hitDetection';
import { SplatDecal, ScreenShake, processHitEffect, updateScreenShake, updateSplats } from '@/components/game/SplatEffect';
import { useInput } from '@/contexts/InputContext';
import { useGameState } from '@/contexts/GameStateContext';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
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
    targetIndex: stateTargetIndex,
    targetIndices,
    targetsPerBounty,
    targetsKilledInBounty,
    bulletsRemaining,
    fireBullet,
    recordTargetKill,
    recordHeadshot,
    completeBounty,
    failBounty,
    gamePhase,
    levelConfig,
    currentBountyIndex,
    equippedWeaponId,
    equippedMods,
    weaponParts,
    activeConsumableIds,
    ownedItems,
    levelScore,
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
    useImage(targetAssets[10], onImgError),
    useImage(targetAssets[11], onImgError),
    useImage(targetAssets[12], onImgError),
    useImage(targetAssets[13], onImgError),
    useImage(targetAssets[14], onImgError),
    useImage(targetAssets[15], onImgError),
    useImage(targetAssets[16], onImgError),
    useImage(targetAssets[17], onImgError),
    useImage(targetAssets[18], onImgError),
    useImage(targetAssets[19], onImgError),
    useImage(targetAssets[20], onImgError),
    useImage(targetAssets[21], onImgError),
    useImage(targetAssets[22], onImgError),
    useImage(targetAssets[23], onImgError),
    useImage(targetAssets[24], onImgError),
    useImage(targetAssets[25], onImgError),
    useImage(targetAssets[26], onImgError),
    useImage(targetAssets[27], onImgError),
    useImage(targetAssets[28], onImgError),
    useImage(targetAssets[29], onImgError),
    useImage(targetAssets[30], onImgError),
    useImage(targetAssets[31], onImgError),
    useImage(targetAssets[32], onImgError),
    useImage(targetAssets[33], onImgError),
    useImage(targetAssets[34], onImgError),
    useImage(targetAssets[35], onImgError),
    useImage(targetAssets[36], onImgError),
    useImage(targetAssets[37], onImgError),
    useImage(targetAssets[38], onImgError),
    useImage(targetAssets[39], onImgError),
    useImage(targetAssets[40], onImgError),
    useImage(targetAssets[41], onImgError),
    useImage(targetAssets[42], onImgError),
    useImage(targetAssets[43], onImgError),
    useImage(targetAssets[44], onImgError),
    useImage(targetAssets[45], onImgError),
    useImage(targetAssets[46], onImgError),
    useImage(targetAssets[47], onImgError),
    useImage(targetAssets[48], onImgError),
    useImage(targetAssets[49], onImgError),
  ];

  const cityBackground = useImage(getEnvAsset('city-background')!, onImgError);

  const envImages = useMemo(() => ({} as Record<string, any>), []);

  const bountyKey = `${currentBountyIndex}-${gamePhase}`;
  const targetIndex = stateTargetIndex;
  const allTargetIndices = targetIndices;
  const crowdDensity = levelConfig?.crowdDensity ?? 150;
  const weaponMods = useMemo(() => getEffectiveWeaponMods(equippedWeaponId, equippedMods, WEAPON_MOD_CATALOG, weaponParts), [equippedWeaponId, equippedMods, weaponParts]);

  const consumableExtraTime = useMemo(() => {
    let extra = 0;
    for (const cid of activeConsumableIds) {
      const cDef = getItemDefinition(cid);
      if (cDef?.effect.tempTime) extra += cDef.effect.tempTime;
    }
    return extra;
  }, [activeConsumableIds]);

  const timeLimit = (levelConfig?.timeLimit ?? 90) + consumableExtraTime;

  const locationId = levelConfig?.locationId ?? 'downtown';
  const layoutRef = useRef(generateLocationLayout(locationId, targetIndex));
  const npcsRef = useRef<NPC[]>([]);
  const cameraRef = useRef<Camera>({ x: 0, y: 0, zoom: 1 });
  const scopeRef = useRef<ScopeState>(createScopeState());
  const splatsRef = useRef<SplatDecal[]>([]);
  const shakeRef = useRef<ScreenShake>({ active: false, duration: 0, elapsed: 0, intensity: 0, offsetX: 0, offsetY: 0 });
  const prevZoomRef = useRef(inputState.isZoomToggled);

  const bulletsRemainingRef = useRef(0);
  const shotsFiredRef = useRef(0);
  const civiliansKilledRef = useRef(0);
  const timeElapsedRef = useRef(0);
  const gameEndedRef = useRef(false);
  const consumablesAppliedRef = useRef(false);
  const intelHighlightTimeRef = useRef(0);
  const targetsKilledRef = useRef(0);
  const totalTargetsRef = useRef(targetsPerBounty);

  const [, setRenderTick] = useState(0);
  const lastRenderTime = useRef(0);

  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  const [scopeState, setScopeState] = useState<ScopeState>(createScopeState());
  const [splatDecals, setSplatDecals] = useState<SplatDecal[]>([]);
  const [screenShake, setScreenShake] = useState<ScreenShake>(shakeRef.current);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);
  const [highlightTarget, setHighlightTarget] = useState(false);

  const [killPopup, setKillPopup] = useState<{ baseCash: number; multiplier: number; runningTotal: number } | null>(null);
  const [showKillPopup, setShowKillPopup] = useState(false);

  const [countdownPhase, setCountdownPhase] = useState<'loading' | 'countdown' | 'go' | 'done'>('done');
  const [countdownNumber, setCountdownNumber] = useState(3);
  const countdownActiveRef = useRef(false);
  const sceneReadyRef = useRef(false);
  const loadingFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const countdownScale = useSharedValue(1);
  const countdownOpacity = useSharedValue(1);

  const allImagesLoaded = cityBackground !== null && crowdImages.some(img => img !== null);

  useEffect(() => {
    if (gamePhase !== 'playing' || !levelConfig) return;

    const currentLocationId = levelConfig.locationId ?? 'downtown';
    const layout = generateLocationLayout(currentLocationId, targetIndex);
    layoutRef.current = layout;

    npcsRef.current = spawnCrowdAndTarget(crowdDensity, CROWD_COUNT, targetIndex, layout, allTargetIndices);

    const cx = layout.worldWidth / 2 - viewportW / 2;
    const cy = layout.worldHeight / 2 - viewportH / 2;
    cameraRef.current = { x: cx, y: cy, zoom: 1 };
    scopeRef.current = createScopeState(cx, cy);
    splatsRef.current = [];
    shakeRef.current = { active: false, duration: 0, elapsed: 0, intensity: 0, offsetX: 0, offsetY: 0 };
    prevZoomRef.current = false;
    prevScopeActiveRef.current = false;
    setIsScopeActive(false);
    setShowKillPopup(false);
    setKillPopup(null);

    bulletsRemainingRef.current = bulletsRemaining;
    shotsFiredRef.current = 0;
    civiliansKilledRef.current = 0;
    timeElapsedRef.current = 0;
    gameEndedRef.current = false;
    consumablesAppliedRef.current = false;
    intelHighlightTimeRef.current = 0;
    targetsKilledRef.current = 0;
    totalTargetsRef.current = allTargetIndices.length;

    let extraTime = 0;
    let extraBullets = 0;
    let highlightDuration = 0;
    for (const cid of activeConsumableIds) {
      const cDef = getItemDefinition(cid);
      if (!cDef) continue;
      if (cDef.effect.tempTime) extraTime += cDef.effect.tempTime;
      if (cDef.effect.tempBullets) extraBullets += cDef.effect.tempBullets;
      if (cDef.effect.targetHighlight) highlightDuration += cDef.effect.targetHighlight;
    }

    if (extraBullets > 0) {
      bulletsRemainingRef.current += extraBullets;
    }
    intelHighlightTimeRef.current = highlightDuration + weaponMods.targetHighlightTime;
    consumablesAppliedRef.current = true;
    setDynamicMaxZoom(weaponMods.maxZoom);

    setCamera({ x: cx, y: cy, zoom: 1 });
    setScopeState(scopeRef.current);
    setSplatDecals([]);
    setScreenShake(shakeRef.current);
    setTimeRemaining(levelConfig.timeLimit + extraTime);

    countdownActiveRef.current = true;
    sceneReadyRef.current = false;
    setCountdownPhase('loading');
    setCountdownNumber(3);

    if (loadingFallbackRef.current) clearTimeout(loadingFallbackRef.current);
    loadingFallbackRef.current = setTimeout(() => {
      loadingFallbackRef.current = null;
      sceneReadyRef.current = true;
      setCountdownPhase(prev => prev === 'loading' ? 'countdown' : prev);
      setCountdownNumber(3);
    }, 3000);
  }, [bountyKey]);

  useEffect(() => {
    if (countdownPhase !== 'loading') return;
    if (!allImagesLoaded) return;

    if (loadingFallbackRef.current) {
      clearTimeout(loadingFallbackRef.current);
      loadingFallbackRef.current = null;
    }

    sceneReadyRef.current = true;
    setCountdownPhase('countdown');
    setCountdownNumber(3);
  }, [countdownPhase, allImagesLoaded]);

  const countdownTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (countdownPhase !== 'countdown') return;

    countdownTimersRef.current.forEach(t => clearTimeout(t));
    countdownTimersRef.current = [];

    const animateNumber = (scale: number, damping: number, stiffness: number, fadeDelay: number) => {
      countdownScale.value = scale;
      countdownOpacity.value = 1;
      countdownScale.value = withSpring(1, { damping, stiffness });
      countdownOpacity.value = withDelay(fadeDelay, withTiming(0, { duration: 200 }));
    };

    animateNumber(2, 8, 300, 600);

    countdownTimersRef.current.push(setTimeout(() => {
      setCountdownNumber(2);
      animateNumber(2, 8, 300, 600);
    }, 900));

    countdownTimersRef.current.push(setTimeout(() => {
      setCountdownNumber(1);
      animateNumber(2, 8, 300, 600);
    }, 1800));

    countdownTimersRef.current.push(setTimeout(() => {
      setCountdownPhase('go');
      animateNumber(3, 6, 250, 400);
    }, 2700));

    countdownTimersRef.current.push(setTimeout(() => {
      countdownActiveRef.current = false;
      setCountdownPhase('done');
    }, 3300));
  }, [countdownPhase === 'countdown']);

  const countdownAnimStyle = useAnimatedStyle(() => ({
    opacity: countdownOpacity.value,
    transform: [{ scale: countdownScale.value }],
  }));

  const layout = layoutRef.current;

  const prevScopeActiveRef = useRef(inputState.isScopeActive);
  const [isScopeActive, setIsScopeActive] = useState(false);

  const MAP_ZOOM = useMemo(() => {
    const zoomX = viewportW / layout.worldWidth;
    const zoomY = viewportH / layout.worldHeight;
    return Math.max(zoomX, zoomY) * 1.05;
  }, [viewportW, viewportH, layout.worldWidth, layout.worldHeight]);

  const update = useCallback((dt: number) => {
    if (gameEndedRef.current) return;
    if (countdownActiveRef.current) return;

    timeElapsedRef.current += dt;
    const remaining = Math.max(0, timeLimit - timeElapsedRef.current);

    if (remaining <= 0) {
      gameEndedRef.current = true;
      failBounty('timeout', timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
      return;
    }

    if (intelHighlightTimeRef.current > 0) {
      intelHighlightTimeRef.current = Math.max(0, intelHighlightTimeRef.current - dt);
    }

    for (const npc of npcsRef.current) {
      updateNPC(npc, dt);
    }

    if (inputState.isScopeActive !== prevScopeActiveRef.current) {
      prevScopeActiveRef.current = inputState.isScopeActive;
      if (inputState.isScopeActive) {
        scopeRef.current.x = cameraRef.current.x;
        scopeRef.current.y = cameraRef.current.y;
      }
      setIsScopeActive(inputState.isScopeActive);
    }

    const scopeOn = inputState.isScopeActive;

    const { dx, dy } = consumePanDelta();
    const panSpeed = weaponMods.scopeSpeedMult;
    if (scopeOn) {
      scopeRef.current.x += (dx / scale) * panSpeed;
      scopeRef.current.y += (dy / scale) * panSpeed;
      scopeRef.current = applyWeaponModifiers(scopeRef.current, dt, inputState.isHoldingBreath, {
        swayMultiplier: weaponMods.swayMultiplier,
        swayXMultiplier: weaponMods.swayXMultiplier,
        swayYMultiplier: weaponMods.swayYMultiplier,
        maxZoom: weaponMods.maxZoom,
        breathDurationMod: weaponMods.breathDurationMod,
        scopeSpeedMult: weaponMods.scopeSpeedMult,
      });
    } else {
      cameraRef.current.x += dx / scale;
      cameraRef.current.y += dy / scale;
      scopeRef.current.x = cameraRef.current.x;
      scopeRef.current.y = cameraRef.current.y;
      scopeRef.current.swayX = 0;
      scopeRef.current.swayY = 0;
    }

    if (inputState.isZoomToggled !== prevZoomRef.current) {
      prevZoomRef.current = inputState.isZoomToggled;
      if (scopeOn) {
        scopeRef.current = toggleScopeZoom(scopeRef.current, weaponMods.maxZoom);
      }
    }

    if (scopeOn) {
      cameraRef.current = clampCamera({
        x: scopeRef.current.x,
        y: scopeRef.current.y,
        zoom: scopeRef.current.zoom,
      }, { width: layout.worldWidth, height: layout.worldHeight }, viewportW, viewportH);
      scopeRef.current.x = cameraRef.current.x;
      scopeRef.current.y = cameraRef.current.y;
    } else {
      cameraRef.current = clampCamera({
        x: cameraRef.current.x,
        y: cameraRef.current.y,
        zoom: MAP_ZOOM,
      }, { width: layout.worldWidth, height: layout.worldHeight }, viewportW, viewportH);
    }

    const fired = consumeFire();
    if (fired && scopeOn) {
      if (bulletsRemainingRef.current <= 0) {
        return;
      }

      const newBullets = fireBullet();
      bulletsRemainingRef.current = newBullets;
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

      const isTargetHit = hitResult.type === 'headshot' || hitResult.type === 'bodyshot';

      if (isTargetHit) {
        targetsKilledRef.current++;
        recordTargetKill(hitResult.npc?.spriteSheetIndex);
        if (hitResult.type === 'headshot') {
          recordHeadshot();
        }
        triggerScatter(npcsRef.current, crosshairWorld);

        const perf: BountyPerformance = {
          targetKilled: true,
          isHeadshot: hitResult.type === 'headshot',
          shotsFired: shotsFiredRef.current,
          civiliansKilled: civiliansKilledRef.current,
          timeElapsed: timeElapsedRef.current,
          timeLimit: levelConfig?.timeLimit ?? 90,
          crowdDensity: levelConfig?.crowdDensity ?? 150,
          consecutiveKills: 0,
        };
        const preview = calculateBountyScore(
          levelConfig?.baseCashPerBounty ?? 400,
          perf,
          ownedItems,
          activeConsumableIds
        );
        setKillPopup({
          baseCash: preview.adjustedBaseCash + preview.flatCashBonus,
          multiplier: preview.totalMult,
          runningTotal: levelScore + preview.bountyScore,
        });
        setShowKillPopup(true);

        if (targetsKilledRef.current >= totalTargetsRef.current) {
          gameEndedRef.current = true;
          setTimeout(() => {
            completeBounty(timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
          }, 1500);
        }
      } else if (hitResult.type === 'civilian') {
        civiliansKilledRef.current++;
        triggerScatter(npcsRef.current, crosshairWorld);
      } else {
        triggerScatter(npcsRef.current, crosshairWorld, 100);
      }

      if (newBullets <= 0 && !isTargetHit) {
        gameEndedRef.current = true;
        setTimeout(() => {
          failBounty('noAmmo', timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
        }, 800);
      }

      if (newBullets <= 0 && isTargetHit && targetsKilledRef.current < totalTargetsRef.current) {
        gameEndedRef.current = true;
        setTimeout(() => {
          failBounty('noAmmo', timeElapsedRef.current, shotsFiredRef.current, civiliansKilledRef.current);
        }, 800);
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
      setHighlightTarget(intelHighlightTimeRef.current > 0);
      setRenderTick(t => t + 1);
    }
  }, [scale, viewportW, viewportH, inputState.isHoldingBreath, inputState.isZoomToggled, inputState.isScopeActive, timeLimit, completeBounty, failBounty, fireBullet, updateTimeRemaining, MAP_ZOOM, weaponMods]);

  const isPlaying = gamePhase === 'playing' && !gameEndedRef.current;
  useGameLoop(update, isPlaying);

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

  const mapViewZoom = MAP_ZOOM;
  const effectiveCamera = isScopeActive ? camera : { ...camera, zoom: mapViewZoom };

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
              { translateX: shakeOffsetX },
              { translateY: shakeOffsetY },
              { translateX: centerX },
              { translateY: centerY },
              { scale: isScopeActive ? 1 : mapViewZoom },
              { translateX: -centerX },
              { translateY: -centerY },
              { translateX: -camera.x },
              { translateY: -camera.y },
            ]}>
              <EnvironmentRenderer
                layout={layout}
                images={envImages}
                camera={effectiveCamera}
                viewportW={viewportW}
                viewportH={viewportH}
                backgroundImage={cityBackground}
              />

              <NpcLayer
                npcs={sortedNpcs}
                crowdImages={crowdImages}
                targetImages={targetImagesList}
                camera={effectiveCamera}
                viewportW={viewportW}
                viewportH={viewportH}
                highlightTarget={highlightTarget}
              />

              <SplatLayer decals={splatDecals} />
            </Group>

            {isScopeActive && (
              <>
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
                      backgroundImage={cityBackground}
                    />

                    <NpcLayer
                      npcs={sortedNpcs}
                      crowdImages={crowdImages}
                      targetImages={targetImagesList}
                      camera={camera}
                      viewportW={viewportW}
                      viewportH={viewportH}
                      highlightTarget={highlightTarget}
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
              </>
            )}
          </Group>
        )}

        {!allImagesLoaded && (
          <Rect x={canvasWidth / 2 - 60} y={canvasHeight / 2 - 10} width={120} height={20} color="#333355" />
        )}
      </Canvas>

      {countdownPhase !== 'done' && (
        <View style={styles.countdownOverlay} pointerEvents="none">
          {countdownPhase === 'loading' && (
            <Text style={styles.countdownLoading}>LOADING...</Text>
          )}
          {countdownPhase === 'countdown' && (
            <Animated.View style={countdownAnimStyle}>
              <Text style={styles.countdownText}>{countdownNumber}</Text>
            </Animated.View>
          )}
          {countdownPhase === 'go' && (
            <Animated.View style={countdownAnimStyle}>
              <Text style={styles.countdownGo}>GO</Text>
            </Animated.View>
          )}
        </View>
      )}

      {showKillPopup && killPopup && (
        <ScorePopup
          baseCash={killPopup.baseCash}
          multiplier={killPopup.multiplier}
          visible={showKillPopup}
          mode="quick"
          runningTotal={killPopup.runningTotal}
          onComplete={() => {
            setShowKillPopup(false);
            setKillPopup(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 50,
  },
  countdownLoading: {
    color: GameColors.textMuted,
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    letterSpacing: 4,
  },
  countdownText: {
    color: '#FFFFFF',
    fontSize: 40,
    fontFamily: PIXEL_FONT,
    textShadowColor: 'rgba(255, 68, 68, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  countdownGo: {
    color: GameColors.cashGreen,
    fontSize: 34,
    fontFamily: PIXEL_FONT,
    letterSpacing: 8,
    textShadowColor: 'rgba(0, 255, 136, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
});
