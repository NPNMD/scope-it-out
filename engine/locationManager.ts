import { LevelLayout, generateParameterizedCity } from './levelLayout';

export interface LocationConfig {
  id: string;
  name: string;
  description: string;
  worldWidth: number;
  worldHeight: number;
  gridSpacing: number;
  crowdDensityModifier: number;
  roadPattern: 'standard' | 'dense' | 'sparse' | 'grid' | 'boulevard';
  hRoadCount: number;
  vRoadCount: number;
  roadWidth: number;
  sidewalkWidth: number;
}

const LOCATIONS: LocationConfig[] = [
  {
    id: 'downtown',
    name: 'Downtown',
    description: 'Busy commercial district with heavy foot traffic',
    worldWidth: 3200,
    worldHeight: 1786,
    gridSpacing: 80,
    crowdDensityModifier: 1.0,
    roadPattern: 'standard',
    hRoadCount: 4,
    vRoadCount: 5,
    roadWidth: 155,
    sidewalkWidth: 40,
  },
  {
    id: 'old-quarter',
    name: 'Old Quarter',
    description: 'Narrow cobblestone streets with cramped alleyways',
    worldWidth: 2800,
    worldHeight: 1600,
    gridSpacing: 60,
    crowdDensityModifier: 1.2,
    roadPattern: 'dense',
    hRoadCount: 5,
    vRoadCount: 6,
    roadWidth: 110,
    sidewalkWidth: 30,
  },
  {
    id: 'embassy-row',
    name: 'Embassy Row',
    description: 'Wide boulevards lined with diplomatic compounds',
    worldWidth: 3600,
    worldHeight: 2000,
    gridSpacing: 100,
    crowdDensityModifier: 0.8,
    roadPattern: 'boulevard',
    hRoadCount: 3,
    vRoadCount: 4,
    roadWidth: 200,
    sidewalkWidth: 50,
  },
  {
    id: 'market-district',
    name: 'Market District',
    description: 'Crowded open-air markets with narrow passages',
    worldWidth: 2600,
    worldHeight: 1500,
    gridSpacing: 55,
    crowdDensityModifier: 1.4,
    roadPattern: 'dense',
    hRoadCount: 6,
    vRoadCount: 5,
    roadWidth: 100,
    sidewalkWidth: 35,
  },
  {
    id: 'financial-center',
    name: 'Financial Center',
    description: 'Sleek glass towers and wide plazas',
    worldWidth: 3400,
    worldHeight: 1900,
    gridSpacing: 90,
    crowdDensityModifier: 0.9,
    roadPattern: 'grid',
    hRoadCount: 4,
    vRoadCount: 4,
    roadWidth: 180,
    sidewalkWidth: 45,
  },
  {
    id: 'waterfront',
    name: 'Waterfront',
    description: 'Dockside promenades with scattered warehouses',
    worldWidth: 3800,
    worldHeight: 1700,
    gridSpacing: 85,
    crowdDensityModifier: 0.7,
    roadPattern: 'sparse',
    hRoadCount: 3,
    vRoadCount: 3,
    roadWidth: 160,
    sidewalkWidth: 40,
  },
  {
    id: 'transit-hub',
    name: 'Transit Hub',
    description: 'Bustling station concourse with commuter crowds',
    worldWidth: 3000,
    worldHeight: 1800,
    gridSpacing: 65,
    crowdDensityModifier: 1.3,
    roadPattern: 'grid',
    hRoadCount: 5,
    vRoadCount: 5,
    roadWidth: 140,
    sidewalkWidth: 38,
  },
  {
    id: 'industrial-zone',
    name: 'Industrial Zone',
    description: 'Abandoned factories and loading docks',
    worldWidth: 4000,
    worldHeight: 2200,
    gridSpacing: 110,
    crowdDensityModifier: 0.6,
    roadPattern: 'sparse',
    hRoadCount: 3,
    vRoadCount: 3,
    roadWidth: 190,
    sidewalkWidth: 42,
  },
];

export function getLocation(locationId: string): LocationConfig {
  return LOCATIONS.find(l => l.id === locationId) ?? LOCATIONS[0];
}

export function getLocationForLevel(level: number): LocationConfig {
  if (level >= 1 && level <= 8) {
    return LOCATIONS[level - 1];
  }
  const idx = (level - 1) % LOCATIONS.length;
  return LOCATIONS[idx];
}

export function getAllLocations(): LocationConfig[] {
  return LOCATIONS;
}

export function generateLocationLayout(locationId: string, targetIndex: number): LevelLayout {
  const loc = getLocation(locationId);
  return generateParameterizedCity(targetIndex, {
    worldWidth: loc.worldWidth,
    worldHeight: loc.worldHeight,
    gridSpacing: loc.gridSpacing,
    crowdDensityModifier: loc.crowdDensityModifier,
    hRoadCount: loc.hRoadCount,
    vRoadCount: loc.vRoadCount,
    roadWidth: loc.roadWidth,
    sidewalkWidth: loc.sidewalkWidth,
  });
}
