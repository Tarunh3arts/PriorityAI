import { Router } from 'express';
import { integrationsController } from '../integrations/integrations.controller';
import { authMiddleware } from '../../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.post('/run', integrationsController.syncAll);
router.post('/run/:provider', integrationsController.syncProvider);

export default router;
