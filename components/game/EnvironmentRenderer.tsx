import React from 'react';
import {
  Group,
  Image,
  SkImage,
  FilterMode,
  MipmapMode,
  ColorMatrix,
} from '@shopify/react-native-skia';
import { Camera } from '@/engine/camera';
import { LevelLayout } from '@/engine/levelLayout';

const GRAYSCALE_MATRIX = [
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0, 0, 0, 1, 0,
];

interface EnvironmentRendererProps {
  layout: LevelLayout;
  images: Record<string, SkImage | null>;
  camera: Camera;
}

export function EnvironmentRenderer({ layout, images }: EnvironmentRendererProps) {
  const { worldWidth, worldHeight, tileSize, buildings, props: levelProps } = layout;

  const sidewalkImg = images['tileset-sidewalk'];
  const roadImg = images['tileset-road'];

  const tilesX = Math.ceil(worldWidth / tileSize);
  const tilesY = Math.ceil(worldHeight / tileSize);

  const groundTiles: React.ReactElement[] = [];

  for (let ty = 0; ty < tilesY; ty++) {
    for (let tx = 0; tx < tilesX; tx++) {
      const isRoad = tx >= 4 && tx <= 5;
      const img = isRoad ? roadImg : sidewalkImg;
      if (!img) continue;

      groundTiles.push(
        <Image
          key={`tile-${tx}-${ty}`}
          image={img}
          x={tx * tileSize}
          y={ty * tileSize}
          width={tileSize}
          height={tileSize}
          sampling={{ filter: FilterMode.Nearest, mipmap: MipmapMode.None }}
        >
          <ColorMatrix matrix={GRAYSCALE_MATRIX} />
        </Image>
      );
    }
  }

  const buildingElements: React.ReactElement[] = [];
  for (const b of buildings) {
    const img = images[b.assetKey];
    if (!img) continue;
    buildingElements.push(
      <Image
        key={`bld-${b.assetKey}-${b.x}-${b.y}`}
        image={img}
        x={b.x}
        y={b.y}
        width={b.width}
        height={b.height}
        sampling={{ filter: FilterMode.Nearest, mipmap: MipmapMode.None }}
      >
        <ColorMatrix matrix={GRAYSCALE_MATRIX} />
      </Image>
    );
  }

  const propElements: React.ReactElement[] = [];
  for (const p of levelProps) {
    const img = images[p.assetKey];
    if (!img) continue;
    propElements.push(
      <Image
        key={`prop-${p.assetKey}-${p.x}-${p.y}`}
        image={img}
        x={p.x}
        y={p.y}
        width={p.width}
        height={p.height}
        sampling={{ filter: FilterMode.Nearest, mipmap: MipmapMode.None }}
      >
        <ColorMatrix matrix={GRAYSCALE_MATRIX} />
      </Image>
    );
  }

  return (
    <Group>
      {groundTiles}
      {buildingElements}
      {propElements}
    </Group>
  );
}
