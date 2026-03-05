import React, { useMemo } from 'react';
import {
  Group,
  Image,
  SkImage,
  FilterMode,
  MipmapMode,
  ColorMatrix,
} from '@shopify/react-native-skia';
import { Camera, INTERNAL_WIDTH, INTERNAL_HEIGHT } from '@/engine/camera';
import { LevelLayout, isRoadTile } from '@/engine/levelLayout';

const GRAYSCALE_MATRIX = [
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0, 0, 0, 1, 0,
];

const NEAREST_SAMPLING = { filter: FilterMode.Nearest, mipmap: MipmapMode.None };

interface EnvironmentRendererProps {
  layout: LevelLayout;
  images: Record<string, SkImage | null>;
  camera: Camera;
  viewportW?: number;
  viewportH?: number;
}

export const EnvironmentRenderer = React.memo(function EnvironmentRenderer({ layout, images, camera, viewportW, viewportH }: EnvironmentRendererProps) {
  const { worldWidth, worldHeight, tileSize, buildings, props: levelProps } = layout;

  const sidewalkImg = images['tileset-sidewalk'];
  const roadImg = images['tileset-road'];

  const tilesX = Math.ceil(worldWidth / tileSize);
  const tilesY = Math.ceil(worldHeight / tileSize);

  const roadLookup = useMemo(() => {
    const lookup = new Uint8Array(tilesX * tilesY);
    for (let ty = 0; ty < tilesY; ty++) {
      for (let tx = 0; tx < tilesX; tx++) {
        lookup[ty * tilesX + tx] = isRoadTile(layout, tx, ty) ? 1 : 0;
      }
    }
    return lookup;
  }, [layout, tilesX, tilesY]);

  const margin = 192;
  const vw = viewportW ?? INTERNAL_WIDTH;
  const vh = viewportH ?? INTERNAL_HEIGHT;
  const effectiveVW = vw / (camera.zoom || 1);
  const effectiveVH = vh / (camera.zoom || 1);
  const startTX = Math.max(0, Math.floor((camera.x - margin) / tileSize));
  const startTY = Math.max(0, Math.floor((camera.y - margin) / tileSize));
  const endTX = Math.min(tilesX, Math.ceil((camera.x + effectiveVW + margin) / tileSize));
  const endTY = Math.min(tilesY, Math.ceil((camera.y + effectiveVH + margin) / tileSize));

  const groundTiles: React.ReactElement[] = [];
  for (let ty = startTY; ty < endTY; ty++) {
    for (let tx = startTX; tx < endTX; tx++) {
      const isRoad = roadLookup[ty * tilesX + tx] === 1;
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
          sampling={NEAREST_SAMPLING}
        >
          <ColorMatrix matrix={GRAYSCALE_MATRIX} />
        </Image>
      );
    }
  }

  const viewLeft = camera.x - margin;
  const viewRight = camera.x + effectiveVW + margin;
  const viewTop = camera.y - margin;
  const viewBottom = camera.y + effectiveVH + margin;

  const buildingElements: React.ReactElement[] = [];
  for (const b of buildings) {
    if (b.x + b.width < viewLeft || b.x > viewRight || b.y + b.height < viewTop || b.y > viewBottom) continue;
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
        sampling={NEAREST_SAMPLING}
      >
        <ColorMatrix matrix={GRAYSCALE_MATRIX} />
      </Image>
    );
  }

  const propElements: React.ReactElement[] = [];
  for (const p of levelProps) {
    if (p.x + p.width < viewLeft || p.x > viewRight || p.y + p.height < viewTop || p.y > viewBottom) continue;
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
        sampling={NEAREST_SAMPLING}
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
});
