import { Router } from 'express';
import { integrationsController } from './integrations.controller';
import { authMiddleware } from '../../middleware/auth';

import confluenceRoutes from '../connectors/confluence/confluence.routes';
import notionRoutes from '../connectors/notion/notion.routes';
import zoomRoutes from '../connectors/zoom/zoom.routes';
import googleMeetRoutes from '../connectors/google-meet/google-meet.routes';
import gitlabRoutes from '../connectors/gitlab/gitlab.routes';
import bitbucketRoutes from '../connectors/bitbucket/bitbucket.routes';

const router = Router();

// New specific connector routes
router.use('/confluence', confluenceRoutes);
router.use('/notion', notionRoutes);
router.use('/zoom', zoomRoutes);
router.use('/google-meet', googleMeetRoutes);
router.use('/gitlab', gitlabRoutes);
router.use('/bitbucket', bitbucketRoutes);

// OAuth routes (no auth middleware needed for callback)
router.get('/auth/:provider', integrationsController.startOAuth);
router.get('/:provider/callback', integrationsController.handleOAuthCallback);

router.use(authMiddleware);

router.post('/connect/:provider', integrationsController.connect); // Keep for legacy/mock
router.delete('/disconnect/:provider', integrationsController.disconnect);
router.get('/status', integrationsController.getStatus);

export default router;
