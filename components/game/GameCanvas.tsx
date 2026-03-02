import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, useWindowDimensions, Platform, Text } from 'react-native';
import {
  Canvas,
  useImage,
  Group,
  Rect,
  Fill,
  Circle,
  Skia,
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

  useEffect(() => {
    console.log('GameCanvas mount - Skia available:', !!Skia);
    console.log('GameCanvas dimensions:', { scale, canvasWidth, canvasHeight, offsetX, deviceWidth, availableHeight });
    if (Platform.OS === 'web') {
      setTimeout(() => {
        const canvases = document.querySelectorAll('canvas');
        console.log('Canvas elements found:', canvases.length);
        canvases.forEach((c, i) => {
          console.log(`Canvas ${i}: width=${c.width}, height=${c.height}, clientW=${c.clientWidth}, clientH=${c.clientHeight}`);
          const gl = c.getContext('webgl2') || c.getContext('webgl');
          console.log(`Canvas ${i}: WebGL available:`, !!gl);
        });
      }, 2000);
    }
  }, []);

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

  useEffect(() => {
    const loaded = [sidewalkImg, roadImg, buildingApt, buildingOffice, buildingShop, carImg1, carImg2, treeImg];
    const crowdLoaded = crowdImages.filter(Boolean).length;
    console.log('Image load status - env:', loaded.filter(Boolean).length, '/ 8, crowd:', crowdLoaded, '/ 10');
  }, [sidewalkImg, roadImg, buildingApt, buildingOffice, buildingShop, carImg1, carImg2, treeImg, ...crowdImages]);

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
  const [renderTick, setRenderTick] = useState(0);

  const update = useCallback((dt: number) => {
    for (const npc of npcsRef.current) {
      updateNPC(npc, dt);
    }
    setRenderTick(t => t + 1);
  }, []);

  useGameLoop(update, !isPaused);

  const loadedCrowdCount = crowdImages.filter(img => img !== null).length;
  const anyEnvLoaded = sidewalkImg !== null;

  const sortedNpcs = [...npcsRef.current].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <View style={[styles.container, { backgroundColor: GameColors.background }]}>
      <View style={{ height: topInset }} />
      <Canvas
        style={{
          width: canvasWidth,
          height: canvasHeight,
          marginLeft: offsetX,
        }}
      >
        <Rect x={0} y={0} width={canvasWidth} height={canvasHeight} color="#333344" />
        <Circle cx={canvasWidth / 2} cy={canvasHeight / 2} r={50} color="#ff0000" />
        <Rect x={10} y={10} width={100} height={50} color="#00ff00" />
        <Rect x={canvasWidth - 110} y={canvasHeight - 60} width={100} height={50} color="#0000ff" />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  loadingText: {
    color: GameColors.textSecondary,
    fontSize: 16,
  },
});
