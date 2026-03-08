import React from 'react';
import {
  Group,
  Image,
  Paint,
  SkImage,
  FilterMode,
  MipmapMode,
  ColorMatrix,
} from '@shopify/react-native-skia';
import { LevelLayout } from '@/engine/levelLayout';

const GRAYSCALE_MATRIX = [
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0, 0, 0, 1, 0,
];

const LINEAR_SAMPLING = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

interface EnvironmentRendererProps {
  layout: LevelLayout;
  images: Record<string, SkImage | null>;
  camera: any;
  viewportW?: number;
  viewportH?: number;
  backgroundImage?: SkImage | null;
}

export const EnvironmentRenderer = React.memo(function EnvironmentRenderer({
  layout,
  images,
  camera,
  viewportW,
  viewportH,
  backgroundImage,
}: EnvironmentRendererProps) {
  if (layout.useBackgroundImage && backgroundImage) {
    return (
      <Group
        layer={
          <Paint>
            <ColorMatrix matrix={GRAYSCALE_MATRIX} />
          </Paint>
        }
      >
        <Image
          image={backgroundImage}
          x={0}
          y={0}
          width={layout.worldWidth}
          height={layout.worldHeight}
          sampling={LINEAR_SAMPLING}
        />
      </Group>
    );
  }

  return <Group />;
});
