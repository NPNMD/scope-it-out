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

export interface CityLayoutParams {
  worldWidth?: number;
  worldHeight?: number;
  gridSpacing?: number;
  crowdDensityModifier?: number;
  hRoadCount?: number;
  vRoadCount?: number;
  roadWidth?: number;
  sidewalkWidth?: number;
}

export function generateParameterizedCity(targetIndex: number = 0, params: CityLayoutParams = {}): LevelLayout {
  const worldWidth = params.worldWidth ?? 3200;
  const worldHeight = params.worldHeight ?? 1786;
  const gridSpacing = params.gridSpacing ?? 80;
  const crowdDensityMod = params.crowdDensityModifier ?? 1.0;
  const hRoadCount = params.hRoadCount ?? 4;
  const vRoadCount = params.vRoadCount ?? 5;
  const roadW = params.roadWidth ?? 155;
  const SW = params.sidewalkWidth ?? 40;

  const hSpacing = worldHeight / (hRoadCount + 1);
  const vSpacing = worldWidth / (vRoadCount + 1);

  const sidewalks: RoadArea[] = [];

  for (let i = 1; i <= hRoadCount; i++) {
    const roadCenterY = Math.round(i * hSpacing);
    const roadTop = roadCenterY - Math.round(roadW / 2);
    const roadBot = roadCenterY + Math.round(roadW / 2);
    sidewalks.push({ x: 0, y: roadTop - SW, width: worldWidth, height: SW });
    sidewalks.push({ x: 0, y: roadBot, width: worldWidth, height: SW });
  }

  for (let i = 1; i <= vRoadCount; i++) {
    const roadCenterX = Math.round(i * vSpacing);
    const roadLeft = roadCenterX - Math.round(roadW / 2);
    const roadRight = roadCenterX + Math.round(roadW / 2);
    sidewalks.push({ x: roadLeft - SW, y: 0, width: SW, height: worldHeight });
    sidewalks.push({ x: roadRight, y: 0, width: SW, height: worldHeight });
  }

  const crosswalks: RoadArea[] = [];
  for (let hi = 1; hi <= hRoadCount; hi++) {
    for (let vi = 1; vi <= vRoadCount; vi++) {
      const cx = Math.round(vi * vSpacing);
      const cy = Math.round(hi * hSpacing);
      crosswalks.push({
        x: cx - Math.round(roadW / 2),
        y: cy - Math.round(roadW / 2),
        width: roadW,
        height: roadW,
      });
    }
  }

  const allWalkable = [...sidewalks, ...crosswalks];

  const pathNodes: PathNode[] = [];
  const pathSegments: PathSegment[] = [];
  let nodeId = 0;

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
    crowdDensity: Math.round(150 * crowdDensityMod),
    targetSpriteIndex: targetIndex,
    decoySpriteIndices: [0, 1],
    useBackgroundImage: true,
  };
}

export function generatePremadeCity(targetIndex: number = 0): LevelLayout {
  return generateParameterizedCity(targetIndex);
}

export function generateCityGrid(targetIndex: number = 0): LevelLayout {
  return generatePremadeCity(targetIndex);
}

export const CITY_BLOCK_LAYOUT: LevelLayout = generateCityGrid();
