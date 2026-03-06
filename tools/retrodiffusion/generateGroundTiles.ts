import { generateAndSave, delay, checkBalance } from './rdClient';
import * as path from 'path';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/environment/city-block');

interface TileDef {
  id: string;
  prompt: string;
  seed?: number;
}

const TILES: TileDef[] = [
  {
    id: 'ground-sidewalk-cracked',
    prompt: 'cracked concrete sidewalk texture, worn grey pavement, small weeds in cracks, urban city ground, top down view',
    seed: 101,
  },
  {
    id: 'ground-sidewalk-clean',
    prompt: 'clean smooth concrete sidewalk texture, light grey pavement, subtle grid lines, city walkway, top down view',
    seed: 102,
  },
  {
    id: 'ground-sidewalk-brick',
    prompt: 'red brick herringbone pattern sidewalk texture, old town walkway, slight dirt, top down view',
    seed: 103,
  },
  {
    id: 'ground-road-asphalt',
    prompt: 'dark asphalt road texture, black tarmac, faded lane markings, patches and cracks, city street, top down view',
    seed: 201,
  },
  {
    id: 'ground-road-wet',
    prompt: 'wet dark road texture, rain-soaked asphalt, puddle reflections, glistening street surface, top down view',
    seed: 202,
  },
  {
    id: 'ground-road-cobblestone',
    prompt: 'old cobblestone road texture, grey stone blocks, worn rounded stones, gaps with dirt, European style, top down view',
    seed: 203,
  },
  {
    id: 'ground-plaza-stone',
    prompt: 'stone tile plaza ground texture, large square grey flagstones, clean public square, top down view',
    seed: 301,
  },
  {
    id: 'ground-dirt-path',
    prompt: 'packed dirt path texture, brown earth, small stones and pebbles, footpath through urban area, top down view',
    seed: 401,
  },
];

async function main() {
  console.log('=== Ground Tile Generation ===');
  console.log(`Generating ${TILES.length} tiles at 384x384 using rd_fast__texture`);
  console.log(`Output: ${OUTPUT_DIR}\n`);

  const balance = await checkBalance();
  console.log(`Current balance: $${balance.balance.toFixed(2)}\n`);

  for (const tile of TILES) {
    const outPath = path.join(OUTPUT_DIR, `${tile.id}.png`);
    try {
      await generateAndSave(
        {
          prompt: tile.prompt,
          prompt_style: 'rd_fast__texture',
          width: 384,
          height: 384,
          tile_x: true,
          tile_y: true,
          seed: tile.seed,
        },
        outPath,
        tile.id
      );
      console.log(`  ✓ ${tile.id} done\n`);
    } catch (err: any) {
      console.error(`  ✗ ${tile.id} failed: ${err.message}\n`);
    }
    await delay(500);
  }

  const finalBalance = await checkBalance();
  console.log(`\nFinal balance: $${finalBalance.balance.toFixed(2)}`);
  console.log('Done!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
