const PERM_SIZE = 256;
const perm = new Uint8Array(PERM_SIZE * 2);
const gradX = new Float32Array(PERM_SIZE);
const gradY = new Float32Array(PERM_SIZE);

function seed(s: number = 0) {
  const m = 4294967296;
  const a = 1664525;
  const c = 1013904223;
  let z = s >>> 0;
  for (let i = 0; i < PERM_SIZE; i++) {
    perm[i] = i;
  }
  for (let i = PERM_SIZE - 1; i > 0; i--) {
    z = (a * z + c) % m;
    const j = z % (i + 1);
    const tmp = perm[i];
    perm[i] = perm[j];
    perm[j] = tmp;
  }
  for (let i = 0; i < PERM_SIZE; i++) {
    perm[i + PERM_SIZE] = perm[i];
    const angle = (perm[i] / PERM_SIZE) * Math.PI * 2;
    gradX[i] = Math.cos(angle);
    gradY[i] = Math.sin(angle);
  }
}

seed(42);

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function grad(hash: number, dx: number, dy: number): number {
  const h = hash & 255;
  return gradX[h] * dx + gradY[h] * dy;
}

export function perlin2d(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);

  const u = fade(xf);
  const v = fade(yf);

  const aa = perm[perm[xi] + yi];
  const ab = perm[perm[xi] + yi + 1];
  const ba = perm[perm[xi + 1] + yi];
  const bb = perm[perm[xi + 1] + yi + 1];

  const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
  const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);

  return lerp(x1, x2, v);
}

export function seedPerlin(s: number): void {
  seed(s);
}
