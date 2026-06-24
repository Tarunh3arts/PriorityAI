import { Response } from 'express';
import { analyticsService } from './analytics.service';
import { handleAppError } from '../../middleware/errorHandler';
import type { AuthRequest } from '../../middleware/auth';

export const analyticsController = {
  async getOverview(req: AuthRequest, res: Response) {
    try {
      const data = await analyticsService.getOverview(req.userId!);
      res.json(data);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getProductivity(req: AuthRequest, res: Response) {
    try {
      const data = await analyticsService.getProductivity(req.userId!);
      res.json(data);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getWorkload(req: AuthRequest, res: Response) {
    try {
      const data = await analyticsService.getWorkload(req.userId!);
      res.json(data);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getTeamAnalytics(req: AuthRequest, res: Response) {
    try {
      const data = await analyticsService.getTeamAnalytics(req.userId!);
      res.json(data);
    } catch (err) {
      handleAppError(err, res);
    }
  },
};
