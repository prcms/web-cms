import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function ensureEnvFile(relTarget, relExample) {
  const target = path.join(rootDir, relTarget);
  const example = path.join(rootDir, relExample);
  if (!fs.existsSync(target) && fs.existsSync(example)) {
    fs.copyFileSync(example, target);
    console.log(`[setup] Created ${relTarget} from ${relExample}`);
  }
}

async function main() {
  ensureEnvFile('backend/.env', 'backend/.env.example');
  ensureEnvFile('frontend/.env', 'frontend/.env.example');

  if (!fs.existsSync(path.join(rootDir, 'node_modules'))) {
    console.log('[setup] Installing workspace dependencies...');
    execSync('npm install', { cwd: rootDir, stdio: 'inherit' });
  }

  const { loadEnv } = await import('../backend/src/config/env.js');
  const { runSchemaIfEmpty } = await import('../backend/src/db/runSqlFile.js');

  const env = loadEnv();
  const schemaPath = path.join(rootDir, 'docs', '03_DATABASE_SCHEMA.sql');

  const result = await runSchemaIfEmpty({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    dbName: env.DB_NAME,
    sqlFilePath: schemaPath,
  });

  if (result.alreadyInitialized) {
    console.error(
      `[setup] Refused: database "${env.DB_NAME}" already contains ${result.tableCount} tables.\n` +
        '        To drop and recreate a local development database, run: npm run db:reset'
    );
    process.exit(1);
  }

  console.log(`[setup] Executed ${path.relative(rootDir, schemaPath)} into "${env.DB_NAME}".`);
  console.log('[setup] Next step: run "npm run seed" then "npm run dev".');
}

main().catch((err) => {
  console.error('[setup] Failed:', err.message);
  process.exit(1);
});
