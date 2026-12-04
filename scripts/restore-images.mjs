// Writes the optimized webp images (stored as base64 in scripts/image-data.json) into public/images.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'scripts', 'image-data.json'), 'utf8'));
mkdirSync(join(root, 'public', 'images'), { recursive: true });
for (const [name, b64] of Object.entries(data)) {
  writeFileSync(join(root, 'public', 'images', name), Buffer.from(b64, 'base64'));
}
console.log(`restored ${Object.keys(data).length} optimized images`);
