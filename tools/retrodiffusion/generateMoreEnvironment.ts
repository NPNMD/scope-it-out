import { generateAndSave, delay, inference, saveBase64Image } from './rdClient';
import * as fs from 'fs';
import * as path from 'path';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/environment/city-block');

interface AssetDef {
  id: string;
  prompt: string;
  prompt_style: string;
  width: number;
  height: number;
  remove_bg?: boolean;
  extra_prompt?: string;
}

const ALL_ASSETS: AssetDef[] = [
  {
    id: 'building-apartment-02',
    prompt: 'old brownstone apartment building, worn red brick, arched windows, rooftop water tower, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    remove_bg: true,
  },
  {
    id: 'building-apartment-03',
    prompt: 'tall grey concrete housing block, many small windows, flat roof, brutalist style, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    remove_bg: true,
  },
  {
    id: 'building-office-02',
    prompt: 'sleek dark glass corporate tower, narrow tall modern building, tinted windows, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    remove_bg: true,
  },
  {
    id: 'building-office-03',
    prompt: 'old stone bank building with pillars, classical facade, wide entrance with steps, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    remove_bg: true,
  },
  {
    id: 'building-shop-02',
    prompt: 'small restaurant with red awning, checkered sign, cozy urban eatery storefront, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    remove_bg: true,
  },
  {
    id: 'building-shop-03',
    prompt: 'pharmacy drugstore with green cross sign, white facade, urban corner store, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    remove_bg: true,
  },
  {
    id: 'prop-car-03',
    prompt: 'parked dark blue SUV truck, top down view, urban street',
    prompt_style: 'rd_tile__scene_object',
    width: 96, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-car-04',
    prompt: 'parked white delivery van, top down view, city street',
    prompt_style: 'rd_tile__scene_object',
    width: 96, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-tree-02',
    prompt: 'large round oak tree with full green canopy, top down view, city park',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-tree-03',
    prompt: 'thin tall birch tree, sparse small leaves, top down view, urban sidewalk',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-bench',
    prompt: 'wooden park bench, simple urban street furniture, top down view',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-lamppost',
    prompt: 'single metal street lamppost with round light, urban city, top down view',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-dumpster',
    prompt: 'green metal dumpster garbage container, urban alley, top down view',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    remove_bg: true,
  },
  {
    id: 'prop-newsstand',
    prompt: 'small urban newspaper stand kiosk, magazines on display, top down view',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    remove_bg: true,
  },
  {
    id: 'tileset-sidewalk-02',
    prompt: 'cracked old concrete sidewalk with weeds growing through, urban worn pavement',
    prompt_style: 'rd_tile__tileset',
    width: 64, height: 64,
  },
  {
    id: 'tileset-road-02',
    prompt: 'weathered dark asphalt road with faded lane markings and patchy repairs',
    extra_prompt: 'concrete sidewalk curb edge',
    prompt_style: 'rd_tile__tileset_advanced',
    width: 64, height: 64,
  },
];

async function generateWithRetry(asset: AssetDef, maxRetries: number = 2): Promise<boolean> {
  const outputPath = path.join(OUTPUT_DIR, `${asset.id}.png`);

  if (fs.existsSync(outputPath)) {
    console.log(`  Skipping ${asset.id} (already exists)`);
    return true;
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const params: any = {
        prompt: asset.prompt,
        prompt_style: asset.prompt_style,
        width: asset.width,
        height: asset.height,
        num_images: 1,
      };
      if (asset.remove_bg) params.remove_bg = true;
      if (asset.extra_prompt) params.extra_prompt = asset.extra_prompt;

      const result = await generateAndSave(params, outputPath, asset.id);
      return true;
    } catch (err: any) {
      console.error(`  Attempt ${attempt + 1} failed for ${asset.id}: ${err.message.slice(0, 100)}`);
      if (attempt < maxRetries) {
        console.log(`  Retrying in 3s...`);
        await delay(3000);
      }
    }
  }
  return false;
}

async function main() {
  let generated = 0;
  let failed = 0;

  console.log(`=== Generating ${ALL_ASSETS.length} environment assets (with retry) ===\n`);

  for (const asset of ALL_ASSETS) {
    const ok = await generateWithRetry(asset);
    if (ok) generated++;
    else failed++;
    await delay(800);
  }

  console.log(`\n=== Done! Generated: ${generated}, Failed: ${failed} ===`);
}

main().catch(console.error);
