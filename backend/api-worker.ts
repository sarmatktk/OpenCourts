import type { AuthEnv } from '../functions/lib/auth';
import { onRequest as authRequest } from '../functions/api/auth/[[path]]';
import { onRequestGet as courtsGet } from '../functions/api/courts';
import { onRequestGet as suggestionsGet } from '../functions/api/suggest';
import { onRequestGet as geocodeGet } from '../functions/api/geocode';
import { onRequestGet as weatherGet } from '../functions/api/weather';
import { onRequestGet as weatherAlertsGet } from '../functions/api/weather-alerts';
import { onRequestGet as courtContextGet, onRequestPost as courtContextPost } from '../functions/api/court-context';
import { onRequestPost as rainPost } from '../functions/api/rain';
import { onRequest as gamesRequest } from '../functions/api/games/[[path]]';
import { onRequest as playersRequest } from '../functions/api/players/[[path]]';
import { onRequest as groupsRequest } from '../functions/api/groups/[[path]]';
import { onRequest as discussionsRequest } from '../functions/api/discussions/[[path]]';
import { onRequest as mediaRequest } from '../functions/api/media/[[path]]';
import { onRequest as pushRequest } from '../functions/api/push/[[path]]';

type ApiEnv = Env & AuthEnv & {
  GEOAPIFY_API_KEY?: string;
  MODERATOR_PLAYER_IDS?: string;
};

type Execution = {
  waitUntil: (promise: Promise<unknown>) => void;
  passThroughOnException: () => void;
};

type PagesContext = {
  request: Request;
  env: ApiEnv;
  functionPath: string;
  params: Record<string, string | string[]>;
  data: Record<string, unknown>;
  waitUntil: (promise: Promise<unknown>) => void;
  passThroughOnException: () => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
};

function contextFor(request: Request, env: ApiEnv, execution: Execution): PagesContext {
  const path = new URL(request.url).pathname;
  return {
    request,
    env,
    functionPath: path,
    params: {},
    data: {},
    waitUntil: promise => execution.waitUntil(promise),
    passThroughOnException: () => execution.passThroughOnException(),
    next: async () => new Response('Not found.', { status: 404 }),
  };
}

function invoke<T>(handler: (context: T) => Response | Promise<Response>, context: PagesContext) {
  return handler(context as T);
}

function methodNotAllowed(allow: string) {
  return new Response('Method not allowed.', { status: 405, headers: { Allow: allow } });
}

function withSecurityHeaders(response: Response) {
  const headers = new Headers(response.headers);
  headers.set('X-Frame-Options', 'DENY');
  if (!headers.has('X-Content-Type-Options')) headers.set('X-Content-Type-Options', 'nosniff');
  if (!headers.has('Referrer-Policy')) headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request: Request, env: ApiEnv, execution: Execution): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';
    const context = contextFor(request, env, execution);

    try {
      if (!path.startsWith('/api/')) return withSecurityHeaders(new Response('Not found.', { status: 404 }));

      if (path === '/api/auth' || path.startsWith('/api/auth/')) return withSecurityHeaders(await invoke(authRequest, context));
      if (path === '/api/games' || path.startsWith('/api/games/')) return withSecurityHeaders(await invoke(gamesRequest, context));
      if (path === '/api/players' || path.startsWith('/api/players/')) return withSecurityHeaders(await invoke(playersRequest, context));
      if (path === '/api/groups' || path.startsWith('/api/groups/')) return withSecurityHeaders(await invoke(groupsRequest, context));
      if (path === '/api/discussions' || path.startsWith('/api/discussions/')) return withSecurityHeaders(await invoke(discussionsRequest, context));
      if (path === '/api/media' || path.startsWith('/api/media/')) return withSecurityHeaders(await invoke(mediaRequest, context));
      if (path === '/api/push' || path.startsWith('/api/push/')) return withSecurityHeaders(await invoke(pushRequest, context));

      if (path === '/api/courts') return withSecurityHeaders(request.method === 'GET' ? await invoke(courtsGet, context) : methodNotAllowed('GET'));
      if (path === '/api/suggest') return withSecurityHeaders(request.method === 'GET' ? await invoke(suggestionsGet, context) : methodNotAllowed('GET'));
      if (path === '/api/geocode') return withSecurityHeaders(request.method === 'GET' ? await invoke(geocodeGet, context) : methodNotAllowed('GET'));
      if (path === '/api/weather') return withSecurityHeaders(request.method === 'GET' ? await invoke(weatherGet, context) : methodNotAllowed('GET'));
      if (path === '/api/weather-alerts') return withSecurityHeaders(request.method === 'GET' ? await invoke(weatherAlertsGet, context) : methodNotAllowed('GET'));
      if (path === '/api/court-context') {
        if (request.method === 'GET') return withSecurityHeaders(await invoke(courtContextGet, context));
        if (request.method === 'POST') return withSecurityHeaders(await invoke(courtContextPost, context));
        return withSecurityHeaders(methodNotAllowed('GET, POST'));
      }
      if (path === '/api/rain') return withSecurityHeaders(request.method === 'POST' ? await invoke(rainPost, context) : methodNotAllowed('POST'));

      return withSecurityHeaders(new Response('Not found.', { status: 404 }));
    } catch {
      console.error('[OpenCourts API Worker] Unhandled request failure', { method: request.method, path });
      return withSecurityHeaders(Response.json({ error: 'The request could not be completed.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } }));
    }
  },
};
