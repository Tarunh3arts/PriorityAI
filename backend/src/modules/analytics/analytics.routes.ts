import { Router } from 'express';
import { analyticsController } from './analytics.controller';
import { authMiddleware } from '../../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/overview', analyticsController.getOverview);
router.get('/productivity', analyticsController.getProductivity);
router.get('/workload', analyticsController.getWorkload);
router.get('/team', analyticsController.getTeamAnalytics);

export default router;
