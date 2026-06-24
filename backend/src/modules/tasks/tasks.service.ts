import prisma from '../../services/prisma';
import { AppError } from '../../middleware/errorHandler';
import { aiClient } from '../../services/ai-client';
import type { TaskFilters } from '../../types';

export const tasksService = {
  async getAll(userId: string, filters?: TaskFilters) {
    const where: any = { user_id: userId };

    if (filters?.status) where.status = filters.status;
    if (filters?.source) where.source = filters.source;
    if (filters?.priority) where.priority_label = filters.priority;
    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search } },
        { description: { contains: filters.search } },
      ];
    }

    return prisma.workItem.findMany({
      where,
      include: { ai_score: true },
      orderBy: [{ priority_score: 'desc' }, { due_date: 'asc' }, { created_at: 'desc' }],
    });
  },

  async getToday(userId: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.workItem.findMany({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress', 'suggested'] },
        OR: [
          { due_date: { gte: startOfDay, lte: endOfDay } },
          { priority_score: { gte: 0.6 } },
        ],
      },
      include: { ai_score: true },
      orderBy: { priority_score: 'desc' },
      take: 10,
    });
  },

  async getOverdue(userId: string) {
    return prisma.workItem.findMany({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress', 'suggested'] },
        due_date: { lt: new Date() },
      },
      include: { ai_score: true },
      orderBy: { due_date: 'asc' },
    });
  },

  async getById(userId: string, taskId: string) {
    const task = await prisma.workItem.findFirst({
      where: { id: taskId, user_id: userId },
      include: { ai_score: true, task_events: { orderBy: { created_at: 'desc' } } },
    });

    if (!task) throw new AppError('Task not found', 404);
    return task;
  },

  async create(userId: string, data: {
    title: string;
    description?: string;
    source?: string;
    due_date?: string;
    priority_label?: string;
  }) {
    const workItem = await prisma.workItem.create({
      data: {
        user_id: userId,
        source: data.source || 'manual',
        source_item_id: 'manual-' + Date.now(),
        title: data.title,
        description: data.description,
        status: 'open',
        priority_label: data.priority_label || 'medium',
        due_date: data.due_date ? new Date(data.due_date) : undefined,
        is_confirmed: true,
        confidence_score: 1.0,
      },
    });

    // AI priority scoring
    const aiResult = await aiClient.prioritize({
      title: data.title,
      description: data.description,
      source: data.source || 'manual',
      due_date: data.due_date,
    });

    if (aiResult?.final_score) {
      await prisma.aiScore.create({
        data: {
          work_item_id: workItem.id,
          urgency_score: aiResult.urgency_score || 0,
          impact_score: aiResult.impact_score || 0,
          dependency_score: aiResult.dependency_score || 0,
          final_score: aiResult.final_score,
        },
      });

      let priorityLabel = 'medium';
      if (aiResult.final_score >= 0.8) priorityLabel = 'critical';
      else if (aiResult.final_score >= 0.6) priorityLabel = 'high';
      else if (aiResult.final_score >= 0.3) priorityLabel = 'medium';
      else priorityLabel = 'low';

      await prisma.workItem.update({
        where: { id: workItem.id },
        data: { priority_score: aiResult.final_score, priority_label: priorityLabel },
      });
    }

    await prisma.taskEvent.create({
      data: {
        work_item_id: workItem.id,
        event_type: 'created',
        details: JSON.stringify({ created_manually: true }),
      },
    });

    await prisma.activityLog.create({
      data: { user_id: userId, action: 'task_created', metadata: JSON.stringify({ task_id: workItem.id }) },
    });

    return prisma.workItem.findFirst({
      where: { id: workItem.id },
      include: { ai_score: true },
    });
  },

  async update(userId: string, taskId: string, data: {
    status?: string;
    priority_label?: string;
    title?: string;
    description?: string;
    due_date?: string;
  }) {
    const task = await prisma.workItem.findFirst({ where: { id: taskId, user_id: userId } });
    if (!task) throw new AppError('Task not found', 404);

    const updateData: any = {};
    if (data.status) updateData.status = data.status;
    if (data.priority_label) updateData.priority_label = data.priority_label;
    if (data.title) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.due_date) updateData.due_date = new Date(data.due_date);

    const updated = await prisma.workItem.update({
      where: { id: taskId },
      data: updateData,
      include: { ai_score: true },
    });

    await prisma.taskEvent.create({
      data: {
        work_item_id: taskId,
        event_type: data.status ? 'status_changed' : 'updated',
        details: JSON.stringify(data),
      },
    });

    await prisma.activityLog.create({
      data: { user_id: userId, action: 'task_updated', metadata: JSON.stringify({ task_id: taskId, changes: data }) },
    });

    return updated;
  },

  async confirm(userId: string, taskId: string) {
    const task = await prisma.workItem.findFirst({ where: { id: taskId, user_id: userId } });
    if (!task) throw new AppError('Task not found', 404);

    const updated = await prisma.workItem.update({
      where: { id: taskId },
      data: { is_confirmed: true, status: task.status === 'suggested' ? 'open' : task.status },
      include: { ai_score: true },
    });

    await prisma.taskEvent.create({
      data: { work_item_id: taskId, event_type: 'confirmed' },
    });

    return updated;
  },

  async dismiss(userId: string, taskId: string) {
    const task = await prisma.workItem.findFirst({ where: { id: taskId, user_id: userId } });
    if (!task) throw new AppError('Task not found', 404);

    const updated = await prisma.workItem.update({
      where: { id: taskId },
      data: { status: 'dismissed', is_confirmed: false },
      include: { ai_score: true },
    });

    await prisma.taskEvent.create({
      data: { work_item_id: taskId, event_type: 'dismissed' },
    });

    return updated;
  },

  async getDuplicates(userId: string) {
    const tasks = await prisma.workItem.findMany({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress', 'suggested'] },
      },
      select: { id: true, title: true, description: true, source: true },
    });

    if (tasks.length < 2) {
      return { duplicates: [], count: 0 };
    }

    const aiResult = await aiClient.detectDuplicates({
      tasks: tasks.map(t => ({ id: t.id, title: t.title, description: t.description || undefined }))
    });

    if (!aiResult || !aiResult.duplicates) {
      return { duplicates: [], count: 0 };
    }

    // Attach full database items for context in frontend
    const duplicatesWithDetails = aiResult.duplicates.map((dup: any) => {
      const dbTaskA = tasks.find(t => t.id === dup.task_a.id);
      const dbTaskB = tasks.find(t => t.id === dup.task_b.id);
      return {
        ...dup,
        task_a: { ...dup.task_a, source: dbTaskA?.source || 'unknown' },
        task_b: { ...dup.task_b, source: dbTaskB?.source || 'unknown' },
      };
    });

    return {
      duplicates: duplicatesWithDetails,
      count: duplicatesWithDetails.length,
      threshold: aiResult.threshold,
    };
  },

  async mergeTasks(userId: string, keepTaskId: string, duplicateTaskId: string) {
    const keepTask = await prisma.workItem.findFirst({ where: { id: keepTaskId, user_id: userId } });
    const dupTask = await prisma.workItem.findFirst({ where: { id: duplicateTaskId, user_id: userId } });

    if (!keepTask || !dupTask) {
      throw new AppError('Tasks to merge not found', 404);
    }

    // Dismiss duplicate task
    const updatedDup = await prisma.workItem.update({
      where: { id: duplicateTaskId },
      data: { status: 'dismissed', is_confirmed: false },
    });

    // Create event on both tasks
    await prisma.taskEvent.create({
      data: {
        work_item_id: keepTaskId,
        event_type: 'updated',
        details: JSON.stringify({ merged_with_duplicate: duplicateTaskId, duplicate_title: dupTask.title }),
      },
    });

    await prisma.taskEvent.create({
      data: {
        work_item_id: duplicateTaskId,
        event_type: 'dismissed',
        details: JSON.stringify({ reason: 'merged_with_duplicate', kept_task_id: keepTaskId }),
      },
    });

    await prisma.activityLog.create({
      data: {
        user_id: userId,
        action: 'task_updated',
        metadata: JSON.stringify({ action: 'merge_duplicate', kept_id: keepTaskId, dismissed_id: duplicateTaskId }),
      },
    });

    return { success: true, kept: keepTask, dismissed: updatedDup };
  },

  async extractSandbox(text: string) {
    const result = await aiClient.extract({ text });
    return result;
  },
};
