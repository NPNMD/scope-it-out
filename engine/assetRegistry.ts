import type { DataSourceParam } from '@shopify/react-native-skia';

const CROWD_ASSETS: DataSourceParam[] = [
  require('@/assets/game/npcs/crowd-cityblock-business-suit-01.png'),
  require('@/assets/game/npcs/crowd-cityblock-business-suit-02.png'),
  require('@/assets/game/npcs/crowd-cityblock-hoodie-01.png'),
  require('@/assets/game/npcs/crowd-cityblock-hoodie-02.png'),
  require('@/assets/game/npcs/crowd-cityblock-casual-dress-01.png'),
  require('@/assets/game/npcs/crowd-cityblock-casual-dress-02.png'),
  require('@/assets/game/npcs/crowd-cityblock-commuter-01.png'),
  require('@/assets/game/npcs/crowd-cityblock-commuter-02.png'),
  require('@/assets/game/npcs/crowd-cityblock-student-01.png'),
  require('@/assets/game/npcs/crowd-cityblock-student-02.png'),
];

const TARGET_ASSETS: DataSourceParam[] = [
  require('@/assets/game/targets/target-01-flamingo.png'),
  require('@/assets/game/targets/target-02-consul.png'),
  require('@/assets/game/targets/target-03-canary.png'),
  require('@/assets/game/targets/target-04-lumberjack.png'),
  require('@/assets/game/targets/target-05-tourist.png'),
  require('@/assets/game/targets/target-06-nun.png'),
  require('@/assets/game/targets/target-07-sailor.png'),
  require('@/assets/game/targets/target-08-cowboy.png'),
  require('@/assets/game/targets/target-09-surgeon.png'),
  require('@/assets/game/targets/target-10-mime.png'),
];

const ENV_ASSETS: Record<string, DataSourceParam> = {
  'city-background': require('@/assets/game/environment/city-block/city-background.png'),
  'tileset-sidewalk': require('@/assets/game/environment/city-block/tileset-sidewalk.png'),
  'tileset-road': require('@/assets/game/environment/city-block/tileset-road.png'),
  'ground-sidewalk-cracked': require('@/assets/game/environment/city-block/ground-sidewalk-cracked.png'),
  'ground-sidewalk-clean': require('@/assets/game/environment/city-block/ground-sidewalk-clean.png'),
  'ground-sidewalk-brick': require('@/assets/game/environment/city-block/ground-sidewalk-brick.png'),
  'ground-road-asphalt': require('@/assets/game/environment/city-block/ground-road-asphalt.png'),
  'ground-road-wet': require('@/assets/game/environment/city-block/ground-road-wet.png'),
  'ground-road-cobblestone': require('@/assets/game/environment/city-block/ground-road-cobblestone.png'),
  'ground-plaza-stone': require('@/assets/game/environment/city-block/ground-plaza-stone.png'),
  'ground-dirt-path': require('@/assets/game/environment/city-block/ground-dirt-path.png'),
  'building-apartment-01': require('@/assets/game/environment/city-block/building-apartment-01.png'),
  'building-apartment-02': require('@/assets/game/environment/city-block/building-apartment-02.png'),
  'building-apartment-03': require('@/assets/game/environment/city-block/building-apartment-03.png'),
  'building-office-01': require('@/assets/game/environment/city-block/building-office-01.png'),
  'building-office-02': require('@/assets/game/environment/city-block/building-office-02.png'),
  'building-office-03': require('@/assets/game/environment/city-block/building-office-03.png'),
  'building-shop-01': require('@/assets/game/environment/city-block/building-shop-01.png'),
  'building-shop-02': require('@/assets/game/environment/city-block/building-shop-02.png'),
  'building-shop-03': require('@/assets/game/environment/city-block/building-shop-03.png'),
  'prop-car-01': require('@/assets/game/environment/city-block/prop-car-01.png'),
  'prop-car-02': require('@/assets/game/environment/city-block/prop-car-02.png'),
  'prop-car-03': require('@/assets/game/environment/city-block/prop-car-03.png'),
  'prop-car-04': require('@/assets/game/environment/city-block/prop-car-04.png'),
  'prop-tree': require('@/assets/game/environment/city-block/prop-tree.png'),
  'prop-tree-02': require('@/assets/game/environment/city-block/prop-tree-02.png'),
  'prop-tree-03': require('@/assets/game/environment/city-block/prop-tree-03.png'),
  'prop-bench': require('@/assets/game/environment/city-block/prop-bench.png'),
  'prop-lamppost': require('@/assets/game/environment/city-block/prop-lamppost.png'),
  'prop-dumpster': require('@/assets/game/environment/city-block/prop-dumpster.png'),
  'prop-newsstand': require('@/assets/game/environment/city-block/prop-newsstand.png'),
};

const VFX_ASSETS: Record<string, DataSourceParam> = {
  'blood-splat-01': require('@/assets/game/vfx/blood-splat-01.png'),
  'blood-splat-02': require('@/assets/game/vfx/blood-splat-02.png'),
  'blood-splat-03': require('@/assets/game/vfx/blood-splat-03.png'),
  'gray-splat': require('@/assets/game/vfx/gray-splat.png'),
};

export function getCrowdAssets(): DataSourceParam[] {
  return CROWD_ASSETS;
}

export function getTargetAssets(): DataSourceParam[] {
  return TARGET_ASSETS;
}

export function getTargetAsset(index: number): DataSourceParam | undefined {
  return TARGET_ASSETS[index];
}

export const TARGET_DESCRIPTORS: string[][] = [
  ['Pink feathered outfit', 'Tall headdress', 'Flashy accessories'],
  ['Dark formal suit', 'Diplomatic sash', 'Briefcase'],
  ['Bright yellow coat', 'Small hat', 'Songbird companion'],
  ['Red flannel shirt', 'Thick beard', 'Carrying an axe'],
  ['Hawaiian shirt', 'Camera around neck', 'Sunhat and sandals'],
  ['Black and white habit', 'Rosary beads', 'Modest attire'],
  ['Navy peacoat', 'Sailor cap', 'Anchor tattoo'],
  ['Wide-brim hat', 'Leather boots', 'Bolo tie'],
  ['Blue scrubs', 'Surgical mask', 'Latex gloves'],
  ['Black and white stripes', 'White face paint', 'Beret'],
];

export const TARGET_NAMES: string[] = [
  'The Flamingo',
  'The Consul',
  'The Canary',
  'The Lumberjack',
  'The Tourist',
  'The Nun',
  'The Sailor',
  'The Cowboy',
  'The Surgeon',
  'The Mime',
];

export function getEnvAsset(key: string): DataSourceParam | undefined {
  return ENV_ASSETS[key];
}

export function getVfxAsset(key: string): DataSourceParam | undefined {
  return VFX_ASSETS[key];
}

export const CROWD_COUNT = CROWD_ASSETS.length;
export const TARGET_COUNT = TARGET_ASSETS.length;
