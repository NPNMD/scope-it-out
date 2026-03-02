export const INTERNAL_WIDTH = 480;
export const INTERNAL_HEIGHT = 270;

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export interface WorldBounds {
  width: number;
  height: number;
}

export function createCamera(): Camera {
  return { x: 0, y: 0, zoom: 1 };
}

export function clampCamera(
  camera: Camera,
  worldBounds: WorldBounds
): Camera {
  const viewW = INTERNAL_WIDTH / camera.zoom;
  const viewH = INTERNAL_HEIGHT / camera.zoom;

  const minX = -(viewW / 2);
  const minY = -(viewH / 2);
  const maxX = worldBounds.width - viewW / 2;
  const maxY = worldBounds.height - viewH / 2;

  return {
    x: Math.max(minX, Math.min(maxX, camera.x)),
    y: Math.max(minY, Math.min(maxY, camera.y)),
    zoom: camera.zoom,
  };
}

export function worldToScreen(
  worldX: number,
  worldY: number,
  camera: Camera
): { x: number; y: number } {
  return {
    x: (worldX - camera.x) * camera.zoom,
    y: (worldY - camera.y) * camera.zoom,
  };
}

export function screenToWorld(
  screenX: number,
  screenY: number,
  camera: Camera,
  canvasScale: number
): { x: number; y: number } {
  const internalX = screenX / canvasScale;
  const internalY = screenY / canvasScale;
  return {
    x: internalX / camera.zoom + camera.x,
    y: internalY / camera.zoom + camera.y,
  };
}

export function getCanvasScale(
  deviceWidth: number,
  deviceHeight: number
): { scale: number; offsetX: number; offsetY: number } {
  const scaleX = deviceWidth / INTERNAL_WIDTH;
  const scaleY = deviceHeight / INTERNAL_HEIGHT;
  const scale = Math.min(scaleX, scaleY);

  const offsetX = (deviceWidth - INTERNAL_WIDTH * scale) / 2;
  const offsetY = (deviceHeight - INTERNAL_HEIGHT * scale) / 2;

  return { scale, offsetX, offsetY };
}
