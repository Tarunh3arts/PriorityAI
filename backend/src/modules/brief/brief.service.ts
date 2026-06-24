import prisma from '../../services/prisma';
import { aiClient } from '../../services/ai-client';
import type { DailyBrief } from '../../types';

export const briefService = {
  async getDaily(userId: string): Promise<DailyBrief> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    const now = new Date();
    const hour = now.getHours();

    let greeting = 'Good morning';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
    else if (hour >= 17) greeting = 'Good evening';

    // Get top priority tasks
    const topTasks = await prisma.workItem.findMany({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress'] },
        is_confirmed: true,
      },
      orderBy: { priority_score: 'desc' },
      take: 5,
    });

    // Get overdue count
    const overdueCount = await prisma.workItem.count({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress', 'suggested'] },
        due_date: { lt: now },
      },
    });

    // Get completed yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const completedYesterday = await prisma.workItem.count({
      where: {
        user_id: userId,
        status: 'done',
        updated_at: { gte: yesterday, lt: todayStart },
      },
    });

    // Total open
    const totalOpen = await prisma.workItem.count({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress', 'suggested'] },
      },
    });

    const openTasks = await prisma.workItem.findMany({
      where: {
        user_id: userId,
        status: { in: ['open', 'in_progress', 'suggested'] },
      },
      select: {
        id: true,
        title: true,
        status: true,
        priority_score: true,
        due_date: true,
        created_at: true,
        updated_at: true,
      },
    });

    // Generate risk alerts (using default fallbacks first)
    const riskAlerts: Array<{ severity: string; message: string }> = [];
    let overallRiskScore = 0.2;
    let overallRiskLevel = 'low';

    try {
      const riskResult = await aiClient.predictRisk({
        tasks: openTasks.map(t => ({
          id: t.id,
          title: t.title,
          status: t.status,
          priority_score: t.priority_score,
          due_date: t.due_date?.toISOString(),
          created_at: t.created_at.toISOString(),
          updated_at: t.updated_at.toISOString(),
        })),
        total_open: totalOpen,
      });

      if (riskResult) {
        overallRiskScore = riskResult.overall_risk_score || 0;
        overallRiskLevel = riskResult.overall_risk_level || 'low';

        if (riskResult.portfolio_risks) {
          for (const risk of riskResult.portfolio_risks) {
            riskAlerts.push({
              severity: risk.severity,
              message: risk.message,
            });
          }
        }

        if (riskResult.task_risks) {
          let count = 0;
          for (const tr of riskResult.task_risks) {
            if (count >= 3) break;
            for (const r of tr.risks) {
              if (count >= 3) break;
              riskAlerts.push({
                severity: r.severity,
                message: `Task "${tr.title.substring(0, 30)}...": ${r.message}`,
              });
              count++;
            }
          }
        }
      }
    } catch (err) {
      console.error('AI risk prediction failed:', err);
    }

    // Heuristic Fallback if AI didn't find any or was unreachable
    if (riskAlerts.length === 0) {
      if (overdueCount > 0) {
        riskAlerts.push({
          severity: overdueCount > 3 ? 'critical' : 'warning',
          message: `You have ${overdueCount} overdue task${overdueCount > 1 ? 's' : ''} that need attention.`,
        });
        overallRiskScore = Math.max(overallRiskScore, overdueCount > 3 ? 0.8 : 0.5);
        overallRiskLevel = overdueCount > 3 ? 'critical' : 'warning';
      }

      if (totalOpen > 15) {
        riskAlerts.push({
          severity: 'warning',
          message: `High workload detected: ${totalOpen} open tasks. Consider delegating or reprioritizing.`,
        });
        overallRiskScore = Math.max(overallRiskScore, 0.7);
        overallRiskLevel = 'warning';
      }

      const criticalCount = await prisma.workItem.count({
        where: {
          user_id: userId,
          priority_label: 'critical',
          status: { in: ['open', 'in_progress'] },
        },
      });

      if (criticalCount > 0) {
        riskAlerts.push({
          severity: 'critical',
          message: `${criticalCount} critical priorit${criticalCount > 1 ? 'ies' : 'y'} require immediate action.`,
        });
        overallRiskScore = Math.max(overallRiskScore, 0.9);
        overallRiskLevel = 'critical';
      }
    }

    // Try to get AI-generated summary
    let summary = `You have ${totalOpen} open tasks today. ${overdueCount > 0 ? `${overdueCount} are overdue. ` : ''}Focus on your top priorities to stay on track.`;

    try {
      const aiResult = await aiClient.generateBrief({
        tasks: topTasks.map((t) => ({
          title: t.title,
          status: t.status,
          priority_label: t.priority_label,
          due_date: t.due_date?.toISOString(),
          source: t.source,
        })),
        user_name: user?.name || 'User',
      });

      if (aiResult?.summary) {
        summary = aiResult.summary;
      }
    } catch {
      // Use default summary if AI service unavailable
    }

    // Store risk alerts in DB
    for (const alert of riskAlerts) {
      const existingAlert = await prisma.alert.findFirst({
        where: {
          user_id: userId,
          message: alert.message,
          status: 'unread',
        },
      });
      if (!existingAlert) {
        await prisma.alert.create({
          data: {
            user_id: userId,
            severity: alert.severity,
            message: alert.message,
          },
        });
      }
    }

    return {
      greeting: `${greeting}, ${user?.name || 'there'}!`,
      summary,
      top_priorities: topTasks.map((t) => ({
        id: t.id,
        title: t.title,
        priority_label: t.priority_label,
        due_date: t.due_date?.toISOString(),
        source: t.source,
      })),
      overdue_count: overdueCount,
      risk_alerts: riskAlerts,
      completed_yesterday: completedYesterday,
      total_open: totalOpen,
      overall_risk_score: overallRiskScore,
      overall_risk_level: overallRiskLevel,
    };
  },

  async getAlerts(userId: string) {
    return prisma.alert.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 20,
    });
  },

  async dismissAlert(userId: string, alertId: string) {
    return prisma.alert.updateMany({
      where: { id: alertId, user_id: userId },
      data: { status: 'dismissed' },
    });
  },
};
