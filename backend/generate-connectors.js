const fs = require('fs');
const path = require('path');

const connectors = ['confluence', 'notion', 'zoom', 'google-meet', 'gitlab', 'bitbucket'];

const baseDir = path.join(__dirname, 'src', 'modules', 'connectors');

if (!fs.existsSync(baseDir)) {
  fs.mkdirSync(baseDir, { recursive: true });
}

connectors.forEach(name => {
  const dir = path.join(baseDir, name);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  
  const camelName = name.replace(/-([a-z])/g, g => g[1].toUpperCase());
  const ClassName = camelName.charAt(0).toUpperCase() + camelName.slice(1) + 'Service';

  // service
  const serviceCode = `import prisma from '../../../services/prisma';
import { eventService } from '../../../services/event.service';
import { encrypt, decrypt } from '../../../lib/crypto';
import { syncQueue } from '../../../services/queue.service';
import { IConnector } from '../../../connectors/connector.interface';

export const ${camelName}Service = {
  async connect(userId: string, authCode: string, redirectUri: string) {
    // mock connect
    await prisma.oAuthToken.create({
      data: {
        userId,
        provider: '${name}',
        accessToken: encrypt('mock-token'),
        refreshToken: encrypt('mock-refresh'),
      },
    });

    await prisma.connectedAccount.upsert({
      where: { user_id_provider: { user_id: userId, provider: '${name}' } },
      update: { status: 'active' },
      create: { user_id: userId, provider: '${name}', status: 'active', access_token_encrypted: 'mock' },
    });

    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_connected', metadata: JSON.stringify({ provider: '${name}' }) },
    });
  },

  async disconnect(userId: string) {
    await prisma.connectedAccount.updateMany({
      where: { user_id: userId, provider: '${name}' },
      data: { status: 'revoked' },
    });
    await prisma.oAuthToken.deleteMany({
      where: { userId, provider: '${name}' },
    });
    await prisma.activityLog.create({
      data: { user_id: userId, action: 'integration_disconnected', metadata: JSON.stringify({ provider: '${name}' }) },
    });
  },

  async syncData(userId: string) {
    await syncQueue.add('${camelName}SyncJob', { userId, provider: '${name}' });
  },

  async processSync(userId: string) {
    const tokenRec = await prisma.oAuthToken.findFirst({
      where: { userId, provider: '${name}' },
    });
    if (!tokenRec) throw new Error('No token');

    // mock fetch
    const we = {
      id: '${name}-123',
      source: '${name}',
      sourceId: '123',
      type: 'mock',
      title: 'Mock ${name} Event',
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
      id: '${name}-webhook-123',
      source: '${name}',
      sourceId: '123',
      type: 'webhook',
      title: 'Mock ${name} Webhook',
      description: 'Mock desc',
      createdAt: new Date(),
      userId: payload?.userId || '',
    };
    if (we.userId) {
      await eventService.processEvent(we);
    }
  }
};
`;

  fs.writeFileSync(path.join(dir, name + '.service.ts'), serviceCode);

  // controller
  const controllerCode = `import { Request, Response } from 'express';
import { ${camelName}Service } from './${name}.service';
import { handleAppError } from '../../../middleware/errorHandler';
import type { AuthRequest } from '../../../middleware/auth';

export const ${camelName}Controller = {
  async getConnectUrl(req: Request, res: Response) {
    res.json({ url: 'http://localhost:5173/settings?provider=${name}', isDemoMode: false });
  },

  async connect(req: AuthRequest, res: Response) {
    try {
      await ${camelName}Service.connect(req.userId!, req.body.code, 'mock');
      res.json({ message: '${name} connected' });
    } catch(e) { handleAppError(e, res); }
  },

  async sync(req: AuthRequest, res: Response) {
    try {
      await ${camelName}Service.syncData(req.userId!);
      res.json({ message: 'sync job queued' });
    } catch(e) { handleAppError(e, res); }
  },

  async disconnect(req: AuthRequest, res: Response) {
    try {
      await ${camelName}Service.disconnect(req.userId!);
      res.json({ message: 'disconnected' });
    } catch(e) { handleAppError(e, res); }
  },

  async webhook(req: Request, res: Response) {
    try {
      await ${camelName}Service.handleWebhook(req.body, req.headers as Record<string, string>);
      res.json({ received: true });
    } catch(e) { handleAppError(e, res); }
  }
};
`;

  fs.writeFileSync(path.join(dir, name + '.controller.ts'), controllerCode);

  // routes
  const routesCode = `import { Router } from 'express';
import { ${camelName}Controller } from './${name}.controller';
import { authMiddleware } from '../../../middleware/auth';

const router = Router();

router.get('/connect-url', ${camelName}Controller.getConnectUrl);
router.post('/connect', authMiddleware, ${camelName}Controller.connect);
router.post('/sync', authMiddleware, ${camelName}Controller.sync);
router.post('/disconnect', authMiddleware, ${camelName}Controller.disconnect);
router.post('/webhook', ${camelName}Controller.webhook);

export default router;
`;

  fs.writeFileSync(path.join(dir, name + '.routes.ts'), routesCode);
});
