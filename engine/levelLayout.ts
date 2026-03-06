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

interface Rect { x: number; y: number; w: number; h: number; }

function rectsOverlap(a: Rect, b: Rect, margin: number = 0): boolean {
  return a.x - margin < b.x + b.w &&
         a.x + a.w + margin > b.x &&
         a.y - margin < b.y + b.h &&
         a.y + a.h + margin > b.y;
}

export function generateCityGrid(targetIndex: number = 0): LevelLayout {
  const TILE = 96;
  const worldWidth = 3200;
  const worldHeight = 2400;

  let seed = 42;
  function rand() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  }
  function randRange(min: number, max: number) {
    return min + rand() * (max - min);
  }
  function randInt(min: number, max: number) {
    return Math.floor(randRange(min, max));
  }
  function pick<T>(arr: T[]): T {
    return arr[Math.floor(rand() * arr.length)];
  }

  const buildingAssets = [
    'building-apartment-01', 'building-office-01', 'building-shop-01',
    'building-apartment-02', 'building-office-02', 'building-shop-02',
    'building-apartment-03', 'building-office-03', 'building-shop-03',
  ];
  const treeAssets = ['prop-tree', 'prop-tree-02', 'prop-tree-03'];
  const carAssets = ['prop-car-01', 'prop-car-02', 'prop-car-03', 'prop-car-04'];
  const furnitureAssets = ['prop-bench', 'prop-lamppost', 'prop-dumpster', 'prop-newsstand'];

  const buildings: PropPlacement[] = [];
  const props: PropPlacement[] = [];
  const roads: RoadArea[] = [];
  const placedRects: Rect[] = [];

  const PAD = 120;

  const mainRoadY = worldHeight * 0.48 + randRange(-30, 30);
  const roadW1 = randInt(100, 140);
  roads.push({ x: 0, y: mainRoadY, width: worldWidth, height: roadW1 });

  const crossRoadX1 = worldWidth * 0.30 + randRange(-60, 60);
  const crossRoadX2 = worldWidth * 0.70 + randRange(-60, 60);
  const crW1 = randInt(80, 120);
  const crW2 = randInt(80, 120);
  roads.push({ x: crossRoadX1, y: 0, width: crW1, height: worldHeight });
  roads.push({ x: crossRoadX2, y: 0, width: crW2, height: worldHeight });

  const secondaryY = worldHeight * 0.22 + randRange(-40, 40);
  const secondaryY2 = worldHeight * 0.78 + randRange(-40, 40);
  roads.push({ x: 0, y: secondaryY, width: worldWidth, height: randInt(60, 90) });
  roads.push({ x: 0, y: secondaryY2, width: worldWidth, height: randInt(60, 90) });

  const alleyX1 = worldWidth * 0.15 + randRange(-40, 40);
  const alleyX2 = worldWidth * 0.50 + randRange(-40, 40);
  const alleyX3 = worldWidth * 0.85 + randRange(-40, 40);
  roads.push({ x: alleyX1, y: 0, width: randInt(50, 70), height: worldHeight });
  roads.push({ x: alleyX2, y: 0, width: randInt(50, 70), height: worldHeight });
  roads.push({ x: alleyX3, y: 0, width: randInt(50, 70), height: worldHeight });

  for (const road of roads) {
    placedRects.push({ x: road.x, y: road.y, w: road.width, h: road.height });
  }

  function tryPlaceBuilding(x: number, y: number, w: number, h: number, asset: string): boolean {
    const r: Rect = { x, y, w, h };
    if (x < PAD || y < PAD || x + w > worldWidth - PAD || y + h > worldHeight - PAD) return false;
    for (const pr of placedRects) {
      if (rectsOverlap(r, pr, 40)) return false;
    }
    placedRects.push(r);
    buildings.push({ assetKey: asset, x, y, width: w, height: h });
    return true;
  }

  const zones: { cx: number; cy: number; type: string }[] = [
    { cx: 500,  cy: 400,  type: 'dense' },
    { cx: 1600, cy: 350,  type: 'commercial' },
    { cx: 2700, cy: 500,  type: 'dense' },
    { cx: 400,  cy: 1200, type: 'residential' },
    { cx: 1600, cy: 1200, type: 'plaza' },
    { cx: 2800, cy: 1200, type: 'commercial' },
    { cx: 600,  cy: 2000, type: 'commercial' },
    { cx: 1700, cy: 1900, type: 'dense' },
    { cx: 2600, cy: 2000, type: 'residential' },
  ];

  for (const zone of zones) {
    if (zone.type === 'plaza') {
      const plazaSize = randRange(200, 300);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + rand() * 0.5;
        const dist = plazaSize + randRange(40, 120);
        const bw = randInt(180, 350);
        const bh = randInt(180, 350);
        const bx = zone.cx + Math.cos(angle) * dist - bw / 2;
        const by = zone.cy + Math.sin(angle) * dist - bh / 2;
        tryPlaceBuilding(bx, by, bw, bh, pick(buildingAssets));
      }
      continue;
    }

    let buildingCount: number;
    let sizeMin: number, sizeMax: number;
    if (zone.type === 'dense') {
      buildingCount = randInt(5, 8);
      sizeMin = 200; sizeMax = 400;
    } else if (zone.type === 'commercial') {
      buildingCount = randInt(3, 6);
      sizeMin = 250; sizeMax = 450;
    } else {
      buildingCount = randInt(4, 7);
      sizeMin = 150; sizeMax = 300;
    }

    for (let i = 0; i < buildingCount; i++) {
      const bw = randInt(sizeMin, sizeMax);
      const bh = randInt(sizeMin, sizeMax);
      for (let attempt = 0; attempt < 15; attempt++) {
        const bx = zone.cx + randRange(-400, 400) - bw / 2;
        const by = zone.cy + randRange(-350, 350) - bh / 2;
        if (tryPlaceBuilding(bx, by, bw, bh, pick(buildingAssets))) break;
      }
    }
  }

  for (let extra = 0; extra < 8; extra++) {
    const bw = randInt(150, 350);
    const bh = randInt(150, 350);
    for (let attempt = 0; attempt < 20; attempt++) {
      const bx = randRange(PAD, worldWidth - PAD - bw);
      const by = randRange(PAD, worldHeight - PAD - bh);
      if (tryPlaceBuilding(bx, by, bw, bh, pick(buildingAssets))) break;
    }
  }

  function isInsideBuilding(px: number, py: number, margin: number = 0): boolean {
    for (const b of buildings) {
      if (px > b.x - margin && px < b.x + b.width + margin &&
          py > b.y - margin && py < b.y + b.height + margin) {
        return true;
      }
    }
    return false;
  }

  for (const b of buildings) {
    const treeSides = randInt(4, 10);
    for (let t = 0; t < treeSides; t++) {
      const side = randInt(0, 4);
      let tx: number, ty: number;
      if (side === 0) {
        tx = b.x - randRange(30, 60);
        ty = b.y + rand() * b.height;
      } else if (side === 1) {
        tx = b.x + b.width + randRange(5, 40);
        ty = b.y + rand() * b.height;
      } else if (side === 2) {
        tx = b.x + rand() * b.width;
        ty = b.y - randRange(30, 60);
      } else {
        tx = b.x + rand() * b.width;
        ty = b.y + b.height + randRange(5, 40);
      }
      if (!isInsideBuilding(tx, ty)) {
        props.push({ assetKey: pick(treeAssets), x: tx, y: ty, width: randInt(40, 60), height: randInt(50, 70) });
      }
    }
  }

  for (let i = 0; i < 60; i++) {
    const tx = randRange(60, worldWidth - 60);
    const ty = randRange(60, worldHeight - 60);
    if (!isInsideBuilding(tx, ty, 20)) {
      props.push({ assetKey: pick(treeAssets), x: tx, y: ty, width: randInt(40, 60), height: randInt(50, 70) });
    }
  }

  for (const road of roads) {
    const isHorizontal = road.width > road.height;
    if (isHorizontal) {
      const carCount = Math.floor(road.width / 300);
      for (let i = 0; i < carCount; i++) {
        const cx = road.x + randRange(40, road.width - 120);
        const cy = road.y + (rand() > 0.5 ? 10 : road.height - 60);
        if (!isInsideBuilding(cx, cy)) {
          props.push({ assetKey: pick(carAssets), x: cx, y: cy, width: 80, height: 48 });
        }
      }
    } else {
      const carCount = Math.floor(road.height / 300);
      for (let i = 0; i < carCount; i++) {
        const cx = road.x + (rand() > 0.5 ? 5 : road.width - 55);
        const cy = road.y + randRange(40, road.height - 120);
        if (!isInsideBuilding(cx, cy)) {
          props.push({ assetKey: pick(carAssets), x: cx, y: cy, width: 48, height: 80 });
        }
      }
    }
  }

  for (let i = 0; i < 80; i++) {
    const fx = randRange(80, worldWidth - 80);
    const fy = randRange(80, worldHeight - 80);
    if (!isInsideBuilding(fx, fy, 10)) {
      const asset = pick(furnitureAssets);
      const sz = asset === 'prop-lamppost' ? 28 : randInt(32, 48);
      const szh = asset === 'prop-lamppost' ? 56 : sz;
      props.push({ assetKey: asset, x: fx, y: fy, width: sz, height: szh });
    }
  }

  for (const road of roads) {
    const isH = road.width > road.height;
    const len = isH ? road.width : road.height;
    const lampCount = Math.floor(len / 250);
    for (let i = 0; i < lampCount; i++) {
      if (isH) {
        const lx = road.x + 80 + i * 250 + randRange(-30, 30);
        props.push({ assetKey: 'prop-lamppost', x: lx, y: road.y - 30, width: 28, height: 56 });
        if (rand() > 0.4) {
          props.push({ assetKey: 'prop-lamppost', x: lx + randRange(-20, 20), y: road.y + road.height + 5, width: 28, height: 56 });
        }
      } else {
        const ly = road.y + 80 + i * 250 + randRange(-30, 30);
        props.push({ assetKey: 'prop-lamppost', x: road.x - 30, y: ly, width: 28, height: 56 });
        if (rand() > 0.4) {
          props.push({ assetKey: 'prop-lamppost', x: road.x + road.width + 5, y: ly + randRange(-20, 20), width: 28, height: 56 });
        }
      }
    }
  }

  const pathNodes: PathNode[] = [];
  const pathSegments: PathSegment[] = [];

  const gridSpacing = 200;
  const nodesX = Math.floor(worldWidth / gridSpacing);
  const nodesY = Math.floor(worldHeight / gridSpacing);

  for (let ny = 0; ny < nodesY; ny++) {
    for (let nx = 0; nx < nodesX; nx++) {
      const px = nx * gridSpacing + gridSpacing / 2 + randRange(-20, 20);
      const py = ny * gridSpacing + gridSpacing / 2 + randRange(-20, 20);
      if (!isInsideBuilding(px, py)) {
        const id = `n-${nx}-${ny}`;
        pathNodes.push({ id, x: px, y: py });
      }
    }
  }

  function segmentClearsBuildings(ax: number, ay: number, bx: number, by: number): boolean {
    const steps = 5;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sx = ax + (bx - ax) * t;
      const sy = ay + (by - ay) * t;
      if (isInsideBuilding(sx, sy, 10)) return false;
    }
    return true;
  }

  for (let i = 0; i < pathNodes.length; i++) {
    for (let j = i + 1; j < pathNodes.length; j++) {
      const a = pathNodes[i];
      const b = pathNodes[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < gridSpacing * 1.6) {
        if (segmentClearsBuildings(a.x, a.y, b.x, b.y)) {
          pathSegments.push({ from: a.id, to: b.id });
        }
      }
    }
  }

  const tilesX = Math.ceil(worldWidth / TILE);
  const tilesY = Math.ceil(worldHeight / TILE);

  const sidewalkVariants = ['ground-sidewalk-cracked', 'ground-sidewalk-clean', 'ground-sidewalk-brick'];
  const roadVariants = ['ground-road-asphalt', 'ground-road-wet', 'ground-road-cobblestone'];

  const groundTileMap: string[] = new Array(tilesX * tilesY);

  for (let ty = 0; ty < tilesY; ty++) {
    for (let tx = 0; tx < tilesX; tx++) {
      const idx = ty * tilesX + tx;
      const px = tx * TILE + TILE / 2;
      const py = ty * TILE + TILE / 2;

      if (isRoadTile({ roads, tileSize: TILE } as LevelLayout, tx, ty)) {
        let closestZoneType = 'commercial';
        let closestDist = Infinity;
        for (const z of zones) {
          const dx = px - z.cx;
          const dy = py - z.cy;
          const d = dx * dx + dy * dy;
          if (d < closestDist) {
            closestDist = d;
            closestZoneType = z.type;
          }
        }
        if (closestZoneType === 'plaza') {
          groundTileMap[idx] = 'ground-road-cobblestone';
        } else if (closestZoneType === 'residential') {
          groundTileMap[idx] = 'ground-road-wet';
        } else {
          groundTileMap[idx] = 'ground-road-asphalt';
        }
      } else {
        let closestZoneType = 'dense';
        let closestDist = Infinity;
        for (const z of zones) {
          const dx = px - z.cx;
          const dy = py - z.cy;
          const d = dx * dx + dy * dy;
          if (d < closestDist) {
            closestDist = d;
            closestZoneType = z.type;
          }
        }
        if (closestZoneType === 'plaza') {
          groundTileMap[idx] = 'ground-plaza-stone';
        } else if (closestZoneType === 'residential') {
          const hash = ((tx * 7 + ty * 13) % 3);
          groundTileMap[idx] = hash === 0 ? 'ground-sidewalk-clean' : hash === 1 ? 'ground-dirt-path' : 'ground-sidewalk-cracked';
        } else if (closestZoneType === 'commercial') {
          const hash = ((tx * 11 + ty * 17) % 2);
          groundTileMap[idx] = hash === 0 ? 'ground-sidewalk-clean' : 'ground-sidewalk-brick';
        } else {
          const hash = ((tx * 5 + ty * 9) % 3);
          groundTileMap[idx] = hash === 0 ? 'ground-sidewalk-cracked' : hash === 1 ? 'ground-sidewalk-brick' : 'ground-sidewalk-clean';
        }
      }
    }
  }

  return {
    worldWidth,
    worldHeight,
    tileSize: TILE,
    groundTiles: ['sidewalk', 'road'],
    groundTileMap,
    tilesX,
    tilesY,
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
