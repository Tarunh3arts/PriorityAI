import prisma from '../../../services/prisma';
import { eventService } from '../../../services/event.service';
import { encrypt, decrypt } from '../../../lib/crypto';
import { syncQueue } from '../../../services/queue.service';
import { IConnector } from '../../../connectors/connector.interface';

export const zoomService = {
  async connect(userId: string, authCode: string, redirectUri: string) {
    // mock connect
    await prisma.oAuthToken.create({
      data: {
        userId,
        provider: 'zoom',
        accessToken: encrypt('mock-token'),
        refreshToken: encrypt('mock-refresh'),
      },
    });

    await prisma.connectedAccount.upsert({
      where: { user_id_provider: { user_id: userId, provider: 'zoom' } },
      update: { status: 'active' },
      create: { user_id: userId, provider: 'zoom', status: 'active', access_token_encrypted: 'mock' },
    });

    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_connected', metadata: JSON.stringify({ provider: 'zoom' }) },
    });
  },

  async disconnect(userId: string) {
    await prisma.connectedAccount.updateMany({
      where: { user_id: userId, provider: 'zoom' },
      data: { status: 'revoked' },
    });
    await prisma.oAuthToken.deleteMany({
      where: { userId, provider: 'zoom' },
    });
    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_disconnected', metadata: JSON.stringify({ provider: 'zoom' }) },
    });
  },

  async syncData(userId: string) {
    await syncQueue.add('zoomSyncJob', { userId, provider: 'zoom' });
  },

  async processSync(userId: string) {
    const tokenRec = await prisma.oAuthToken.findFirst({
      where: { userId, provider: 'zoom' },
    });
    if (!tokenRec) throw new Error('No token');

    // mock fetch
    const we = {
      id: 'zoom-123',
      source: 'zoom',
      sourceId: '123',
      type: 'mock',
      title: 'Mock zoom Event',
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
      id: 'zoom-webhook-123',
      source: 'zoom',
      sourceId: '123',
      type: 'webhook',
      title: 'Mock zoom Webhook',
      description: 'Mock desc',
      createdAt: new Date(),
      userId: payload?.userId || '',
    };
    if (we.userId) {
      await eventService.processEvent(we);
    }
  }
};
