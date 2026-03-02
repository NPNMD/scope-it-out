import { generateAndSave, delay } from './rdClient';
import * as path from 'path';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/environment/city-block');
const UI_DIR = path.resolve(__dirname, '../../assets/game/ui');
const VFX_DIR = path.resolve(__dirname, '../../assets/game/vfx');
const ICONS_DIR = path.resolve(__dirname, '../../assets/game/ui/icons');

interface AssetDef {
  id: string;
  prompt: string;
  prompt_style: string;
  width: number;
  height: number;
  outputDir: string;
  remove_bg?: boolean;
  tile_x?: boolean;
  tile_y?: boolean;
  extra_prompt?: string;
}

const CITY_BLOCK_ASSETS: AssetDef[] = [
  {
    id: 'tileset-sidewalk',
    prompt: 'grey concrete sidewalk with cracks and grime, urban city pavement',
    prompt_style: 'rd_tile__tileset',
    width: 32, height: 32,
    outputDir: OUTPUT_DIR,
  },
  {
    id: 'tileset-road',
    prompt: 'dark grey asphalt road surface, urban street',
    extra_prompt: 'concrete sidewalk curb edge',
    prompt_style: 'rd_tile__tileset_advanced',
    width: 32, height: 32,
    outputDir: OUTPUT_DIR,
  },
  {
    id: 'building-apartment-01',
    prompt: 'tall urban apartment building, brick facade, many windows, fire escape, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'building-office-01',
    prompt: 'modern glass office building, reflective windows, steel and glass facade, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'building-shop-01',
    prompt: 'small corner shop storefront, awning, neon sign, urban street level, top down isometric view',
    prompt_style: 'rd_plus__isometric_asset',
    width: 128, height: 128,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-lamppost',
    prompt: 'single metal street lamppost, urban city, simple design',
    prompt_style: 'rd_plus__topdown_asset',
    width: 32, height: 64,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-bench',
    prompt: 'wooden park bench, simple urban street furniture, top down view',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 32,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-trashcan',
    prompt: 'metal city trash can, urban street, simple cylindrical design, top down view',
    prompt_style: 'rd_plus__topdown_asset',
    width: 32, height: 32,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-car-01',
    prompt: 'parked sedan car, dark color, top down view, urban street',
    prompt_style: 'rd_tile__scene_object',
    width: 96, height: 64,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-car-02',
    prompt: 'parked taxi cab, yellow color, top down view, urban city street',
    prompt_style: 'rd_tile__scene_object',
    width: 96, height: 64,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-tree',
    prompt: 'single urban street tree, small canopy, top down view, city sidewalk tree',
    prompt_style: 'rd_plus__topdown_asset',
    width: 64, height: 64,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
  {
    id: 'prop-umbrella',
    prompt: 'black umbrella viewed from directly above, circular top down view, rain umbrella',
    prompt_style: 'rd_plus__topdown_asset',
    width: 32, height: 32,
    outputDir: OUTPUT_DIR,
    remove_bg: true,
  },
];

const VFX_ASSETS: AssetDef[] = [
  {
    id: 'blood-splat-01',
    prompt: 'bright red blood splatter, top down view, pixel art, vibrant crimson',
    prompt_style: 'rd_pro__default',
    width: 96, height: 96,
    outputDir: VFX_DIR,
    remove_bg: true,
  },
  {
    id: 'blood-splat-02',
    prompt: 'colorful paint splatter explosion, vibrant pink magenta and red, top down view, pixel art',
    prompt_style: 'rd_pro__default',
    width: 96, height: 96,
    outputDir: VFX_DIR,
    remove_bg: true,
  },
  {
    id: 'blood-splat-03',
    prompt: 'bright color splash impact, neon orange and red drops, top down view, pixel art',
    prompt_style: 'rd_pro__default',
    width: 96, height: 96,
    outputDir: VFX_DIR,
    remove_bg: true,
  },
  {
    id: 'gray-splat',
    prompt: 'grey dust cloud impact, muted grey particles, top down view, pixel art',
    prompt_style: 'rd_pro__default',
    width: 96, height: 96,
    outputDir: VFX_DIR,
    remove_bg: true,
  },
];

const UI_ASSETS: AssetDef[] = [
  {
    id: 'dossier-frame',
    prompt: 'worn manila folder with red CLASSIFIED stamp, spy dossier, pixel art, dark background',
    prompt_style: 'rd_pro__ui_panel',
    width: 256, height: 256,
    outputDir: UI_DIR,
  },
  {
    id: 'shop-panel',
    prompt: 'dark metal industrial panel with rivets, black market underground shop interface, pixel art',
    prompt_style: 'rd_pro__ui_panel',
    width: 256, height: 256,
    outputDir: UI_DIR,
  },
  {
    id: 'contract-card',
    prompt: 'weathered paper document with red wax seal, secret contract paper, pixel art',
    prompt_style: 'rd_pro__ui_panel',
    width: 256, height: 256,
    outputDir: UI_DIR,
  },
];

const ICON_ASSETS: AssetDef[] = [
  {
    id: 'icon-steady-hands',
    prompt: 'steady hand holding crosshair, precision aiming icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-iron-lungs',
    prompt: 'pair of glowing lungs, breath control icon, blue glow, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-offshore-account',
    prompt: 'pile of gold coins with dollar sign, money wealth icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-double-tap',
    prompt: 'two bullet cartridges crossed, ammunition icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-eagle-eye',
    prompt: 'eagle eye with scope crosshair, sniper vision icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-bullet-time',
    prompt: 'clock with bullet piercing through, slow motion time icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-heat',
    prompt: 'thermometer with red flame, danger heat level icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
  {
    id: 'icon-crosshair',
    prompt: 'sniper scope crosshair reticle, precision targeting icon, dark background',
    prompt_style: 'rd_plus__skill_icon',
    width: 32, height: 32,
    outputDir: ICONS_DIR,
    remove_bg: true,
  },
];

async function main() {
  const args = process.argv.slice(2);
  const generateAll = args.length === 0 || args.includes('--all');
  const generateEnv = args.includes('--env') || generateAll;
  const generateVfx = args.includes('--vfx') || generateAll;
  const generateUi = args.includes('--ui') || generateAll;
  const generateIcons = args.includes('--icons') || generateAll;

  let totalCost = 0;

  if (generateEnv) {
    console.log('=== Generating City Block Environment Assets ===\n');
    for (const asset of CITY_BLOCK_ASSETS) {
      const outputPath = path.join(asset.outputDir, `${asset.id}.png`);
      try {
        const params: any = {
          prompt: asset.prompt,
          prompt_style: asset.prompt_style,
          width: asset.width,
          height: asset.height,
          num_images: 1,
        };
        if (asset.remove_bg) params.remove_bg = true;
        if (asset.tile_x) params.tile_x = true;
        if (asset.tile_y) params.tile_y = true;
        if (asset.extra_prompt) params.extra_prompt = asset.extra_prompt;

        const result = await generateAndSave(params, outputPath, `Env: ${asset.id}`);
        totalCost += result.balance_cost;
        console.log('');
      } catch (err: any) {
        console.error(`  ERROR: ${err.message}\n`);
      }
      await delay(500);
    }
  }

  if (generateVfx) {
    console.log('\n=== Generating VFX Assets ===\n');
    for (const asset of VFX_ASSETS) {
      const outputPath = path.join(asset.outputDir, `${asset.id}.png`);
      try {
        const params: any = {
          prompt: asset.prompt,
          prompt_style: asset.prompt_style,
          width: asset.width,
          height: asset.height,
          num_images: 1,
        };
        if (asset.remove_bg) params.remove_bg = true;

        const result = await generateAndSave(params, outputPath, `VFX: ${asset.id}`);
        totalCost += result.balance_cost;
        console.log('');
      } catch (err: any) {
        console.error(`  ERROR: ${err.message}\n`);
      }
      await delay(500);
    }
  }

  if (generateUi) {
    console.log('\n=== Generating UI Assets ===\n');
    for (const asset of UI_ASSETS) {
      const outputPath = path.join(asset.outputDir, `${asset.id}.png`);
      try {
        const result = await generateAndSave(
          {
            prompt: asset.prompt,
            prompt_style: asset.prompt_style,
            width: asset.width,
            height: asset.height,
            num_images: 1,
          },
          outputPath,
          `UI: ${asset.id}`
        );
        totalCost += result.balance_cost;
        console.log('');
      } catch (err: any) {
        console.error(`  ERROR: ${err.message}\n`);
      }
      await delay(500);
    }
  }

  if (generateIcons) {
    console.log('\n=== Generating Upgrade Icons ===\n');
    for (const asset of ICON_ASSETS) {
      const outputPath = path.join(asset.outputDir, `${asset.id}.png`);
      try {
        const params: any = {
          prompt: asset.prompt,
          prompt_style: asset.prompt_style,
          width: asset.width,
          height: asset.height,
          num_images: 1,
        };
        if (asset.remove_bg) params.remove_bg = true;

        const result = await generateAndSave(params, outputPath, `Icon: ${asset.id}`);
        totalCost += result.balance_cost;
        console.log('');
      } catch (err: any) {
        console.error(`  ERROR: ${err.message}\n`);
      }
      await delay(500);
    }
  }

  console.log(`\n=== All done! Total cost: $${totalCost.toFixed(3)} ===`);
}

main().catch(console.error);
