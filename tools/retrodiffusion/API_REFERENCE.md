# RetroDiffusion API Reference

Extracted from official documentation. This is the authoritative reference for the asset generation scripts.

## Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `https://api.retrodiffusion.ai/v1/inferences` | POST | Generate images |
| `https://api.retrodiffusion.ai/v1/inferences/credits` | GET | Check balance |
| `https://api.retrodiffusion.ai/v1/edit` | POST | Edit existing images |
| `https://api.retrodiffusion.ai/v1/styles` | POST | Create user styles |
| `https://api.retrodiffusion.ai/v1/styles/{id}` | PATCH | Update user styles |
| `https://api.retrodiffusion.ai/v1/styles/{id}` | DELETE | Delete user styles |

## Authentication

Header: `X-RD-Token: YOUR_API_KEY`

## Inference Request Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `prompt` | string | yes | Text description of desired image |
| `prompt_style` | string | yes | Style ID (see styles below) |
| `width` | int | yes | Image width in pixels |
| `height` | int | yes | Image height in pixels |
| `num_images` | int | yes | Number of images (animations only support 1) |
| `seed` | int | no | Seed for reproducibility |
| `input_image` | string | no | Base64 RGB image for img2img (no transparency, no data URI prefix) |
| `strength` | float | no | img2img strength 0–1 (how much input is modified) |
| `remove_bg` | bool | no | Remove background for transparent output |
| `return_spritesheet` | bool | no | Return PNG spritesheet instead of GIF (animations) |
| `tile_x` | bool | no | Enable seamless horizontal tiling |
| `tile_y` | bool | no | Enable seamless vertical tiling |
| `check_cost` | bool | no | Estimate cost without generating |
| `reference_images` | string[] | no | Up to 9 base64 reference images (RD_PRO only) |
| `input_palette` | string | no | Base64 palette image to guide colors |
| `extra_prompt` | string | no | Outside texture text (tileset_advanced only) |
| `extra_input_image` | string | no | Outside texture image (tileset_advanced only) |
| `bypass_prompt_expansion` | bool | no | Disable automatic prompt expansion |
| `return_non_bg_removed` | bool | no | Also return original before bg removal |
| `return_pre_palette` | bool | no | Also return original before palette application |
| `upscale_output_factor` | int/null | no | 1 for native resolution, null for regular |
| `include_downloadable_data` | bool | no | Include structured asset data in response |

## Response Format

```json
{
  "created_at": 1733425519,
  "balance_cost": 0.25,
  "base64_images": ["..."],
  "model": "rd_pro",
  "remaining_balance": 100.75
}
```

## CRITICAL BUG NOTE

The `img2img` helper must **NOT** include `"model": model` in the payload. The API infers the model from `prompt_style`. Including `model` causes errors.

## Styles Reference

### Animation Styles (for our NPC spritesheets)

| Style | Resolution | Description |
|---|---|---|
| `animation__small_sprites` | 32x32 only | 4-direction walking, arm movement, looking, surprised, laying down |
| `animation__four_angle_walking` | 48x48 only | 4-direction, 4-frame walking animations |
| `animation__walking_and_idle` | 48x48 only | 4-direction walking and idle animations |
| `animation__any_animation` | 64x64 only | General purpose custom animation sheets |
| `animation__8_dir_rotation` | 80x80 only | 8-direction rotations |
| `animation__vfx` | 24x24–96x96 (square) | Effects: fire, explosions, lightning |

Animation notes:
- Only support `num_images: 1`
- Output transparent GIF (base64) by default
- Add `return_spritesheet: true` for PNG spritesheet output
- `input_image` supported for reference (base64 RGB, no transparency)

### RD_PRO Styles

| Style | Description |
|---|---|
| `rd_pro__default` | Clean modern pixel art, supports up to 9 reference images |
| `rd_pro__painterly` | Brush-like, minimal outlines |
| `rd_pro__fantasy` | Bright colors, soft transitions, dithering |
| `rd_pro__ui_panel` | UI elements: buttons, sliders, panels |
| `rd_pro__horror` | Dark, gritty style |
| `rd_pro__scifi` | High contrast, glowing details |
| `rd_pro__simple` | Minimal shading, strong outlines |
| `rd_pro__isometric` | 45-degree angle pixel art |
| `rd_pro__topdown` | 2/3 downwards angle |
| `rd_pro__platformer` | Side-scroller perspective |
| `rd_pro__dungeon_map` | Connected rooms with objects/enemies |
| `rd_pro__edit` | Upload image, describe changes (up to 9 refs) |
| `rd_pro__pixelate` | Convert images to pixel art |
| `rd_pro__spritesheet` | Collections of assets, same style |
| `rd_pro__typography` | Logos, buttons with text focus |
| `rd_pro__hexagonal_tiles` | Hexagonal tiles for game maps |
| `rd_pro__fps_weapon` | First-person perspective weapons |
| `rd_pro__inventory_items` | Grid-aligned inventory items (Diablo-style) |

Size range: 96x96–256x256 (unless noted)

### RD_PLUS Styles

| Style | Description | Size |
|---|---|---|
| `rd_plus__default` | Clean pixel art, bold colors/outlines | default |
| `rd_plus__retro` | PC98-inspired classic | default |
| `rd_plus__watercolor` | Watercolor painting aesthetic | default |
| `rd_plus__textured` | Semi-realistic, lots of shading | default |
| `rd_plus__cartoon` | Simple shapes, bold outlines | default |
| `rd_plus__ui_element` | UI boxes and buttons | default |
| `rd_plus__item_sheet` | Objects on simple background | default |
| `rd_plus__character_turnaround` | Character from different angles | default |
| `rd_plus__environment` | One-point perspective scenes | default |
| `rd_plus__topdown_map` | 3/4 top-down game maps | default |
| `rd_plus__topdown_asset` | 3/4 top-down game assets | default |
| `rd_plus__isometric` | 45-degree isometric | default |
| `rd_plus__isometric_asset` | Isometric objects on neutral bg | default |
| `rd_plus__classic` | Medium-res, outlined | 32x32–192x192 |
| `rd_plus__low_res` | High quality low-res | 16x16–128x128 |
| `rd_plus__mc_item` | Minecraft-style items | 16x16–128x128 |
| `rd_plus__mc_texture` | Minecraft-style textures | 16x16–128x128 |
| `rd_plus__topdown_item` | Top-down items | 16x16–128x128 |
| `rd_plus__skill_icon` | Skill/ability icons | 16x16–128x128 |

### RD_FAST Styles

| Style | Description | Size |
|---|---|---|
| `rd_fast__default` | Clean pixel art, anime influences | 64x64–384x384 |
| `rd_fast__retro` | Classic arcade aesthetic | default |
| `rd_fast__simple` | Simple shading, minimalist | default |
| `rd_fast__detailed` | Lots of shading and details | default |
| `rd_fast__anime` | Anime illustration influences | default |
| `rd_fast__game_asset` | Assets on simple background | default |
| `rd_fast__portrait` | Character portraits, high detail | default |
| `rd_fast__texture` | Flat game textures | default |
| `rd_fast__ui` | UI boxes and buttons | default |
| `rd_fast__item_sheet` | Objects on simple background | default |
| `rd_fast__character_turnaround` | Character from different angles | default |
| `rd_fast__1_bit` | Two-color black and white | default |
| `rd_fast__low_res` | Low-res pixel art | 16x16–128x128 |
| `rd_fast__mc_item` | Minecraft items, auto transparency | 16x16–128x128 |
| `rd_fast__mc_texture` | Minecraft textures | 16x16–128x128 |
| `rd_fast__no_style` | No style influence | default |

### Tileset Styles

| Style | Description | Size |
|---|---|---|
| `rd_tile__tileset` | Full wang-style tilesets | 16x16–32x32 |
| `rd_tile__tileset_advanced` | Two-texture tilesets (inside/outside) | 16x16–32x32 |
| `rd_tile__single_tile` | Detailed single tile textures | 16x16–64x64 |
| `rd_tile__tile_variation` | Variations of input tile | 16x16–128x128 |
| `rd_tile__tile_object` | Small assets for tiles | 16x16–96x96 |
| `rd_tile__scene_object` | Large assets for maps | 64x64–384x384 |

## Pricing

| Style Category | Cost Formula |
|---|---|
| `rd_fast` | `max(0.015, ((w*h) + 100000) / 6000000) * num_images` |
| `rd_plus` | `max(0.025, ((w*h) + 50000) / 2000000) * num_images` |
| `rd_plus` low-res | `max(0.02, ((w*h) + 13700) / 600000) * num_images` |
| `rd_pro` | `0.22 * num_images` |
| `rd_pro__pixelate` | `0.25 * num_images` |
| `animation__small_sprites` | `$0.07` flat |
| `animation__four_angle_walking` | `$0.07` flat |
| `animation__walking_and_idle` | `$0.07` flat |
| `animation__vfx` | `$0.07` flat |
| `animation__any_animation` | `$0.25` flat |
| `animation__8_dir_rotation` | `$0.25` flat |
| `rd_tile__tileset` | `$0.10` flat |
| `rd_tile__tileset_advanced` | `$0.10` flat |
| `/v1/edit` | `$0.06` flat |

## Edit Endpoint

```
POST https://api.retrodiffusion.ai/v1/edit
```

```json
{
  "prompt": "add a hat",
  "inputImageBase64": "iVBORw0KGgoAAAANSUhEUgAAAUA..."
}
```

Response:
```json
{
  "outputImageBase64": "iVBORw0KGgoAAAANSUhEUgAAAUA...",
  "remaining_credits": 999
}
```

Supported sizes: 16x16–256x256. Cost: $0.06 per edit.
Progressive editing supported (chain outputs as inputs).
