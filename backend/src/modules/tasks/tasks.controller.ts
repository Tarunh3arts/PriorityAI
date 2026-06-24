import { Response } from 'express';
import { tasksService } from './tasks.service';
import { handleAppError } from '../../middleware/errorHandler';
import type { AuthRequest } from '../../middleware/auth';

export const tasksController = {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const { status, source, priority, search } = req.query;
      const tasks = await tasksService.getAll(req.userId!, {
        status: status as any,
        source: source as any,
        priority: priority as any,
        search: search as string,
      });
      res.json(tasks);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getToday(req: AuthRequest, res: Response) {
    try {
      const tasks = await tasksService.getToday(req.userId!);
      res.json(tasks);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getOverdue(req: AuthRequest, res: Response) {
    try {
      const tasks = await tasksService.getOverdue(req.userId!);
      res.json(tasks);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getById(req: AuthRequest, res: Response) {
    try {
      const task = await tasksService.getById(req.userId!, req.params.id);
      res.json(task);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async create(req: AuthRequest, res: Response) {
    try {
      const { title, description, source, due_date, priority_label } = req.body;
      if (!title) {
        res.status(400).json({ error: 'Title is required' });
        return;
      }
      const task = await tasksService.create(req.userId!, { title, description, source, due_date, priority_label });
      res.status(201).json(task);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async update(req: AuthRequest, res: Response) {
    try {
      const task = await tasksService.update(req.userId!, req.params.id, req.body);
      res.json(task);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async confirm(req: AuthRequest, res: Response) {
    try {
      const task = await tasksService.confirm(req.userId!, req.params.id);
      res.json(task);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async dismiss(req: AuthRequest, res: Response) {
    try {
      const task = await tasksService.dismiss(req.userId!, req.params.id);
      res.json(task);
    } catch (err) {
      handleAppError(err, res);
    }
  },
  
  async getDuplicates(req: AuthRequest, res: Response) {
    try {
      const result = await tasksService.getDuplicates(req.userId!);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async merge(req: AuthRequest, res: Response) {
    try {
      const { keep_id, duplicate_id } = req.body;
      if (!keep_id || !duplicate_id) {
        res.status(400).json({ error: 'keep_id and duplicate_id are required' });
        return;
      }
      const result = await tasksService.mergeTasks(req.userId!, keep_id, duplicate_id);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async extractSandbox(req: AuthRequest, res: Response) {
    try {
      const { text } = req.body;
      if (!text) {
        res.status(400).json({ error: 'Text is required' });
        return;
      }
      const result = await tasksService.extractSandbox(text);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },
};
