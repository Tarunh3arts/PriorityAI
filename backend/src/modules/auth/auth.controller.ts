import { Request, Response } from 'express';
import { authService } from './auth.service';
import { handleAppError } from '../../middleware/errorHandler';
import type { AuthRequest } from '../../middleware/auth';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required' });
        return;
      }
      const result = await authService.register({ name, email, password });
      res.status(201).json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }
      const result = await authService.login({ email, password });
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getProfile(req: AuthRequest, res: Response) {
    try {
      const user = await authService.getProfile(req.userId!);
      res.json(user);
    } catch (err) {
      handleAppError(err, res);
    }
  },
};
