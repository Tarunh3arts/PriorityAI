import { Request, Response } from 'express';
import { confluenceService } from './confluence.service';
import { handleAppError } from '../../../middleware/errorHandler';
import type { AuthRequest } from '../../../middleware/auth';

export const confluenceController = {
  async getConnectUrl(req: Request, res: Response) {
    res.json({ url: 'http://localhost:5173/settings?provider=confluence', isDemoMode: false });
  },

  async connect(req: AuthRequest, res: Response) {
    try {
      await confluenceService.connect(req.userId!, req.body.code, 'mock');
      res.json({ message: 'confluence connected' });
    } catch(e) { handleAppError(e, res); }
  },

  async sync(req: AuthRequest, res: Response) {
    try {
      await confluenceService.syncData(req.userId!);
      res.json({ message: 'sync job queued' });
    } catch(e) { handleAppError(e, res); }
  },

  async disconnect(req: AuthRequest, res: Response) {
    try {
      await confluenceService.disconnect(req.userId!);
      res.json({ message: 'disconnected' });
    } catch(e) { handleAppError(e, res); }
  },

  async webhook(req: Request, res: Response) {
    try {
      await confluenceService.handleWebhook(req.body, req.headers as Record<string, string>);
      res.json({ received: true });
    } catch(e) { handleAppError(e, res); }
  }
};
