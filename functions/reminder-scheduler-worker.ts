import {productionCommunityEnabled} from './lib/auth';
import {cleanupModerationUsage} from './lib/content-moderation';
import {cleanupChat} from './lib/game-chat';
import {enqueueGameReminders} from './lib/game-reminders';
import {cleanupDiscussions} from './lib/group-discussions';
import {cleanupMedia} from './lib/media-cleanup';
import {drainPush} from './lib/push-delivery';
import type {PushEnv} from './lib/push';

// The APNs Worker drains its own queue. Keep this entry limited to scheduling
// reminders and the Web Push/maintenance work already running in this Worker.
export default {
 async scheduled(_event: unknown, env: PushEnv) {
  const development = env.AUTH_ORIGIN === 'https://feature-play-together.opencourts.pages.dev' &&
   env.PUSH_ENVIRONMENT === 'development' && env.PLAY_TOGETHER_ENVIRONMENT !== 'production' &&
   env.CF_PAGES_BRANCH !== 'main';
  if (!env.COURTS_DB || (!development && !productionCommunityEnabled(env))) return;
  try {
   await enqueueGameReminders(env.COURTS_DB);
   await drainPush(env.COURTS_DB, env);
  } finally {
   await cleanupChat(env.COURTS_DB);
   await cleanupDiscussions(env.COURTS_DB);
   await cleanupModerationUsage(env.COURTS_DB);
   if (env.PLAY_TOGETHER_MEDIA) {
    const result = await cleanupMedia(env.COURTS_DB, env.PLAY_TOGETHER_MEDIA);
    if (result.failed) console.warn('Media cleanup retries pending', {failed: result.failed});
   }
  }
 },
 fetch() {
  return new Response('Not found', {status: 404});
 },
};
