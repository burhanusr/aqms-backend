import { Router } from 'express';
import { CheckHealthController } from './check-health.controller';

export function createCheckHealthRouter(checkHealthController: CheckHealthController): Router {
  const router = Router();

  router.get('/', checkHealthController.getRoot);
  router.get('/api/health', checkHealthController.getHealth);

  return router;
}
