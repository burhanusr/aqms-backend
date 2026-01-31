import { env } from './env.config';

export const logConfig = {
  level: env.LOG_LEVEL,
  dir: env.LOG_DIR,
};
