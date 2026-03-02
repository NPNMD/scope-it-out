import { SkImage, SkRect, rect } from '@shopify/react-native-skia';

export const SPRITE_SIZE = 32;
export const SPRITE_SCALE = 3;
export const RENDERED_SIZE = SPRITE_SIZE * SPRITE_SCALE;

export const ANIM_FPS = 4;
export const WALK_FRAME_COUNT = 3;

export enum Direction {
  Down = 0,
  Left = 1,
  Right = 2,
  Up = 3,
}

export interface SpriteFrame {
  srcRect: SkRect;
}

export interface SpriteAnimation {
  frames: SpriteFrame[];
  frameCount: number;
}

export interface SpriteSheet {
  image: SkImage;
  animations: Record<Direction, SpriteAnimation>;
  idleFrames: Record<Direction, SpriteFrame>;
}

export function parseSpriteSheet(image: SkImage): SpriteSheet {
  const imgWidth = image.width();
  const imgHeight = image.height();
  const cols = Math.floor(imgWidth / SPRITE_SIZE);
  const rows = Math.floor(imgHeight / SPRITE_SIZE);

  const animations: Record<Direction, SpriteAnimation> = {
    [Direction.Down]: { frames: [], frameCount: 0 },
    [Direction.Left]: { frames: [], frameCount: 0 },
    [Direction.Right]: { frames: [], frameCount: 0 },
    [Direction.Up]: { frames: [], frameCount: 0 },
  };

  const idleFrames: Record<Direction, SpriteFrame> = {
    [Direction.Down]: { srcRect: rect(0, 0, SPRITE_SIZE, SPRITE_SIZE) },
    [Direction.Left]: { srcRect: rect(0, 0, SPRITE_SIZE, SPRITE_SIZE) },
    [Direction.Right]: { srcRect: rect(0, 0, SPRITE_SIZE, SPRITE_SIZE) },
    [Direction.Up]: { srcRect: rect(0, 0, SPRITE_SIZE, SPRITE_SIZE) },
  };

  const walkCols = Math.min(cols, WALK_FRAME_COUNT);

  if (rows >= 4) {
    const directions = [Direction.Down, Direction.Left, Direction.Right, Direction.Up];
    for (let row = 0; row < Math.min(rows, 4); row++) {
      const dir = directions[row];
      const frames: SpriteFrame[] = [];
      for (let col = 0; col < walkCols; col++) {
        frames.push({
          srcRect: rect(col * SPRITE_SIZE, row * SPRITE_SIZE, SPRITE_SIZE, SPRITE_SIZE),
        });
      }
      animations[dir] = { frames, frameCount: frames.length };
      idleFrames[dir] = frames[0];
    }
  } else {
    const frames: SpriteFrame[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < walkCols; col++) {
        frames.push({
          srcRect: rect(col * SPRITE_SIZE, row * SPRITE_SIZE, SPRITE_SIZE, SPRITE_SIZE),
        });
      }
    }
    for (const dir of [Direction.Down, Direction.Left, Direction.Right, Direction.Up]) {
      animations[dir] = { frames, frameCount: frames.length };
      idleFrames[dir] = frames[0];
    }
  }

  return { image, animations, idleFrames };
}

export function getAnimationFrame(
  anim: SpriteAnimation,
  elapsedTime: number
): SpriteFrame {
  if (anim.frameCount === 0) {
    return { srcRect: rect(0, 0, SPRITE_SIZE, SPRITE_SIZE) };
  }
  if (anim.frameCount <= 2) {
    const frameIndex = Math.floor(elapsedTime * ANIM_FPS) % anim.frameCount;
    return anim.frames[frameIndex];
  }
  const pingPongLength = (anim.frameCount - 1) * 2;
  const rawIndex = Math.floor(elapsedTime * ANIM_FPS) % pingPongLength;
  const frameIndex = rawIndex < anim.frameCount
    ? rawIndex
    : pingPongLength - rawIndex;
  return anim.frames[frameIndex];
}
