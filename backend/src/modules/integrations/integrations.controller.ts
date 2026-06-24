import { Response } from 'express';
import { integrationsService } from './integrations.service';
import { handleAppError } from '../../middleware/errorHandler';
import type { AuthRequest } from '../../middleware/auth';

export const integrationsController = {
  async connect(req: AuthRequest, res: Response) {
    try {
      const { provider } = req.params;
      const result = await integrationsService.connect(req.userId!, provider);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async disconnect(req: AuthRequest, res: Response) {
    try {
      const { provider } = req.params;
      const result = await integrationsService.disconnect(req.userId!, provider);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getStatus(req: AuthRequest, res: Response) {
    try {
      const result = await integrationsService.getStatus(req.userId!);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async syncProvider(req: AuthRequest, res: Response) {
    try {
      const { provider } = req.params;
      const result = await integrationsService.syncProvider(req.userId!, provider);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async syncAll(req: AuthRequest, res: Response) {
    try {
      const results = await integrationsService.syncAll(req.userId!);
      res.json(results);
    } catch (err) {
      handleAppError(err, res);
    }
  },
};
