import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');
const serverDir = path.resolve(__dirname, '../');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf8');
  const envVars = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      envVars[key] = val;
    }
  }
  return envVars;
}

// Load server/.env first, then root .env if any
const serverEnv = loadEnvFile(path.join(serverDir, '.env'));
const rootEnv = loadEnvFile(path.join(rootDir, '.env'));
const combined = { ...rootEnv, ...serverEnv, ...process.env };

export const config = {
  port: parseInt(combined.PORT || '5000', 10),
  jwtSecret: combined.JWT_SECRET || 'focusai-secret-jwt-key-2026',
  aiProvider: combined.AI_PROVIDER || 'gemini', // 'gemini' | 'openai' | 'groq' | 'deepseek' | 'ollama'
  aiModel: combined.AI_MODEL || 'gemini-1.5-flash',
  aiApiKey: combined.AI_API_KEY || '',
  aiBaseUrl: combined.AI_BASE_URL || '',
  isProduction: combined.NODE_ENV === 'production',
  dataPath: path.join(serverDir, 'data')
};
