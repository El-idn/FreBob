/**
 * Flip EXPO_PUBLIC_API_URL in gitignored mobile/.env
 * Usage: node scripts/set-api-url.mjs local|render
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env');
const mode = (process.argv[2] || '').toLowerCase();

const URLS = {
  local: 'http://localhost:4000/v1',
  render: 'https://frebob-backend.onrender.com/v1',
};

if (!URLS[mode]) {
  console.error('Usage: node scripts/set-api-url.mjs local|render');
  process.exit(1);
}

const url = URLS[mode];
const line = `EXPO_PUBLIC_API_URL=${url}`;

let text = '';
if (fs.existsSync(envPath)) {
  text = fs.readFileSync(envPath, 'utf8');
  if (/^EXPO_PUBLIC_API_URL=.*$/m.test(text)) {
    text = text.replace(/^EXPO_PUBLIC_API_URL=.*$/m, line);
  } else {
    text = `${line}\n${text}`;
  }
} else {
  const example = path.join(root, '.env.example');
  text = fs.existsSync(example) ? fs.readFileSync(example, 'utf8') : '';
  if (/^EXPO_PUBLIC_API_URL=.*$/m.test(text)) {
    text = text.replace(/^EXPO_PUBLIC_API_URL=.*$/m, line);
  } else {
    text = `${line}\n${text}`;
  }
  console.log('Created .env from .env.example (fill Supabase keys if needed).');
}

fs.writeFileSync(envPath, text, 'utf8');
console.log(`EXPO_PUBLIC_API_URL → ${url}`);
console.log('Restart Expo with: npx expo start --clear');
