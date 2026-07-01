import prisma from '../../services/prisma';
import {
  normalizeJiraIssue,
  normalizeSlackMessage,
  normalizeTeamsMessage,
  normalizeGmailMessage,
  normalizeOutlookMessage,
  normalizeCalendarEvent,
  normalizeGitHubItem,
} from '../../services/normalizer';
import { aiClient } from '../../services/ai-client';
import { AppError } from '../../middleware/errorHandler';

export const integrationsService = {
  async connect(userId: string, provider: string) {
    // In production: OAuth flow → get tokens → store encrypted
    // For demo: create a simulated connection
    const validProviders = ['jira', 'slack', 'teams', 'gmail', 'outlook', 'calendar', 'github'];
    if (!validProviders.includes(provider)) {
      throw new AppError(`Invalid provider: ${provider}`, 400);
    }

    const existing = await prisma.connectedAccount.findUnique({
      where: { user_id_provider: { user_id: userId, provider } },
    });

    if (existing) {
      // Reactivate if previously disconnected
      return prisma.connectedAccount.update({
        where: { id: existing.id },
        data: { status: 'active', access_token_encrypted: 'simulated_token_' + Date.now() },
      });
    }

    const account = await prisma.connectedAccount.create({
      data: {
        user_id: userId,
        provider,
        access_token_encrypted: 'simulated_token_' + Date.now(),
        scopes: 'read',
        status: 'active',
      },
    });

    await prisma.activityLog.create({
      data: {
        user_id: userId,
        action: 'integration_connected',
        metadata: JSON.stringify({ provider }),
      },
    });

    return account;
  },

  async disconnect(userId: string, provider: string) {
    const account = await prisma.connectedAccount.findUnique({
      where: { user_id_provider: { user_id: userId, provider } },
    });

    if (!account) {
      throw new AppError('Integration not found', 404);
    }

    return prisma.connectedAccount.update({
      where: { id: account.id },
      data: { status: 'inactive' },
    });
  },

  async getStatus(userId: string) {
    const accounts = await prisma.connectedAccount.findMany({
      where: { user_id: userId },
      select: {
        id: true,
        provider: true,
        status: true,
        last_synced_at: true,
        created_at: true,
      },
    });

    // Include all providers with their status
    const allProviders = ['jira', 'slack', 'teams', 'gmail', 'outlook', 'calendar', 'github'];
    return allProviders.map((provider) => {
      const account = accounts.find((a) => a.provider === provider);
      return {
        provider,
        status: account?.status || 'disconnected',
        last_synced_at: account?.last_synced_at || null,
        connected_at: account?.created_at || null,
      };
    });
  },

  async syncProvider(userId: string, provider: string) {
    const account = await prisma.connectedAccount.findUnique({
      where: { user_id_provider: { user_id: userId, provider } },
    });

    if (!account || account.status !== 'active') {
      throw new AppError(`${provider} is not connected`, 400);
    }

    let items: any[] = [];

    switch (provider) {
      case 'jira':
        // Real integration pending
        break;
      case 'slack':
        // Real integration pending
        break;
      case 'teams':
        // Real integration pending
        break;
      case 'gmail':
        try {
          const { getValidToken } = await import('../../services/oauth.service');
          const token = await getValidToken(userId, 'gmail');
          if (!token) throw new AppError('Gmail token missing or expired', 400);

          console.log('Fetching REAL data from Gmail API...');
          const listResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:unread&maxResults=5', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (listResponse.ok) {
            const listData = await listResponse.json();
            if (listData.messages) {
              for (const msg of listData.messages) {
                const detailResponse = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
                  headers: { Authorization: `Bearer ${token}` }
                });
                if (detailResponse.ok) {
                  const detail = await detailResponse.json();
                  const headers = detail.payload.headers || [];
                  const subject = headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject';
                  items.push({
                    source: 'gmail',
                    source_item_id: `gmail-${detail.id}`,
                    title: `[Gmail] ${subject}`,
                    description: detail.snippet || 'No description',
                    source_url: `https://mail.google.com/mail/u/0/#inbox/${detail.id}`,
                    status: 'suggested',
                    priority_label: 'medium',
                    due_date: null,
                    confidence_score: 0.8
                  });
                }
              }
            }
          }
        } catch (e) {
          console.error('Real Gmail fetch failed:', e);
        }
        break;
      case 'outlook':
        // Real integration pending
        break;
      case 'calendar':
        // Real integration pending
        break;
      case 'github':
        try {
          const { getValidToken } = await import('../../services/oauth.service');
          const token = await getValidToken(userId, 'github');
          if (!token) throw new AppError('GitHub token missing or expired', 400);

          console.log('Fetching REAL data from GitHub API...');
          const res = await fetch('https://api.github.com/issues?filter=assigned&state=open', {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.v3+json' }
          });
          if (res.ok) {
            const realIssues = await res.json();
            items = realIssues.map((issue: any) => ({
              source: 'github',
              source_item_id: `gh-${issue.id}`,
              title: `[GitHub] ${issue.title}`,
              description: issue.body ? issue.body.substring(0, 200) : 'No description',
              source_url: issue.html_url,
              status: 'suggested',
              priority_label: 'high',
              due_date: issue.milestone?.due_on ? new Date(issue.milestone.due_on) : null,
              confidence_score: 0.95
            }));
          }
        } catch (e) {
          console.error('Real GitHub fetch failed:', e);
        }
        break;
    }

    let created = 0;
    let skipped = 0;

    for (const item of items) {
      // Check if already exists (avoid duplicates on re-sync)
      const existing = await prisma.workItem.findFirst({
        where: { user_id: userId, source: item.source, source_item_id: item.source_item_id },
      });

      if (existing) {
        skipped++;
        continue;
      }

      let title = item.title;
      let description = item.description;
      let dueDate = item.due_date;
      let confidenceScore = item.confidence_score;
      let isConfirmed = item.confidence_score >= 0.9;
      let hasManagerMention = false;
      let isBlocking = false;

      // Extract task details from message/email text using AI
      if (['slack', 'teams', 'gmail', 'outlook'].includes(item.source)) {
        const textToExtract = description ? `${title}\n${description}` : title;
        try {
          const extractResult = await aiClient.extract({ text: textToExtract });
          if (extractResult) {
            title = extractResult.title || title;
            if (extractResult.due_date) {
              dueDate = new Date(extractResult.due_date);
            }
            confidenceScore = extractResult.confidence_score !== undefined ? extractResult.confidence_score : confidenceScore;
            isConfirmed = confidenceScore >= 0.85; // automatically confirm high confidence tasks
            
            // Check for manager mention or blockers
            const lowerText = textToExtract.toLowerCase();
            hasManagerMention = extractResult.assignee !== null ||
                                lowerText.includes('manager') ||
                                lowerText.includes('director') ||
                                lowerText.includes('lead') ||
                                lowerText.includes('sarah chen') ||
                                lowerText.includes('lisa wang') ||
                                lowerText.includes('robert vance') ||
                                lowerText.includes('david miller') ||
                                lowerText.includes('cto');
            isBlocking = lowerText.includes('blocker') ||
                         lowerText.includes('blocking') ||
                         lowerText.includes('showstopper') ||
                         lowerText.includes('asap') ||
                         lowerText.includes('critical');
          }
        } catch (err) {
          console.error(`AI task extraction failed for ${item.source}:`, err);
        }
      }

      const workItem = await prisma.workItem.create({
        data: {
          user_id: userId,
          source: item.source,
          source_item_id: item.source_item_id,
          title: title,
          description: description,
          source_url: item.source_url,
          status: isConfirmed ? (item.status === 'suggested' ? 'open' : item.status) : 'suggested',
          priority_label: item.priority_label,
          due_date: dueDate,
          confidence_score: confidenceScore,
          is_confirmed: isConfirmed,
        },
      });

      // Try to get AI scoring
      const aiResult = await aiClient.prioritize({
        title: title,
        description: description,
        source: item.source,
        due_date: dueDate?.toISOString(),
        has_manager_mention: hasManagerMention,
        is_blocking: isBlocking,
      });

      if (aiResult) {
        await prisma.aiScore.create({
          data: {
            work_item_id: workItem.id,
            urgency_score: aiResult.urgency_score || 0,
            impact_score: aiResult.impact_score || 0,
            dependency_score: aiResult.dependency_score || 0,
            final_score: aiResult.final_score || 0,
          },
        });

        // Update work item with AI-computed priority
        if (aiResult.final_score) {
          let priorityLabel = 'medium';
          if (aiResult.final_score >= 0.8) priorityLabel = 'critical';
          else if (aiResult.final_score >= 0.6) priorityLabel = 'high';
          else if (aiResult.final_score >= 0.35) priorityLabel = 'medium';
          else priorityLabel = 'low';

          await prisma.workItem.update({
            where: { id: workItem.id },
            data: { priority_score: aiResult.final_score, priority_label: priorityLabel },
          });
        }
      }

      // Create task event
      await prisma.taskEvent.create({
        data: {
          work_item_id: workItem.id,
          event_type: 'created',
          details: JSON.stringify({ synced_from: provider }),
        },
      });

      created++;
    }

    // Update last synced
    await prisma.connectedAccount.update({
      where: { id: account.id },
      data: { last_synced_at: new Date() },
    });

    await prisma.activityLog.create({
      data: {
        user_id: userId,
        action: 'sync_triggered',
        metadata: JSON.stringify({ provider, created, skipped }),
      },
    });

    return { provider, created, skipped, total: items.length };
  },

  async syncAll(userId: string) {
    const accounts = await prisma.connectedAccount.findMany({
      where: { user_id: userId, status: 'active' },
    });

    const results = [];
    for (const account of accounts) {
      try {
        const result = await this.syncProvider(userId, account.provider);
        results.push(result);
      } catch (err) {
        results.push({ provider: account.provider, error: (err as Error).message });
      }
    }

    return results;
  },
};
