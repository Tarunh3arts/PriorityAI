import { Request, Response } from 'express';
import { zoomService } from './zoom.service';
import { handleAppError } from '../../../middleware/errorHandler';
import type { AuthRequest } from '../../../middleware/auth';

export const zoomController = {
  async getConnectUrl(req: Request, res: Response) {
    res.json({ url: 'http://localhost:5173/settings?provider=zoom', isDemoMode: false });
  },

  async connect(req: AuthRequest, res: Response) {
    try {
      await zoomService.connect(req.userId!, req.body.code, 'mock');
      res.json({ message: 'zoom connected' });
    } catch(e) { handleAppError(e, res); }
  },

  async sync(req: AuthRequest, res: Response) {
    try {
      await zoomService.syncData(req.userId!);
      res.json({ message: 'sync job queued' });
    } catch(e) { handleAppError(e, res); }
  },

  async disconnect(req: AuthRequest, res: Response) {
    try {
      await zoomService.disconnect(req.userId!);
      res.json({ message: 'disconnected' });
    } catch(e) { handleAppError(e, res); }
  },

  async webhook(req: Request, res: Response) {
    try {
      await zoomService.handleWebhook(req.body, req.headers as Record<string, string>);
      res.json({ received: true });
    } catch(e) { handleAppError(e, res); }
  }
};
