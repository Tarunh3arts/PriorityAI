import { Router } from 'express';
import { bitbucketController } from './bitbucket.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', bitbucketController.getConnectUrl);
router.post('/connect', authMiddleware, bitbucketController.connect);
router.post('/sync', authMiddleware, bitbucketController.sync);
router.post('/disconnect', authMiddleware, bitbucketController.disconnect);
router.post('/webhook', bitbucketController.webhook);

export default router;
