import { generateAndSave, loadImageAsBase64, delay } from './rdClient';
import * as path from 'path';
import * as fs from 'fs';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/targets');
const CROWD_DIR = path.resolve(__dirname, '../../assets/game/npcs');

const TIER_A_TARGETS = [
  {
    id: '01-flamingo',
    prompt: 'person wearing neon pink jacket, white slacks, shaved head, bold colorful outfit, walking',
    baseNpc: 'crowd-cityblock-business-suit-01.png',
    strength: 0.6,
  },
  {
    id: '02-consul',
    prompt: 'person wearing bright red trench coat, yellow necktie, round glasses, formal style, walking',
    baseNpc: 'crowd-cityblock-commuter-01.png',
    strength: 0.6,
  },
  {
    id: '03-canary',
    prompt: 'person in all yellow tracksuit, white sneakers, ponytail hairstyle, sporty outfit, walking',
    baseNpc: 'crowd-cityblock-hoodie-01.png',
    strength: 0.6,
  },
  {
    id: '04-lumberjack',
    prompt: 'burly man in red and black flannel plaid shirt, work boots, thick bushy beard, walking',
    baseNpc: 'crowd-cityblock-hoodie-01.png',
    strength: 0.6,
  },
  {
    id: '05-tourist',
    prompt: 'person in bright hawaiian floral shirt, cargo shorts, camera around neck, walking casually',
    baseNpc: 'crowd-cityblock-casual-dress-01.png',
    strength: 0.55,
  },
  {
    id: '06-nun',
    prompt: 'nun in full black habit, white wimple headpiece, rosary beads hanging, walking solemnly',
    baseNpc: 'crowd-cityblock-commuter-02.png',
    strength: 0.55,
  },
  {
    id: '07-sailor',
    prompt: 'person in white naval military uniform, gold shoulder epaulettes, captains hat, walking upright',
    baseNpc: 'crowd-cityblock-business-suit-01.png',
    strength: 0.6,
  },
  {
    id: '08-cowboy',
    prompt: 'person in tan leather duster coat, wide brim cowboy hat, boots with spurs, walking',
    baseNpc: 'crowd-cityblock-commuter-01.png',
    strength: 0.6,
  },
  {
    id: '09-surgeon',
    prompt: 'person in green hospital scrubs, surgical face mask, latex gloves, walking quickly',
    baseNpc: 'crowd-cityblock-business-suit-02.png',
    strength: 0.6,
  },
  {
    id: '10-mime',
    prompt: 'mime performer in black and white horizontal striped shirt, french beret, white face paint, walking',
    baseNpc: 'crowd-cityblock-hoodie-02.png',
    strength: 0.55,
  },
];

async function main() {
  console.log('=== Generating Tier A Targets (img2img) ===\n');
  console.log(`Output directory: ${OUTPUT_DIR}\n`);

  const crowdFiles = fs.readdirSync(CROWD_DIR).filter(f => f.endsWith('.png'));
  if (crowdFiles.length === 0) {
    console.error('ERROR: No crowd NPC spritesheets found. Run generateCrowd.ts first.');
    process.exit(1);
  }

  let totalCost = 0;

  for (const target of TIER_A_TARGETS) {
    const basePath = path.join(CROWD_DIR, target.baseNpc);
    if (!fs.existsSync(basePath)) {
      const fallback = crowdFiles[0];
      console.log(`  Warning: ${target.baseNpc} not found, using ${fallback}`);
      target.baseNpc = fallback;
    }

    const inputImage = loadImageAsBase64(path.join(CROWD_DIR, target.baseNpc));
    const outputPath = path.join(OUTPUT_DIR, `target-${target.id}.png`);

    try {
      const result = await generateAndSave(
        {
          prompt: target.prompt,
          prompt_style: 'animation__small_sprites',
          width: 32,
          height: 32,
          num_images: 1,
          input_image: inputImage,
          strength: target.strength,
          remove_bg: true,
          return_spritesheet: true,
        },
        outputPath,
        `Target: ${target.id}`
      );
      totalCost += result.balance_cost;
      console.log('');
    } catch (err: any) {
      console.error(`  ERROR: ${err.message}\n`);
    }

    await delay(500);
  }

  console.log(`\n=== Done! Total cost: $${totalCost.toFixed(3)} ===`);
}

main().catch(console.error);
