import { Router } from 'express';
import { tasksController } from './tasks.controller';
import { authMiddleware } from '../../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', tasksController.getAll);
router.get('/today', tasksController.getToday);
router.get('/overdue', tasksController.getOverdue);
router.get('/duplicates', tasksController.getDuplicates);
router.post('/merge', tasksController.merge);
router.post('/extract', tasksController.extractSandbox);
router.get('/:id', tasksController.getById);
router.post('/', tasksController.create);
router.patch('/:id', tasksController.update);
router.post('/:id/confirm', tasksController.confirm);
router.post('/:id/dismiss', tasksController.dismiss);

export default router;
