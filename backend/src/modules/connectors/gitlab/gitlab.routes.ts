import { Router } from 'express';
import { gitlabController } from './gitlab.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', gitlabController.getConnectUrl);
router.post('/connect', authMiddleware, gitlabController.connect);
router.post('/sync', authMiddleware, gitlabController.sync);
router.post('/disconnect', authMiddleware, gitlabController.disconnect);
router.post('/webhook', gitlabController.webhook);

export default router;
