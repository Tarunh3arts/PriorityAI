import { Router } from 'express';
import { notionController } from './notion.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', notionController.getConnectUrl);
router.post('/connect', authMiddleware, notionController.connect);
router.post('/sync', authMiddleware, notionController.sync);
router.post('/disconnect', authMiddleware, notionController.disconnect);
router.post('/webhook', notionController.webhook);

export default router;
