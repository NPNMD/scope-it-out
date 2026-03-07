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

  const S = 3200 / 5504;

  const hRoads = [
    { y1: 245, y2: 400 },
    { y1: 1136, y2: 1320 },
    { y1: 1966, y2: 2150 },
    { y1: 2826, y2: 3000 },
  ];

  const vRoads = [
    { x1: 770, x2: 990 },
    { x1: 1815, x2: 2035 },
    { x1: 2915, x2: 3135 },
    { x1: 4017, x2: 4237 },
    { x1: 5009, x2: 5229 },
  ];

  const SW = 40;

  const sidewalks: RoadArea[] = [];

  for (const hr of hRoads) {
    const roadTop = Math.round(hr.y1 * S);
    const roadBot = Math.round(hr.y2 * S);
    sidewalks.push({ x: 0, y: roadTop - SW, width: worldWidth, height: SW });
    sidewalks.push({ x: 0, y: roadBot, width: worldWidth, height: SW });
  }

  for (const vr of vRoads) {
    const roadLeft = Math.round(vr.x1 * S);
    const roadRight = Math.round(vr.x2 * S);
    sidewalks.push({ x: roadLeft - SW, y: 0, width: SW, height: worldHeight });
    sidewalks.push({ x: roadRight, y: 0, width: SW, height: worldHeight });
  }

  const crosswalks: RoadArea[] = [];
  for (const hr of hRoads) {
    for (const vr of vRoads) {
      const cx = Math.round(((vr.x1 + vr.x2) / 2) * S);
      const cy = Math.round(((hr.y1 + hr.y2) / 2) * S);
      const cw = Math.round((vr.x2 - vr.x1) * S);
      const ch = Math.round((hr.y2 - hr.y1) * S);
      crosswalks.push({
        x: cx - cw / 2,
        y: cy - ch / 2,
        width: cw,
        height: ch,
      });
    }
  }

  const allWalkable = [...sidewalks, ...crosswalks];

  const pathNodes: PathNode[] = [];
  const pathSegments: PathSegment[] = [];
  let nodeId = 0;

  const gridSpacing = 80;
  for (let y = 30; y < worldHeight - 30; y += gridSpacing) {
    for (let x = 30; x < worldWidth - 30; x += gridSpacing) {
      const jx = x + (Math.random() - 0.5) * 15;
      const jy = y + (Math.random() - 0.5) * 15;

      let onSidewalk = false;
      for (const r of allWalkable) {
        if (jx >= r.x && jx <= r.x + r.width && jy >= r.y && jy <= r.y + r.height) {
          onSidewalk = true;
          break;
        }
      }
      if (onSidewalk) {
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
