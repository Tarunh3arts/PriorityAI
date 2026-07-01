import { confluenceService } from '../modules/connectors/confluence/confluence.service';
import { notionService } from '../modules/connectors/notion/notion.service';
import { zoomService } from '../modules/connectors/zoom/zoom.service';
import { googleMeetService } from '../modules/connectors/google-meet/google-meet.service';
import { gitlabService } from '../modules/connectors/gitlab/gitlab.service';
import { bitbucketService } from '../modules/connectors/bitbucket/bitbucket.service';

// In-memory queue replacement for BullMQ to avoid Redis dependency
export const syncQueue = {
  add: async (name: string, data: any) => {
    console.log(`[Queue] Job ${name} added for provider ${data.provider}`);
    
    // Process asynchronously immediately
    setTimeout(async () => {
      const { userId, provider } = data;
      try {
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
      } catch (e) {
        console.error(`[Worker] Job failed for ${provider}:`, e);
      }
    }, 100);
  }
};

// Dummy worker to maintain exports
export const syncWorker = {
  on: (event: string, callback: any) => {
    // mock event listener
  }
};
