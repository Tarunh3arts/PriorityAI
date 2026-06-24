import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', { maxRetriesPerRequest: null });

export const syncQueue = new Queue('syncQueue', { connection: redisConnection as any });

import { confluenceService } from '../modules/connectors/confluence/confluence.service';
import { notionService } from '../modules/connectors/notion/notion.service';
import { zoomService } from '../modules/connectors/zoom/zoom.service';
import { googleMeetService } from '../modules/connectors/google-meet/google-meet.service';
import { gitlabService } from '../modules/connectors/gitlab/gitlab.service';
import { bitbucketService } from '../modules/connectors/bitbucket/bitbucket.service';

export const syncWorker = new Worker('syncQueue', async (job) => {
  const { userId, provider } = job.data;

  switch (provider) {
    case 'confluence':
      await confluenceService.processSync(userId);
      break;
    case 'notion':
      await notionService.processSync(userId);
      break;
    case 'zoom':
      await zoomService.processSync(userId);
      break;
    case 'google_meet':
      await googleMeetService.processSync(userId);
      break;
    case 'gitlab':
      await gitlabService.processSync(userId);
      break;
    case 'bitbucket':
      await bitbucketService.processSync(userId);
      break;
    default:
      console.warn(`[Worker] Unknown provider: ${provider}`);
  }
}, { connection: redisConnection as any });
