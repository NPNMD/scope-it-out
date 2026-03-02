import { generateAndSave, delay } from './rdClient';
import * as path from 'path';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/npcs');

const CITY_BLOCK_ARCHETYPES = [
  {
    id: 'business-suit-01',
    prompt: 'male office worker in dark grey business suit, briefcase in hand, short dark hair, neutral expression, walking',
  },
  {
    id: 'business-suit-02',
    prompt: 'female office worker in dark navy blazer and skirt, shoulder bag, tied back hair, neutral expression, walking',
  },
  {
    id: 'hoodie-01',
    prompt: 'young male in plain dark grey hoodie with hood down, blue jeans, sneakers, hands in pockets, walking',
  },
  {
    id: 'hoodie-02',
    prompt: 'young male in plain dark grey hoodie with hood up, dark pants, sneakers, walking casually',
  },
  {
    id: 'casual-dress-01',
    prompt: 'woman in simple knee length casual dress, small handbag, flat shoes, medium length hair, walking',
  },
  {
    id: 'casual-dress-02',
    prompt: 'woman in plain blouse and long skirt, no bag, short hair, walking casually',
  },
  {
    id: 'commuter-01',
    prompt: 'man in long grey overcoat, scarf, messenger bag, walking briskly, short hair',
  },
  {
    id: 'commuter-02',
    prompt: 'woman in beige trench coat, no accessories, medium hair, walking with purpose',
  },
  {
    id: 'student-01',
    prompt: 'young person with backpack, baseball cap, t-shirt and jeans, walking casually',
  },
  {
    id: 'student-02',
    prompt: 'young person with backpack, no hat, plain sweater and dark pants, walking',
  },
];

async function main() {
  console.log('=== Generating City Block Crowd NPCs ===\n');
  console.log(`Output directory: ${OUTPUT_DIR}\n`);

  let totalCost = 0;

  for (const archetype of CITY_BLOCK_ARCHETYPES) {
    const outputPath = path.join(OUTPUT_DIR, `crowd-cityblock-${archetype.id}.png`);

    try {
      const result = await generateAndSave(
        {
          prompt: archetype.prompt,
          prompt_style: 'animation__small_sprites',
          width: 32,
          height: 32,
          num_images: 1,
          remove_bg: true,
          return_spritesheet: true,
        },
        outputPath,
        `Crowd: ${archetype.id}`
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
