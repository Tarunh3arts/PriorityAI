import { Request, Response } from 'express';
import { bitbucketService } from './bitbucket.service';
import { handleAppError } from '../../../middleware/errorHandler';
import type { AuthRequest } from '../../../middleware/auth';

export const bitbucketController = {
  async getConnectUrl(req: Request, res: Response) {
    res.json({ url: 'http://localhost:5173/settings?provider=bitbucket', isDemoMode: false });
  },

  async connect(req: AuthRequest, res: Response) {
    try {
      await bitbucketService.connect(req.userId!, req.body.code, 'mock');
      res.json({ message: 'bitbucket connected' });
    } catch(e) { handleAppError(e, res); }
  },

  async sync(req: AuthRequest, res: Response) {
    try {
      await bitbucketService.syncData(req.userId!);
      res.json({ message: 'sync job queued' });
    } catch(e) { handleAppError(e, res); }
  },

  async disconnect(req: AuthRequest, res: Response) {
    try {
      await bitbucketService.disconnect(req.userId!);
      res.json({ message: 'disconnected' });
    } catch(e) { handleAppError(e, res); }
  },

  async webhook(req: Request, res: Response) {
    try {
      await bitbucketService.handleWebhook(req.body, req.headers as Record<string, string>);
      res.json({ received: true });
    } catch(e) { handleAppError(e, res); }
  }
};
