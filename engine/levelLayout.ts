export interface PropPlacement {
  assetKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LevelLayout {
  worldWidth: number;
  worldHeight: number;
  tileSize: number;
  groundTiles: string[];
  buildings: PropPlacement[];
  props: PropPlacement[];
  crowdDensity: number;
  targetSpriteIndex: number;
  decoySpriteIndices: number[];
}

export const CITY_BLOCK_LAYOUT: LevelLayout = {
  worldWidth: 960,
  worldHeight: 540,
  tileSize: 96,
  groundTiles: ['sidewalk', 'road'],
  buildings: [
    { assetKey: 'building-apartment-01', x: 0, y: 0, width: 384, height: 384 },
    { assetKey: 'building-office-01', x: 576, y: 0, width: 384, height: 384 },
    { assetKey: 'building-shop-01', x: 0, y: 384, width: 384, height: 156 },
  ],
  props: [
    { assetKey: 'prop-car-01', x: 420, y: 200, width: 288, height: 192 },
    { assetKey: 'prop-car-02', x: 420, y: 400, width: 288, height: 192 },
    { assetKey: 'prop-tree', x: 384, y: 80, width: 192, height: 192 },
    { assetKey: 'prop-tree', x: 384, y: 340, width: 192, height: 192 },
  ],
  crowdDensity: 30,
  targetSpriteIndex: 0,
  decoySpriteIndices: [0, 1],
};
