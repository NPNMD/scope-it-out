export interface PropPlacement {
  assetKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PathNode {
  id: string;
  x: number;
  y: number;
}

export interface PathSegment {
  from: string;
  to: string;
}

export interface LevelLayout {
  worldWidth: number;
  worldHeight: number;
  tileSize: number;
  groundTiles: string[];
  buildings: PropPlacement[];
  props: PropPlacement[];
  pathNodes: PathNode[];
  pathSegments: PathSegment[];
  crowdDensity: number;
  targetSpriteIndex: number;
  decoySpriteIndices: number[];
}

export function getNode(layout: LevelLayout, id: string): PathNode | undefined {
  return layout.pathNodes.find(n => n.id === id);
}

export function getConnectedNodes(layout: LevelLayout, nodeId: string): PathNode[] {
  const connected: PathNode[] = [];
  for (const seg of layout.pathSegments) {
    if (seg.from === nodeId) {
      const n = getNode(layout, seg.to);
      if (n) connected.push(n);
    } else if (seg.to === nodeId) {
      const n = getNode(layout, seg.from);
      if (n) connected.push(n);
    }
  }
  return connected;
}

export function getRandomPathRoute(layout: LevelLayout, steps: number): PathNode[] {
  if (!layout.pathNodes || layout.pathNodes.length === 0) {
    return [{ id: 'fallback', x: layout.worldWidth / 2, y: layout.worldHeight / 2 }];
  }
  const startIdx = Math.floor(Math.random() * layout.pathNodes.length);
  const route: PathNode[] = [layout.pathNodes[startIdx]];
  let currentId = layout.pathNodes[startIdx].id;
  let prevId = '';

  for (let i = 0; i < steps; i++) {
    const neighbors = getConnectedNodes(layout, currentId);
    if (neighbors.length === 0) break;

    const candidates = neighbors.filter(n => n.id !== prevId);
    const next = candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : neighbors[Math.floor(Math.random() * neighbors.length)];

    route.push(next);
    prevId = currentId;
    currentId = next.id;
  }

  return route;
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
    { assetKey: 'prop-car-01', x: 395, y: 140, width: 48, height: 80 },
    { assetKey: 'prop-car-02', x: 395, y: 430, width: 48, height: 80 },
    { assetKey: 'prop-tree', x: 380, y: 60, width: 48, height: 64 },
    { assetKey: 'prop-tree', x: 560, y: 60, width: 48, height: 64 },
    { assetKey: 'prop-tree', x: 380, y: 280, width: 48, height: 64 },
    { assetKey: 'prop-tree', x: 560, y: 280, width: 48, height: 64 },
    { assetKey: 'prop-tree', x: 620, y: 390, width: 48, height: 64 },
    { assetKey: 'prop-tree', x: 780, y: 390, width: 48, height: 64 },
  ],
  pathNodes: [
    { id: 'road-top-l', x: 420, y: 40 },
    { id: 'road-mid-l', x: 420, y: 200 },
    { id: 'road-low-l', x: 420, y: 370 },
    { id: 'road-bot-l', x: 420, y: 500 },

    { id: 'road-top-r', x: 555, y: 40 },
    { id: 'road-mid-r', x: 555, y: 200 },
    { id: 'road-low-r', x: 555, y: 370 },
    { id: 'road-bot-r', x: 555, y: 500 },

    { id: 'sw-bot-mid', x: 480, y: 500 },
    { id: 'sw-bot-e1', x: 650, y: 420 },
    { id: 'sw-bot-e2', x: 800, y: 420 },
    { id: 'sw-bot-e3', x: 920, y: 420 },
    { id: 'sw-bot-e4', x: 650, y: 500 },
    { id: 'sw-bot-e5', x: 800, y: 500 },
    { id: 'sw-bot-e6', x: 920, y: 500 },
  ],
  pathSegments: [
    { from: 'road-top-l', to: 'road-mid-l' },
    { from: 'road-mid-l', to: 'road-low-l' },
    { from: 'road-low-l', to: 'road-bot-l' },

    { from: 'road-top-r', to: 'road-mid-r' },
    { from: 'road-mid-r', to: 'road-low-r' },
    { from: 'road-low-r', to: 'road-bot-r' },

    { from: 'road-top-l', to: 'road-top-r' },
    { from: 'road-mid-l', to: 'road-mid-r' },
    { from: 'road-low-l', to: 'road-low-r' },
    { from: 'road-bot-l', to: 'road-bot-r' },

    { from: 'road-bot-l', to: 'sw-bot-mid' },
    { from: 'road-bot-r', to: 'sw-bot-mid' },
    { from: 'road-bot-r', to: 'sw-bot-e1' },

    { from: 'sw-bot-e1', to: 'sw-bot-e2' },
    { from: 'sw-bot-e2', to: 'sw-bot-e3' },
    { from: 'sw-bot-e1', to: 'sw-bot-e4' },
    { from: 'sw-bot-e2', to: 'sw-bot-e5' },
    { from: 'sw-bot-e3', to: 'sw-bot-e6' },
    { from: 'sw-bot-e4', to: 'sw-bot-e5' },
    { from: 'sw-bot-e5', to: 'sw-bot-e6' },
  ],
  crowdDensity: 25,
  targetSpriteIndex: 0,
  decoySpriteIndices: [0, 1],
};
