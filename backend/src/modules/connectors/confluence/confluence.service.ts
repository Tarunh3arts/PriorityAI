import prisma from '../../../services/prisma';
import { eventService } from '../../../services/event.service';
import { encrypt, decrypt } from '../../../lib/crypto';
import { syncQueue } from '../../../services/queue.service';
import { IConnector } from '../../../connectors/connector.interface';

export const confluenceService = {
  async connect(userId: string, authCode: string, redirectUri: string) {
    // mock connect
    await prisma.oAuthToken.create({
      data: {
        userId,
        provider: 'confluence',
        accessToken: encrypt('mock-token'),
        refreshToken: encrypt('mock-refresh'),
      },
    });

    await prisma.connectedAccount.upsert({
      where: { user_id_provider: { user_id: userId, provider: 'confluence' } },
      update: { status: 'active' },
      create: { user_id: userId, provider: 'confluence', status: 'active', access_token_encrypted: 'mock' },
    });

    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_connected', metadata: JSON.stringify({ provider: 'confluence' }) },
    });
  },

  async disconnect(userId: string) {
    await prisma.connectedAccount.updateMany({
      where: { user_id: userId, provider: 'confluence' },
      data: { status: 'revoked' },
    });
    await prisma.oAuthToken.deleteMany({
      where: { userId, provider: 'confluence' },
    });
    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_disconnected', metadata: JSON.stringify({ provider: 'confluence' }) },
    });
  },

  async syncData(userId: string) {
    await syncQueue.add('confluenceSyncJob', { userId, provider: 'confluence' });
  },

  async processSync(userId: string) {
    const tokenRec = await prisma.oAuthToken.findFirst({
      where: { userId, provider: 'confluence' },
    });
    if (!tokenRec) throw new Error('No token');

    // mock fetch
    const we = {
      id: 'confluence-123',
      source: 'confluence',
      sourceId: '123',
      type: 'mock',
      title: 'Mock confluence Event',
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
      id: 'confluence-webhook-123',
      source: 'confluence',
      sourceId: '123',
      type: 'webhook',
      title: 'Mock confluence Webhook',
      description: 'Mock desc',
      createdAt: new Date(),
      userId: payload?.userId || '',
    };
    if (we.userId) {
      await eventService.processEvent(we);
    }
  }
};
