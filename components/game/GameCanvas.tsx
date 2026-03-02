import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import {
  Canvas,
  useImage,
  Group,
  Rect,
} from '@shopify/react-native-skia';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameLoop } from '@/engine/gameLoop';
import {
  Camera,
  createCamera,
  getCanvasScale,
  INTERNAL_WIDTH,
  INTERNAL_HEIGHT,
} from '@/engine/camera';
import { NPC, updateNPC, spawnCrowd } from '@/engine/npcManager';
import { getCrowdAssets, getTargetAssets, getEnvAsset, CROWD_COUNT } from '@/engine/assetRegistry';
import { CITY_BLOCK_LAYOUT } from '@/engine/levelLayout';
import { GameColors } from '@/constants/colors';
import { EnvironmentRenderer } from './EnvironmentRenderer';
import { NpcLayer } from './NpcLayer';

const RENDER_THROTTLE_MS = 50;

interface GameCanvasProps {
  isPaused?: boolean;
}

export function GameCanvas({ isPaused = false }: GameCanvasProps) {
  const { width: deviceWidth, height: deviceHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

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

  const [camera] = useState<Camera>(createCamera);
  const npcsRef = useRef<NPC[]>(
    spawnCrowd(layout.crowdDensity, CROWD_COUNT, layout.worldWidth, layout.worldHeight)
  );
  const [, setRenderTick] = useState(0);
  const lastRenderTime = useRef(0);

  const update = useCallback((dt: number) => {
    for (const npc of npcsRef.current) {
      updateNPC(npc, dt);
    }
    const now = performance.now();
    if (now - lastRenderTime.current >= RENDER_THROTTLE_MS) {
      lastRenderTime.current = now;
      setRenderTick(t => t + 1);
    }
  }, []);

  useGameLoop(update, !isPaused);

  const allImagesLoaded = sidewalkImg !== null && crowdImages.some(img => img !== null);

  const sortedNpcs = useMemo(() => {
    return [...npcsRef.current].sort((a, b) => a.zIndex - b.zIndex);
  });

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
            <Group transform={[{ translateX: -camera.x }, { translateY: -camera.y }]}>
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
            </Group>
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
