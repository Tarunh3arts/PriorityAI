import { Router } from 'express';
import { confluenceController } from './confluence.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', confluenceController.getConnectUrl);
router.post('/connect', authMiddleware, confluenceController.connect);
router.post('/sync', authMiddleware, confluenceController.sync);
router.post('/disconnect', authMiddleware, confluenceController.disconnect);
router.post('/webhook', confluenceController.webhook);

export default router;
