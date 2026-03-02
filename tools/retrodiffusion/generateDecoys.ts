import { generateAndSave, loadImageAsBase64, delay } from './rdClient';
import * as path from 'path';
import * as fs from 'fs';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/decoys');
const CROWD_DIR = path.resolve(__dirname, '../../assets/game/npcs');

const DECOY_DEFINITIONS = [
  {
    targetId: '01-flamingo',
    decoys: [
      { id: 'flamingo-decoy-01', prompt: 'person wearing pink shirt, dark pants, different hairstyle, walking', strength: 0.45 },
      { id: 'flamingo-decoy-02', prompt: 'person wearing pink vest over grey shirt, short hair, walking casually', strength: 0.45 },
    ],
  },
  {
    targetId: '02-consul',
    decoys: [
      { id: 'consul-decoy-01', prompt: 'person in red jacket, no tie, no glasses, casual style, walking', strength: 0.45 },
      { id: 'consul-decoy-02', prompt: 'person in dark red coat, completely different face and hair, walking', strength: 0.45 },
    ],
  },
  {
    targetId: '03-canary',
    decoys: [
      { id: 'canary-decoy-01', prompt: 'person in yellow hoodie, dark pants, no ponytail, walking casually', strength: 0.45 },
      { id: 'canary-decoy-02', prompt: 'person in yellow shirt, jeans, short hair, walking', strength: 0.45 },
    ],
  },
  {
    targetId: '04-lumberjack',
    decoys: [
      { id: 'lumberjack-decoy-01', prompt: 'person in plain red shirt, no flannel pattern, clean shaven, walking', strength: 0.45 },
      { id: 'lumberjack-decoy-02', prompt: 'person in red checkered shirt, thin build, no beard, walking', strength: 0.5 },
    ],
  },
  {
    targetId: '05-tourist',
    decoys: [
      { id: 'tourist-decoy-01', prompt: 'person with camera around neck, plain t-shirt, no hawaiian pattern, walking', strength: 0.45 },
      { id: 'tourist-decoy-02', prompt: 'person in colorful shirt, no camera, shorts, walking casually', strength: 0.45 },
    ],
  },
  {
    targetId: '06-nun',
    decoys: [
      { id: 'nun-decoy-01', prompt: 'person in all black long coat, no wimple or headpiece, dark outfit, walking', strength: 0.45 },
      { id: 'nun-decoy-02', prompt: 'person in black dress, white collar only, different headwear, walking', strength: 0.5 },
    ],
  },
  {
    targetId: '07-sailor',
    decoys: [
      { id: 'sailor-decoy-01', prompt: 'person in white uniform shirt, no hat, no epaulettes, walking', strength: 0.45 },
      { id: 'sailor-decoy-02', prompt: 'person in white outfit, different style hat, casual stance, walking', strength: 0.45 },
    ],
  },
  {
    targetId: '08-cowboy',
    decoys: [
      { id: 'cowboy-decoy-01', prompt: 'person wearing wide brim hat, plain jacket, no duster coat, walking', strength: 0.45 },
      { id: 'cowboy-decoy-02', prompt: 'person in brown jacket, no hat, boots, walking casually', strength: 0.45 },
    ],
  },
  {
    targetId: '09-surgeon',
    decoys: [
      { id: 'surgeon-decoy-01', prompt: 'person wearing face mask, casual clothes, not scrubs, walking', strength: 0.45 },
      { id: 'surgeon-decoy-02', prompt: 'person in green shirt, no mask, no gloves, walking casually', strength: 0.45 },
    ],
  },
  {
    targetId: '10-mime',
    decoys: [
      { id: 'mime-decoy-01', prompt: 'person in black and white striped shirt, no beret, normal face, walking', strength: 0.45 },
      { id: 'mime-decoy-02', prompt: 'person wearing beret, plain dark shirt, no stripes, walking', strength: 0.45 },
    ],
  },
];

async function main() {
  console.log('=== Generating Decoy NPCs ===\n');
  console.log(`Output directory: ${OUTPUT_DIR}\n`);

  const crowdFiles = fs.readdirSync(CROWD_DIR).filter(f => f.endsWith('.png'));
  if (crowdFiles.length === 0) {
    console.error('ERROR: No crowd NPC spritesheets found. Run generateCrowd.ts first.');
    process.exit(1);
  }

  const baseNpc = crowdFiles[0];
  const inputImage = loadImageAsBase64(path.join(CROWD_DIR, baseNpc));
  console.log(`Using base NPC: ${baseNpc}\n`);

  let totalCost = 0;

  for (const group of DECOY_DEFINITIONS) {
    console.log(`--- Decoys for target ${group.targetId} ---`);

    for (const decoy of group.decoys) {
      const outputPath = path.join(OUTPUT_DIR, `decoy-${decoy.id}.png`);

      try {
        const result = await generateAndSave(
          {
            prompt: decoy.prompt,
            prompt_style: 'animation__small_sprites',
            width: 32,
            height: 32,
            num_images: 1,
            input_image: inputImage,
            strength: decoy.strength,
            remove_bg: true,
            return_spritesheet: true,
          },
          outputPath,
          `Decoy: ${decoy.id}`
        );
        totalCost += result.balance_cost;
        console.log('');
      } catch (err: any) {
        console.error(`  ERROR: ${err.message}\n`);
      }

      await delay(500);
    }
  }

  console.log(`\n=== Done! Total cost: $${totalCost.toFixed(3)} ===`);
}

main().catch(console.error);
