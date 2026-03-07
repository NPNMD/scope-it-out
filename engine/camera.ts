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
  worldBounds: WorldBounds,
  viewportW: number = INTERNAL_WIDTH,
  viewportH: number = INTERNAL_HEIGHT
): Camera {
  const viewW = viewportW / camera.zoom;
  const viewH = viewportH / camera.zoom;

  let clampedX = camera.x;
  let clampedY = camera.y;

  if (viewW >= worldBounds.width) {
    clampedX = worldBounds.width / 2 - viewportW / (2 * camera.zoom);
  } else {
    const minX = -(viewW / 2);
    const maxX = worldBounds.width - viewW / 2;
    clampedX = Math.max(minX, Math.min(maxX, camera.x));
  }

  if (viewH >= worldBounds.height) {
    clampedY = worldBounds.height / 2 - viewportH / (2 * camera.zoom);
  } else {
    const minY = -(viewH / 2);
    const maxY = worldBounds.height - viewH / 2;
    clampedY = Math.max(minY, Math.min(maxY, camera.y));
  }

  return {
    x: clampedX,
    y: clampedY,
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
): { scale: number; offsetX: number; offsetY: number; viewportW: number; viewportH: number } {
  const scale = deviceWidth / INTERNAL_WIDTH;
  const viewportW = INTERNAL_WIDTH;
  const viewportH = deviceHeight / scale;

  return { scale, offsetX: 0, offsetY: 0, viewportW, viewportH };
}
