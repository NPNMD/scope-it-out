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

export interface RoadArea {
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
  roads: RoadArea[];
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

export function isRoadTile(layout: LevelLayout, tileX: number, tileY: number): boolean {
  const ts = layout.tileSize;
  const tx = tileX * ts;
  const ty = tileY * ts;
  for (const road of layout.roads) {
    if (tx + ts > road.x && tx < road.x + road.width &&
        ty + ts > road.y && ty < road.y + road.height) {
      return true;
    }
  }
  return false;
}

export function generateCityGrid(targetIndex: number = 0): LevelLayout {
  const TILE = 96;
  const BLOCK_W = 384;
  const BLOCK_H = 384;
  const ROAD_W = 192;

  const COLS = 4;
  const ROWS = 3;

  const worldWidth = COLS * BLOCK_W + (COLS + 1) * ROAD_W;
  const worldHeight = ROWS * BLOCK_H + (ROWS + 1) * ROAD_W;

  const roads: RoadArea[] = [];

  for (let c = 0; c <= COLS; c++) {
    const rx = c * (BLOCK_W + ROAD_W);
    roads.push({ x: rx, y: 0, width: ROAD_W, height: worldHeight });
  }
  for (let r = 0; r <= ROWS; r++) {
    const ry = r * (BLOCK_H + ROAD_W);
    roads.push({ x: 0, y: ry, width: worldWidth, height: ROAD_W });
  }

  const buildingAssets = [
    'building-apartment-01',
    'building-office-01',
    'building-shop-01',
    'building-apartment-02',
    'building-office-02',
    'building-shop-02',
    'building-apartment-03',
    'building-office-03',
    'building-shop-03',
  ];

  const treeAssets = ['prop-tree', 'prop-tree-02', 'prop-tree-03'];
  const carAssets = ['prop-car-01', 'prop-car-02', 'prop-car-03', 'prop-car-04'];
  const streetFurniture = ['prop-bench', 'prop-lamppost', 'prop-dumpster', 'prop-newsstand'];

  const buildings: PropPlacement[] = [];
  const props: PropPlacement[] = [];

  let propSeed = 42;
  function seededRandom() {
    propSeed = (propSeed * 1103515245 + 12345) & 0x7fffffff;
    return propSeed / 0x7fffffff;
  }
  function pick<T>(arr: T[]): T {
    return arr[Math.floor(seededRandom() * arr.length)];
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const bx = ROAD_W + c * (BLOCK_W + ROAD_W);
      const by = ROAD_W + r * (BLOCK_H + ROAD_W);

      const sizeVariance = Math.floor(seededRandom() * 60) - 30;
      const bw = BLOCK_W + sizeVariance;
      const bh = BLOCK_H + sizeVariance;
      const ox = Math.floor((BLOCK_W - bw) / 2);
      const oy = Math.floor((BLOCK_H - bh) / 2);

      const assetKey = buildingAssets[(r * COLS + c) % buildingAssets.length];
      buildings.push({
        assetKey,
        x: bx + ox,
        y: by + oy,
        width: bw,
        height: bh,
      });

      const treeCount = 3 + Math.floor(seededRandom() * 4);
      for (let t = 0; t < treeCount; t++) {
        const side = Math.floor(seededRandom() * 4);
        let tx: number, ty: number;
        if (side === 0) {
          tx = bx - 40 - seededRandom() * 30;
          ty = by + seededRandom() * BLOCK_H;
        } else if (side === 1) {
          tx = bx + BLOCK_W + 8 + seededRandom() * 30;
          ty = by + seededRandom() * BLOCK_H;
        } else if (side === 2) {
          tx = bx + seededRandom() * BLOCK_W;
          ty = by - 40 - seededRandom() * 30;
        } else {
          tx = bx + seededRandom() * BLOCK_W;
          ty = by + BLOCK_H + 8 + seededRandom() * 30;
        }
        props.push({ assetKey: pick(treeAssets), x: tx, y: ty, width: 48, height: 64 });
      }

      const furnitureCount = 2 + Math.floor(seededRandom() * 3);
      for (let f = 0; f < furnitureCount; f++) {
        const side = Math.floor(seededRandom() * 4);
        let fx: number, fy: number;
        if (side === 0) {
          fx = bx - 50;
          fy = by + 40 + seededRandom() * (BLOCK_H - 80);
        } else if (side === 1) {
          fx = bx + BLOCK_W + 10;
          fy = by + 40 + seededRandom() * (BLOCK_H - 80);
        } else if (side === 2) {
          fx = bx + 40 + seededRandom() * (BLOCK_W - 80);
          fy = by - 50;
        } else {
          fx = bx + 40 + seededRandom() * (BLOCK_W - 80);
          fy = by + BLOCK_H + 10;
        }
        props.push({ assetKey: pick(streetFurniture), x: fx, y: fy, width: 40, height: 40 });
      }
    }
  }

  for (let c = 0; c <= COLS; c++) {
    const roadX = c * (BLOCK_W + ROAD_W);
    const leftLane = roadX + 20;
    const rightLane = roadX + ROAD_W - 70;

    for (let r = 0; r < ROWS; r++) {
      const blockTop = ROAD_W + r * (BLOCK_H + ROAD_W);
      const blockBottom = blockTop + BLOCK_H;

      const carCount = 2 + Math.floor(seededRandom() * 3);
      for (let i = 0; i < carCount; i++) {
        const lane = seededRandom() > 0.5 ? leftLane : rightLane;
        const cy = blockTop + seededRandom() * (blockBottom - blockTop - 80);
        props.push({ assetKey: pick(carAssets), x: lane, y: cy, width: 48, height: 80 });
      }
    }
  }

  for (let r = 0; r <= ROWS; r++) {
    const roadY = r * (BLOCK_H + ROAD_W);
    const topLane = roadY + 20;
    const bottomLane = roadY + ROAD_W - 70;

    for (let c = 0; c < COLS; c++) {
      const blockLeft = ROAD_W + c * (BLOCK_W + ROAD_W);
      const blockRight = blockLeft + BLOCK_W;

      const carCount = 1 + Math.floor(seededRandom() * 2);
      for (let i = 0; i < carCount; i++) {
        const lane = seededRandom() > 0.5 ? topLane : bottomLane;
        const cx = blockLeft + seededRandom() * (blockRight - blockLeft - 80);
        props.push({ assetKey: pick(carAssets), x: cx, y: lane, width: 80, height: 48 });
      }
    }
  }

  for (let c = 0; c <= COLS; c++) {
    const roadCX = c * (BLOCK_W + ROAD_W) + ROAD_W / 2;
    for (let lp = 0; lp < Math.floor(worldHeight / 300); lp++) {
      const ly = 100 + lp * 300 + seededRandom() * 60;
      if (seededRandom() > 0.3) {
        props.push({ assetKey: 'prop-lamppost', x: roadCX - 60, y: ly, width: 28, height: 56 });
      }
      if (seededRandom() > 0.3) {
        props.push({ assetKey: 'prop-lamppost', x: roadCX + 40, y: ly, width: 28, height: 56 });
      }
    }
  }

  const pathNodes: PathNode[] = [];
  const pathSegments: PathSegment[] = [];

  const nodeGrid: string[][] = [];

  const vRoadCount = COLS + 1;
  const hRoadCount = ROWS + 1;

  for (let vr = 0; vr < vRoadCount; vr++) {
    const roadCenterX = vr * (BLOCK_W + ROAD_W) + ROAD_W / 2;
    const leftX = roadCenterX - 40;
    const rightX = roadCenterX + 40;

    const row: string[] = [];

    for (let hr = 0; hr < hRoadCount; hr++) {
      const roadCenterY = hr * (BLOCK_H + ROAD_W) + ROAD_W / 2;
      const topY = roadCenterY - 40;
      const botY = roadCenterY + 40;

      const prefix = `v${vr}-h${hr}`;
      const tlId = `${prefix}-tl`;
      const trId = `${prefix}-tr`;
      const blId = `${prefix}-bl`;
      const brId = `${prefix}-br`;

      pathNodes.push({ id: tlId, x: leftX, y: topY });
      pathNodes.push({ id: trId, x: rightX, y: topY });
      pathNodes.push({ id: blId, x: leftX, y: botY });
      pathNodes.push({ id: brId, x: rightX, y: botY });

      pathSegments.push({ from: tlId, to: trId });
      pathSegments.push({ from: blId, to: brId });
      pathSegments.push({ from: tlId, to: blId });
      pathSegments.push({ from: trId, to: brId });

      row.push(prefix);
    }
    nodeGrid.push(row);
  }

  for (let vr = 0; vr < vRoadCount; vr++) {
    for (let hr = 0; hr < hRoadCount; hr++) {
      const prefix = nodeGrid[vr][hr];

      if (hr < hRoadCount - 1) {
        const nextPrefix = nodeGrid[vr][hr + 1];
        const midY = (hr + 1) * (BLOCK_H + ROAD_W) - BLOCK_H / 2;
        const roadCenterX = vr * (BLOCK_W + ROAD_W) + ROAD_W / 2;

        const midLId = `${prefix}-ml`;
        const midRId = `${prefix}-mr`;
        pathNodes.push({ id: midLId, x: roadCenterX - 40, y: midY });
        pathNodes.push({ id: midRId, x: roadCenterX + 40, y: midY });

        pathSegments.push({ from: `${prefix}-bl`, to: midLId });
        pathSegments.push({ from: `${prefix}-br`, to: midRId });
        pathSegments.push({ from: midLId, to: `${nextPrefix}-tl` });
        pathSegments.push({ from: midRId, to: `${nextPrefix}-tr` });
        pathSegments.push({ from: midLId, to: midRId });
      }

      if (vr < vRoadCount - 1) {
        const nextPrefix = nodeGrid[vr + 1][hr];
        const midX = (vr + 1) * (BLOCK_W + ROAD_W) - BLOCK_W / 2;
        const roadCenterY = hr * (BLOCK_H + ROAD_W) + ROAD_W / 2;

        const midTId = `${prefix}-mt`;
        const midBId = `${prefix}-mb`;
        pathNodes.push({ id: midTId, x: midX, y: roadCenterY - 40 });
        pathNodes.push({ id: midBId, x: midX, y: roadCenterY + 40 });

        pathSegments.push({ from: `${prefix}-tr`, to: midTId });
        pathSegments.push({ from: `${prefix}-br`, to: midBId });
        pathSegments.push({ from: midTId, to: `${nextPrefix}-tl` });
        pathSegments.push({ from: midBId, to: `${nextPrefix}-bl` });
        pathSegments.push({ from: midTId, to: midBId });
      }
    }
  }

  return {
    worldWidth,
    worldHeight,
    tileSize: TILE,
    groundTiles: ['sidewalk', 'road'],
    buildings,
    props,
    roads,
    pathNodes,
    pathSegments,
    crowdDensity: 150,
    targetSpriteIndex: targetIndex,
    decoySpriteIndices: [0, 1],
  };
}

export const CITY_BLOCK_LAYOUT: LevelLayout = generateCityGrid();
