import { generateAndSave, delay } from './rdClient';
import * as path from 'path';
import * as fs from 'fs';

const OUTPUT_DIR = path.resolve(__dirname, '../../assets/game/ui/icons');

const ITEM_ICONS = [
  {
    filename: 'item-hollow-points.png',
    prompt: 'hollow point bullet, expanding tip, copper and lead, deadly ammunition, dark background',
  },
  {
    filename: 'item-blood-money.png',
    prompt: 'stack of cash bills with red blood stain, dirty money, crime, dark background',
  },
  {
    filename: 'item-the-vulture.png',
    prompt: 'black vulture bird perched, menacing eyes, carrion bird, dark background',
  },
  {
    filename: 'item-double-tap.png',
    prompt: 'two bullet holes close together, double shot, smoking holes, dark background',
  },
  {
    filename: 'item-adrenaline-rush.png',
    prompt: 'red syringe with adrenaline, glowing red liquid, medical injector, dark background',
  },
  {
    filename: 'item-perfectionist.png',
    prompt: 'golden bullseye target with perfect center hit, precision, gold medal, dark background',
  },
  {
    filename: 'item-extended-mag.png',
    prompt: 'extended ammunition magazine clip, extra long, metal gun magazine, dark background',
  },
  {
    filename: 'item-extra-contracts.png',
    prompt: 'manila folder with red classified stamp, secret dossier, paper documents, dark background',
  },
  {
    filename: 'item-bulk-order.png',
    prompt: 'stack of manila folders and papers, multiple files, pile of contracts, dark background',
  },
  {
    filename: 'item-second-wind.png',
    prompt: 'green phoenix feather glowing, revival, second chance, magical green aura, dark background',
  },
  {
    filename: 'item-steady-hands.png',
    prompt: 'steady hand holding still, surgical glove, precision grip, no tremor, dark background',
  },
  {
    filename: 'item-iron-lungs.png',
    prompt: 'pair of steel metallic lungs, iron organ, breathing apparatus, blue glow, dark background',
  },
  {
    filename: 'item-eagle-eye.png',
    prompt: 'eagle eye close-up, sharp golden iris, bird of prey eye, intense gaze, dark background',
  },
  {
    filename: 'item-quick-draw.png',
    prompt: 'revolver being drawn fast from holster, speed lines, western quickdraw, dark background',
  },
  {
    filename: 'item-offshore-account.png',
    prompt: 'golden briefcase full of gold bars, offshore wealth, luxury case, dark background',
  },
  {
    filename: 'item-speed-demon.png',
    prompt: 'stopwatch on fire, burning clock, speed flames, time pressure, dark background',
  },
  {
    filename: 'item-headhunter.png',
    prompt: 'sniper scope crosshair on target silhouette, red dot sight, headshot marker, dark background',
  },
  {
    filename: 'item-streak-bonus.png',
    prompt: 'chain of golden links, combo chain, streak fire trail, momentum symbol, dark background',
  },
  {
    filename: 'item-ammo-crate.png',
    prompt: 'wooden military ammo crate box, green ammunition box, brass bullets inside, dark background',
  },
  {
    filename: 'item-intel-package.png',
    prompt: 'brown envelope with top secret red stamp, intelligence document, spy intel, dark background',
  },
  {
    filename: 'item-time-freeze.png',
    prompt: 'frozen blue hourglass with ice crystals, time stop, frozen in time, blue glow, dark background',
  },
  {
    filename: 'item-score-boost.png',
    prompt: 'golden star with upward arrow, score multiplier, bonus star, glowing gold, dark background',
  },
  {
    filename: 'item-reroll.png',
    prompt: 'pair of dice being thrown, rolling dice, casino dice, chance and luck, dark background',
  },
];

async function generateAllIcons() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`Generating ${ITEM_ICONS.length} item icons...`);
  console.log(`Output directory: ${OUTPUT_DIR}\n`);

  for (let i = 0; i < ITEM_ICONS.length; i++) {
    const icon = ITEM_ICONS[i];
    const outputPath = path.join(OUTPUT_DIR, icon.filename);

    if (fs.existsSync(outputPath)) {
      console.log(`[${i + 1}/${ITEM_ICONS.length}] SKIP (exists): ${icon.filename}`);
      continue;
    }

    try {
      console.log(`[${i + 1}/${ITEM_ICONS.length}] Generating: ${icon.filename}`);
      await generateAndSave(
        {
          prompt: icon.prompt,
          prompt_style: 'rd_plus__skill_icon',
          width: 32,
          height: 32,
          num_images: 1,
          remove_bg: true,
        },
        outputPath,
        icon.filename
      );
      console.log(`  Done: ${icon.filename}\n`);

      if (i < ITEM_ICONS.length - 1) {
        await delay(500);
      }
    } catch (err: any) {
      console.error(`  ERROR generating ${icon.filename}: ${err.message}`);
    }
  }

  console.log('\nAll done!');
}

generateAllIcons().catch(console.error);
