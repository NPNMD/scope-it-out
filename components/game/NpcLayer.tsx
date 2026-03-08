import React, { useMemo } from 'react';
import {
  Group,
  Image,
  Rect,
  rect,
  SkImage,
  FilterMode,
  MipmapMode,
  ColorMatrix,
  Paint,
  Shadow,
} from '@shopify/react-native-skia';
import { NPC } from '@/engine/npcManager';
import { Camera, INTERNAL_WIDTH, INTERNAL_HEIGHT } from '@/engine/camera';
import {
  getAnimationFrame,
  parseSpriteSheet,
  RENDERED_SIZE,
  SPRITE_SIZE,
  SpriteSheet,
} from '@/engine/spriteSheet';

const GRAYSCALE_MATRIX = [
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0, 0, 0, 1, 0,
];

const TARGET_GRAYSCALE_MATRIX = [
  0.299, 0.587, 0.114, 0, 0.06,
  0.299, 0.587, 0.114, 0, 0.06,
  0.299, 0.587, 0.114, 0, 0.06,
  0, 0, 0, 1, 0,
];

const TARGET_SCALE_BOOST = 1.0;

interface NpcLayerProps {
  npcs: NPC[];
  crowdImages: (SkImage | null)[];
  targetImages: (SkImage | null)[];
  camera: Camera;
  viewportW?: number;
  viewportH?: number;
  highlightTarget?: boolean;
}

function NpcSprite({
  npc,
  sheet,
  highlight,
}: {
  npc: NPC;
  sheet: SpriteSheet;
  highlight?: boolean;
}) {
  if (npc.opacity <= 0) return null;

  const anim = sheet.animations[npc.direction];
  const frame = getAnimationFrame(anim, npc.animTime);

  const boost = npc.isTarget ? TARGET_SCALE_BOOST : 1;
  const renderSize = RENDERED_SIZE * boost;

  const drawX = npc.x - renderSize / 2;
  const drawY = npc.y - renderSize;

  const scaleX = renderSize / SPRITE_SIZE;
  const scaleY = renderSize / SPRITE_SIZE;

  const clipRect = rect(drawX, drawY, renderSize, renderSize);

  const imgX = drawX - frame.srcRect.x * scaleX;
  const imgY = drawY - frame.srcRect.y * scaleY;
  const imgW = sheet.image.width() * scaleX;
  const imgH = sheet.image.height() * scaleY;

  const grayscaleMatrix = npc.isTarget ? TARGET_GRAYSCALE_MATRIX : GRAYSCALE_MATRIX;

  return (
    <Group clip={clipRect} opacity={npc.opacity}>
      {highlight && npc.isTarget && (
        <Rect
          x={drawX - 2}
          y={drawY - 2}
          width={renderSize + 4}
          height={renderSize + 4}
          color="rgba(255, 68, 68, 0.35)"
          style="stroke"
          strokeWidth={3}
        />
      )}
      <Group
        layer={
          <Paint>
            <ColorMatrix matrix={grayscaleMatrix} />
          </Paint>
        }
      >
        <Image
          image={sheet.image}
          x={imgX}
          y={imgY}
          width={imgW}
          height={imgH}
          sampling={{ filter: FilterMode.Nearest, mipmap: MipmapMode.None }}
        />
      </Group>
    </Group>
  );
}

export function NpcLayer({ npcs, crowdImages, targetImages, camera, viewportW, viewportH, highlightTarget }: NpcLayerProps) {
  const vw = viewportW ?? INTERNAL_WIDTH;
  const vh = viewportH ?? INTERNAL_HEIGHT;

  const crowdKey = crowdImages.map(img => img ? 1 : 0).join('');
  const spriteSheets = useMemo(() => {
    return crowdImages.map(img => img ? parseSpriteSheet(img) : null);
  }, [crowdKey]);

  const targetKey = targetImages.map(img => img ? 1 : 0).join('');
  const targetSheets = useMemo(() => {
    return targetImages.map(img => img ? parseSpriteSheet(img) : null);
  }, [targetKey]);

  const cullMargin = 200;
  const effectiveVW = vw / (camera.zoom || 1);
  const effectiveVH = vh / (camera.zoom || 1);
  const viewLeft = camera.x - cullMargin;
  const viewRight = camera.x + effectiveVW + cullMargin;
  const viewTop = camera.y - cullMargin;
  const viewBottom = camera.y + effectiveVH + cullMargin;

  const npcElements: React.ReactElement[] = [];

  for (const npc of npcs) {
    if (npc.x < viewLeft || npc.x > viewRight || npc.y < viewTop || npc.y > viewBottom) continue;

    let sheet: SpriteSheet | null = null;

    if (npc.isTarget) {
      sheet = targetSheets[npc.spriteSheetIndex] || null;
    } else {
      sheet = spriteSheets[npc.spriteSheetIndex] || null;
    }

    if (!sheet) continue;

    npcElements.push(
      <NpcSprite key={npc.id} npc={npc} sheet={sheet} highlight={highlightTarget} />
    );
  }

  return <Group>{npcElements}</Group>;
}
