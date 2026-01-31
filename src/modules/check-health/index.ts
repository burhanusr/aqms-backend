import { CheckHealthController } from './check-health.controller';
import { createCheckHealthRouter } from './check-health.routes';

const checkHealthController = new CheckHealthController();
const checkHealthRouter = createCheckHealthRouter(checkHealthController);

export const checkHealthModules = {
  controller: checkHealthController,
  router: checkHealthRouter,
};
