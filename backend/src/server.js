import { loadEnv } from './config/env.js';
import { logger } from './config/logger.js';
import { createApp } from './app.js';
import { startScheduler } from './jobs/scheduler.js';

let env;
try {
  env = loadEnv();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

const app = createApp(env);

app.listen(env.PORT, () => {
  startScheduler({ env });
  logger.info('AAU Clearance API started', {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    devLoginEnabled: env.devLoginEnabled,
    schedulerEnabled: env.schedulerEnabled,
  });
});
