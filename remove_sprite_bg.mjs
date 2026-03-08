import sharp from 'sharp';

const CELL_W = 96, CELL_H = 96, COLS = 5, ROWS = 4;

function colorKey(r, g, b) { return (r << 16) | (g << 8) | b; }

function colorDist(r1,g1,b1, r2,g2,b2) {
  return Math.sqrt((r1-r2)**2 + (g1-g2)**2 + (b1-b2)**2);
}

function processCell(data, w, h) {
  // Build a histogram of all colors in the cell
  const histogram = new Map();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const key = colorKey(data[i], data[i+1], data[i+2]);
      histogram.set(key, (histogram.get(key) || 0) + 1);
    }
  }
  
  // The most frequent color is the background
  let maxCount = 0, bgKey = 0;
  for (const [k, c] of histogram) {
    if (c > maxCount) { maxCount = c; bgKey = k; }
  }
  
  const bgR = (bgKey >> 16) & 0xFF;
  const bgG = (bgKey >> 8) & 0xFF;
  const bgB = bgKey & 0xFF;
  
  // Verify it's actually a background by checking corners match
  // (safety check — if the most common color is part of the character, skip)
  const corners = [
    [0, 0], [w-1, 0], [0, h-1], [w-1, h-1],
    [1, 0], [0, 1], [w-2, 0], [w-1, 1],
    [1, h-1], [0, h-2], [w-2, h-1], [w-1, h-2]
  ];
  let cornerMatches = 0;
  for (const [cx, cy] of corners) {
    const ci = (cy * w + cx) * 4;
    if (colorDist(data[ci], data[ci+1], data[ci+2], bgR, bgG, bgB) <= 50) {
      cornerMatches++;
    }
  }
  
  // If fewer than 4 of 12 corner pixels match, this might not be bg — use corner consensus instead
  let finalBgR = bgR, finalBgG = bgG, finalBgB = bgB;
  if (cornerMatches < 4) {
    // Fall back to most common corner color
    const cornerHist = new Map();
    for (const [cx, cy] of corners) {
      const ci = (cy * w + cx) * 4;
      const key = colorKey(data[ci], data[ci+1], data[ci+2]);
      cornerHist.set(key, (cornerHist.get(key) || 0) + 1);
    }
    let cMax = 0, cKey = bgKey;
    for (const [k, c] of cornerHist) {
      if (c > cMax) { cMax = c; cKey = k; }
    }
    finalBgR = (cKey >> 16) & 0xFF;
    finalBgG = (cKey >> 8) & 0xFF;
    finalBgB = cKey & 0xFF;
  }
  
  // Remove all pixels matching the background color (with fuzz)
  const FUZZ = 42;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (colorDist(data[i], data[i+1], data[i+2], finalBgR, finalBgG, finalBgB) <= FUZZ) {
        data[i+3] = 0;
      }
    }
  }
  
  return data;
}

async function processSpritesheet(inputPath) {
  const { data, info } = await sharp(inputPath)
    .resize(COLS * CELL_W, ROWS * CELL_H, { fit: 'fill', kernel: 'nearest' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  
  const buf = Buffer.from(data);
  const fullW = info.width;
  
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cellBuf = Buffer.alloc(CELL_W * CELL_H * 4);
      for (let y = 0; y < CELL_H; y++) {
        const src = ((row * CELL_H + y) * fullW + col * CELL_W) * 4;
        const dst = y * CELL_W * 4;
        buf.copy(cellBuf, dst, src, src + CELL_W * 4);
      }
      
      processCell(cellBuf, CELL_W, CELL_H);
      
      for (let y = 0; y < CELL_H; y++) {
        const dst = ((row * CELL_H + y) * fullW + col * CELL_W) * 4;
        const src = y * CELL_W * 4;
        cellBuf.copy(buf, dst, src, src + CELL_W * 4);
      }
    }
  }
  
  await sharp(buf, { raw: { width: COLS * CELL_W, height: ROWS * CELL_H, channels: 4 } })
    .png()
    .toFile(inputPath);
  
  const { data: vData } = await sharp(inputPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let transparent = 0;
  for (let i = 3; i < vData.length; i += 4) { if (vData[i] === 0) transparent++; }
  return Math.round(100 * transparent / (vData.length / 4));
}

const files = process.argv.slice(2);
for (const f of files) {
  try {
    const pct = await processSpritesheet(f);
    console.log(`OK: ${f.split('/').pop()} (${pct}%)`);
  } catch (e) {
    console.error(`FAIL: ${f.split('/').pop()}: ${e.message}`);
  }
}
