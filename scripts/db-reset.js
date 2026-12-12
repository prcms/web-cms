import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { execSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function main() {
  const skipConfirm = process.argv.includes('--yes');
  const { loadEnv } = await import('../backend/src/config/env.js');
  const { runSqlFile } = await import('../backend/src/db/runSqlFile.js');
  const env = loadEnv();

  if (env.NODE_ENV === 'production') {
    console.error('[db:reset] Refused in production.');
    process.exit(1);
  }

  if (!skipConfirm) {
    const rl = readline.createInterface({ input, output });
    const answer = await rl.question(
      `This will DROP and recreate database "${env.DB_NAME}" on ${env.DB_HOST}:${env.DB_PORT}. Type YES to continue: `
    );
    rl.close();
    if (answer.trim() !== 'YES') {
      console.log('[db:reset] Cancelled.');
      process.exit(0);
    }
  }

  const schemaPath = path.join(rootDir, 'docs', '03_DATABASE_SCHEMA.sql');
  console.log(`[db:reset] Recreating "${env.DB_NAME}" from docs/03_DATABASE_SCHEMA.sql...`);
  await runSqlFile({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    dbName: env.DB_NAME,
    sqlFilePath: schemaPath,
  });

  console.log('[db:reset] Running seed...');
  execSync('npm --workspace=backend run seed', { cwd: rootDir, stdio: 'inherit' });
  console.log('[db:reset] Done.');
}

main().catch((err) => {
  console.error('[db:reset] Failed:', err.message);
  process.exit(1);
});
