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
  require('@/assets/game/targets/target-11-chef.png'),
  require('@/assets/game/targets/target-12-detective.png'),
  require('@/assets/game/targets/target-13-jester.png'),
  require('@/assets/game/targets/target-14-professor.png'),
  require('@/assets/game/targets/target-15-astronaut.png'),
  require('@/assets/game/targets/target-16-viking.png'),
  require('@/assets/game/targets/target-17-pirate.png'),
  require('@/assets/game/targets/target-18-geisha.png'),
  require('@/assets/game/targets/target-19-punk.png'),
  require('@/assets/game/targets/target-20-pharaoh.png'),
  require('@/assets/game/targets/target-21-boxer.png'),
  require('@/assets/game/targets/target-22-ballerina.png'),
  require('@/assets/game/targets/target-23-wizard.png'),
  require('@/assets/game/targets/target-24-sheriff.png'),
  require('@/assets/game/targets/target-25-samurai.png'),
  require('@/assets/game/targets/target-26-clown.png'),
  require('@/assets/game/targets/target-27-aviator.png'),
  require('@/assets/game/targets/target-28-monk.png'),
  require('@/assets/game/targets/target-29-vampire.png'),
  require('@/assets/game/targets/target-30-robot.png'),
  require('@/assets/game/targets/target-31-firefighter.png'),
  require('@/assets/game/targets/target-32-musician.png'),
  require('@/assets/game/targets/target-33-spy.png'),
  require('@/assets/game/targets/target-34-wrestler.png'),
  require('@/assets/game/targets/target-35-beekeeper.png'),
  require('@/assets/game/targets/target-36-admiral.png'),
  require('@/assets/game/targets/target-37-duchess.png'),
  require('@/assets/game/targets/target-38-prospector.png'),
  require('@/assets/game/targets/target-39-shaman.png'),
  require('@/assets/game/targets/target-40-mechanic.png'),
  require('@/assets/game/targets/target-41-hiker.png'),
  require('@/assets/game/targets/target-42-diver.png'),
  require('@/assets/game/targets/target-43-gardener.png'),
  require('@/assets/game/targets/target-44-priest.png'),
  require('@/assets/game/targets/target-45-barista.png'),
  require('@/assets/game/targets/target-46-matador.png'),
  require('@/assets/game/targets/target-47-conductor.png'),
  require('@/assets/game/targets/target-48-witch.png'),
  require('@/assets/game/targets/target-49-archer.png'),
  require('@/assets/game/targets/target-50-judge.png'),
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
  'The Chef',
  'The Detective',
  'The Jester',
  'The Professor',
  'The Astronaut',
  'The Viking',
  'The Pirate',
  'The Geisha',
  'The Punk',
  'The Pharaoh',
  'The Boxer',
  'The Ballerina',
  'The Wizard',
  'The Sheriff',
  'The Samurai',
  'The Clown',
  'The Aviator',
  'The Monk',
  'The Vampire',
  'The Robot',
  'The Firefighter',
  'The Musician',
  'The Spy',
  'The Wrestler',
  'The Beekeeper',
  'The Admiral',
  'The Duchess',
  'The Prospector',
  'The Shaman',
  'The Mechanic',
  'The Hiker',
  'The Diver',
  'The Gardener',
  'The Priest',
  'The Barista',
  'The Matador',
  'The Conductor',
  'The Witch',
  'The Archer',
  'The Judge',
];

export function getEnvAsset(key: string): DataSourceParam | undefined {
  return ENV_ASSETS[key];
}

export function getVfxAsset(key: string): DataSourceParam | undefined {
  return VFX_ASSETS[key];
}

export const CROWD_COUNT = CROWD_ASSETS.length;
export const TARGET_COUNT = TARGET_ASSETS.length;
