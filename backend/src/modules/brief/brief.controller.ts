import { Response } from 'express';
import { briefService } from './brief.service';
import { handleAppError } from '../../middleware/errorHandler';
import type { AuthRequest } from '../../middleware/auth';

export const briefController = {
  async getDaily(req: AuthRequest, res: Response) {
    try {
      const brief = await briefService.getDaily(req.userId!);
      res.json(brief);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getAlerts(req: AuthRequest, res: Response) {
    try {
      const alerts = await briefService.getAlerts(req.userId!);
      res.json(alerts);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async dismissAlert(req: AuthRequest, res: Response) {
    try {
      await briefService.dismissAlert(req.userId!, req.params.id);
      res.json({ success: true });
    } catch (err) {
      handleAppError(err, res);
    }
  },
};
