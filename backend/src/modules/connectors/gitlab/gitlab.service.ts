import prisma from '../../../services/prisma';
import { eventService } from '../../../services/event.service';
import { encrypt, decrypt } from '../../../lib/crypto';
import { syncQueue } from '../../../services/queue.service';
import { IConnector } from '../../../connectors/connector.interface';

export const gitlabService = {
  async connect(userId: string, authCode: string, redirectUri: string) {
    // mock connect
    await prisma.oAuthToken.create({
      data: {
        userId,
        provider: 'gitlab',
        accessToken: encrypt('mock-token'),
        refreshToken: encrypt('mock-refresh'),
      },
    });

    await prisma.connectedAccount.upsert({
      where: { user_id_provider: { user_id: userId, provider: 'gitlab' } },
      update: { status: 'active' },
      create: { user_id: userId, provider: 'gitlab', status: 'active', access_token_encrypted: 'mock' },
    });

    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_connected', metadata: JSON.stringify({ provider: 'gitlab' }) },
    });
  },

  async disconnect(userId: string) {
    await prisma.connectedAccount.updateMany({
      where: { user_id: userId, provider: 'gitlab' },
      data: { status: 'revoked' },
    });
    await prisma.oAuthToken.deleteMany({
      where: { userId, provider: 'gitlab' },
    });
    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_disconnected', metadata: JSON.stringify({ provider: 'gitlab' }) },
    });
  },

  async syncData(userId: string) {
    await syncQueue.add('gitlabSyncJob', { userId, provider: 'gitlab' });
  },

  async processSync(userId: string) {
    const tokenRec = await prisma.oAuthToken.findFirst({
      where: { userId, provider: 'gitlab' },
    });
    if (!tokenRec) throw new Error('No token');

    // mock fetch
    const we = {
      id: 'gitlab-123',
      source: 'gitlab',
      sourceId: '123',
      type: 'mock',
      title: 'Mock gitlab Event',
      description: 'Mock desc',
      createdAt: new Date(),
      userId,
    };
    await eventService.processEvent(we);
  },

  async refreshToken(userId: string) {
    // mock refresh
  },

  async handleWebhook(payload: any, headers: Record<string, string>) {
    // mock webhook
    const we = {
      id: 'gitlab-webhook-123',
      source: 'gitlab',
      sourceId: '123',
      type: 'webhook',
      title: 'Mock gitlab Webhook',
      description: 'Mock desc',
      createdAt: new Date(),
      userId: payload?.userId || '',
    };
    if (we.userId) {
      await eventService.processEvent(we);
    }
  }
};
