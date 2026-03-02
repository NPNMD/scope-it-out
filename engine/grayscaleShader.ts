import { Skia } from '@shopify/react-native-skia';

const GRAYSCALE_GLSL = `
uniform shader image;
uniform float isGrayscale;

half4 main(float2 coord) {
  half4 col = image.eval(coord);
  float gray = dot(col.rgb, half3(0.299, 0.587, 0.114));
  return isGrayscale > 0.5
    ? half4(gray, gray, gray, col.a)
    : col;
}
`;

let _shaderEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | null = null;

export function getGrayscaleShader() {
  if (!_shaderEffect) {
    _shaderEffect = Skia.RuntimeEffect.Make(GRAYSCALE_GLSL);
    if (!_shaderEffect) {
      throw new Error('Failed to compile grayscale shader');
    }
  }
  return _shaderEffect;
}
