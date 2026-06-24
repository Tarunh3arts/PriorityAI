import { Router } from 'express';
import { googleMeetController } from './google-meet.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', googleMeetController.getConnectUrl);
router.post('/connect', authMiddleware, googleMeetController.connect);
router.post('/sync', authMiddleware, googleMeetController.sync);
router.post('/disconnect', authMiddleware, googleMeetController.disconnect);
router.post('/webhook', googleMeetController.webhook);

export default router;
