import * as fs from 'fs';
import * as path from 'path';

const API_BASE = 'https://api.retrodiffusion.ai/v1';

function getApiKey(): string {
  const key = process.env.RETRODIFFUSION_API_KEY;
  if (!key) {
    throw new Error('RETRODIFFUSION_API_KEY environment variable is not set');
  }
  return key;
}

export interface InferenceParams {
  prompt: string;
  prompt_style: string;
  width: number;
  height: number;
  num_images?: number;
  seed?: number;
  input_image?: string;
  strength?: number;
  remove_bg?: boolean;
  return_spritesheet?: boolean;
  tile_x?: boolean;
  tile_y?: boolean;
  check_cost?: boolean;
  reference_images?: string[];
  input_palette?: string;
  extra_prompt?: string;
  extra_input_image?: string;
  bypass_prompt_expansion?: boolean;
  return_non_bg_removed?: boolean;
  return_pre_palette?: boolean;
  upscale_output_factor?: number | null;
  include_downloadable_data?: boolean;
}

export interface InferenceResponse {
  created_at: number;
  balance_cost: number;
  base64_images: string[];
  model: string;
  remaining_balance: number;
  output_images?: string[];
  output_urls?: string[];
  downloadable_data?: any;
}

export interface EditParams {
  prompt: string;
  inputImageBase64: string;
}

export interface EditResponse {
  outputImageBase64: string;
  remaining_credits: number;
}

export interface BalanceResponse {
  balance: number;
}

export async function checkBalance(): Promise<BalanceResponse> {
  const res = await fetch(`${API_BASE}/inferences/credits`, {
    method: 'GET',
    headers: { 'X-RD-Token': getApiKey() },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Balance check failed (${res.status}): ${text}`);
  }

  return res.json() as Promise<BalanceResponse>;
}

export async function checkCost(params: InferenceParams): Promise<InferenceResponse> {
  return inference({ ...params, check_cost: true });
}

export async function inference(params: InferenceParams): Promise<InferenceResponse> {
  const payload: Record<string, any> = {
    prompt: params.prompt,
    prompt_style: params.prompt_style,
    width: params.width,
    height: params.height,
    num_images: params.num_images ?? 1,
  };

  if (params.seed !== undefined) payload.seed = params.seed;
  if (params.input_image !== undefined) payload.input_image = params.input_image;
  if (params.strength !== undefined) payload.strength = params.strength;
  if (params.remove_bg !== undefined) payload.remove_bg = params.remove_bg;
  if (params.return_spritesheet !== undefined) payload.return_spritesheet = params.return_spritesheet;
  if (params.tile_x !== undefined) payload.tile_x = params.tile_x;
  if (params.tile_y !== undefined) payload.tile_y = params.tile_y;
  if (params.check_cost !== undefined) payload.check_cost = params.check_cost;
  if (params.reference_images !== undefined) payload.reference_images = params.reference_images;
  if (params.input_palette !== undefined) payload.input_palette = params.input_palette;
  if (params.extra_prompt !== undefined) payload.extra_prompt = params.extra_prompt;
  if (params.extra_input_image !== undefined) payload.extra_input_image = params.extra_input_image;
  if (params.bypass_prompt_expansion !== undefined) payload.bypass_prompt_expansion = params.bypass_prompt_expansion;
  if (params.return_non_bg_removed !== undefined) payload.return_non_bg_removed = params.return_non_bg_removed;
  if (params.return_pre_palette !== undefined) payload.return_pre_palette = params.return_pre_palette;
  if (params.upscale_output_factor !== undefined) payload.upscale_output_factor = params.upscale_output_factor;
  if (params.include_downloadable_data !== undefined) payload.include_downloadable_data = params.include_downloadable_data;

  const res = await fetch(`${API_BASE}/inferences`, {
    method: 'POST',
    headers: {
      'X-RD-Token': getApiKey(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Inference failed (${res.status}): ${text}`);
  }

  return res.json() as Promise<InferenceResponse>;
}

export async function editImage(params: EditParams): Promise<EditResponse> {
  const res = await fetch(`${API_BASE}/edit`, {
    method: 'POST',
    headers: {
      'X-RD-Token': getApiKey(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Edit failed (${res.status}): ${text}`);
  }

  return res.json() as Promise<EditResponse>;
}

export function saveBase64Image(base64Data: string, outputPath: string): void {
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const buffer = Buffer.from(base64Data, 'base64');
  fs.writeFileSync(outputPath, buffer);
  console.log(`  Saved: ${outputPath} (${(buffer.length / 1024).toFixed(1)}KB)`);
}

export function loadImageAsBase64(imagePath: string): string {
  const buffer = fs.readFileSync(imagePath);
  return buffer.toString('base64');
}

export async function generateAndSave(
  params: InferenceParams,
  outputPath: string,
  label?: string
): Promise<InferenceResponse> {
  const tag = label || params.prompt.slice(0, 40);
  console.log(`Generating: ${tag}...`);

  const costCheck = await checkCost(params);
  console.log(`  Estimated cost: $${costCheck.balance_cost.toFixed(3)} (balance: $${costCheck.remaining_balance.toFixed(2)})`);

  if (costCheck.remaining_balance < costCheck.balance_cost) {
    throw new Error(`Insufficient balance: need $${costCheck.balance_cost.toFixed(3)}, have $${costCheck.remaining_balance.toFixed(2)}`);
  }

  const result = await inference(params);
  console.log(`  Actual cost: $${result.balance_cost.toFixed(3)} (remaining: $${result.remaining_balance.toFixed(2)})`);

  if (result.base64_images.length > 0) {
    if (result.base64_images.length === 1) {
      saveBase64Image(result.base64_images[0], outputPath);
    } else {
      const ext = path.extname(outputPath);
      const base = outputPath.slice(0, -ext.length);
      result.base64_images.forEach((img, i) => {
        saveBase64Image(img, `${base}_${i}${ext}`);
      });
    }
  }

  return result;
}

export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
