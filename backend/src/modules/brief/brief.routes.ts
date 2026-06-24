import { Router } from 'express';
import { briefController } from './brief.controller';
import { authMiddleware } from '../../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/daily', briefController.getDaily);
router.get('/alerts', briefController.getAlerts);
router.post('/alerts/:id/dismiss', briefController.dismissAlert);

export default router;
