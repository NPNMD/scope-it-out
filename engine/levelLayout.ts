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
  groundTileMap: string[];
  tilesX: number;
  tilesY: number;
  buildings: PropPlacement[];
  props: PropPlacement[];
  roads: RoadArea[];
  pathNodes: PathNode[];
  pathSegments: PathSegment[];
  crowdDensity: number;
  targetSpriteIndex: number;
  decoySpriteIndices: number[];
  useBackgroundImage: boolean;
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

export function generatePremadeCity(targetIndex: number = 0): LevelLayout {
  const worldWidth = 3200;
  const worldHeight = 1786;

  const roads: RoadArea[] = [
    { x: 0, y: 275, width: worldWidth, height: 95 },
    { x: 0, y: 680, width: worldWidth, height: 95 },
    { x: 0, y: 1080, width: worldWidth, height: 95 },
    { x: 0, y: 1480, width: worldWidth, height: 95 },

    { x: 400, y: 0, width: 90, height: worldHeight },
    { x: 960, y: 0, width: 90, height: worldHeight },
    { x: 1560, y: 0, width: 90, height: worldHeight },
    { x: 2140, y: 0, width: 90, height: worldHeight },
    { x: 2720, y: 0, width: 90, height: worldHeight },
  ];

  const sidewalkMargin = 35;
  const sidewalks: RoadArea[] = [];
  for (const road of roads) {
    if (road.width > road.height) {
      sidewalks.push({ x: road.x, y: road.y - sidewalkMargin, width: road.width, height: sidewalkMargin });
      sidewalks.push({ x: road.x, y: road.y + road.height, width: road.width, height: sidewalkMargin });
    } else {
      sidewalks.push({ x: road.x - sidewalkMargin, y: road.y, width: sidewalkMargin, height: road.height });
      sidewalks.push({ x: road.x + road.width, y: road.y, width: sidewalkMargin, height: road.height });
    }
  }

  const allWalkable = [...roads, ...sidewalks];

  const pathNodes: PathNode[] = [];
  const pathSegments: PathSegment[] = [];
  let nodeId = 0;

  const gridSpacing = 120;
  for (let y = 40; y < worldHeight - 40; y += gridSpacing) {
    for (let x = 40; x < worldWidth - 40; x += gridSpacing) {
      const jx = x + (Math.random() - 0.5) * 20;
      const jy = y + (Math.random() - 0.5) * 20;

      let onRoad = false;
      for (const r of allWalkable) {
        if (jx >= r.x && jx <= r.x + r.width && jy >= r.y && jy <= r.y + r.height) {
          onRoad = true;
          break;
        }
      }
      if (onRoad) {
        pathNodes.push({ id: `n-${nodeId++}`, x: jx, y: jy });
      }
    }
  }

  for (let i = 0; i < pathNodes.length; i++) {
    for (let j = i + 1; j < pathNodes.length; j++) {
      const a = pathNodes[i];
      const b = pathNodes[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < gridSpacing * 1.6) {
        pathSegments.push({ from: a.id, to: b.id });
      }
    }
  }

  return {
    worldWidth,
    worldHeight,
    tileSize: 96,
    groundTiles: [],
    groundTileMap: [],
    tilesX: 0,
    tilesY: 0,
    buildings: [],
    props: [],
    roads: allWalkable,
    pathNodes,
    pathSegments,
    crowdDensity: 150,
    targetSpriteIndex: targetIndex,
    decoySpriteIndices: [0, 1],
    useBackgroundImage: true,
  };
}

export function generateCityGrid(targetIndex: number = 0): LevelLayout {
  return generatePremadeCity(targetIndex);
}

export const CITY_BLOCK_LAYOUT: LevelLayout = generateCityGrid();
