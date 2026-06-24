import { Router } from 'express';
import { zoomController } from './zoom.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', zoomController.getConnectUrl);
router.post('/connect', authMiddleware, zoomController.connect);
router.post('/sync', authMiddleware, zoomController.sync);
router.post('/disconnect', authMiddleware, zoomController.disconnect);
router.post('/webhook', zoomController.webhook);

export default router;
