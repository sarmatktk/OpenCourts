"""Loopback-only chat/discussion fixtures. Never forwards to a remote service."""
import importlib.util
import json
import pathlib
import threading
import time
import urllib.parse
import uuid

spec = importlib.util.spec_from_file_location('actions', pathlib.Path(__file__).parents[1] / 'ActionsUIFixtures/server.py')
actions = importlib.util.module_from_spec(spec)
spec.loader.exec_module(actions)
root = pathlib.Path('/private/tmp/opencourts-conversations-ui')
root.mkdir(exist_ok=True)
config = root / 'config.json'
if not config.exists():
    config.write_text('{}')
lock = threading.Lock()
actor = 'synthetic-inbox-player'
room = actions.gameid
messages = []
attempts = {}
read_through = 0

def content(i, reply=False):
    return dict(id=str(uuid.UUID(int=(10000 if reply else 1000) + i)), authorId=f'synthetic-author-{i}',
                displayName=f'Fixture Player {i}', authorRole='member', body=f'Synthetic {"reply" if reply else "discussion"} {i}',
                title=None if reply else f'Discussion {i}', createdAt=1796000000000 + i * 1000,
                updatedAt=1796000000000 + i * 1000, version=1, likes=0, liked=0,
                locked=0, muted=0, commentCount=55)

class H(actions.H):
    def run_request(self):
        global read_through
        parts = urllib.parse.urlsplit(self.path)
        path = parts.path
        if '/chat' not in path and not path.startswith('/api/discussions/'):
            return super().run_request()
        cfg = json.loads(config.read_text())
        query = urllib.parse.parse_qs(parts.query)
        body = self.rfile.read(int(self.headers.get('Content-Length', '0')))
        payload = json.loads(body) if body else None
        start = time.time()
        status = 200
        data = {}
        delay = cfg.get('read_delay', 0.4)
        if '/chat' in path:
            if self.command == 'POST' and path.endswith('/read'):
                read_through = max(read_through, payload['throughSeq'])
                data = {'ok': True}
            elif self.command == 'POST' and path.endswith('/mute'):
                data = {'ok': True}
            elif self.command == 'POST':
                delay = cfg.get('post_delay', 5)
                status = cfg.get('post_status', 201)
                if status < 300:
                    with lock:
                        key = payload['clientId']
                        if key not in attempts:
                            seq = len(messages) + 1
                            attempts[key] = dict(id=str(uuid.UUID(int=20000 + seq)), seq=seq, kind='message',
                                                 authorId=actor, displayName='Fixture Player', body=payload['body'],
                                                 createdAt=time.time()*1000, hiddenAt=None)
                            messages.append(attempts[key])
                        data = {k: attempts[key][k] for k in ('id', 'seq')}
                    if cfg.get('malformed_ack'): data = {}
                    if cfg.get('lost_ack'): status = 503; data = {'error': 'Synthetic acknowledgement lost after save'}
                else:
                    data = {'error': 'Synthetic moderation rejection' if status == 422 else 'Synthetic send unavailable'}
            else:
                state = query.get('state') == ['1']
                with lock: rows = list(messages)
                if 'before' in query: rows = [m for m in rows if m['seq'] < int(query['before'][0])]
                data = dict(available=True, expired=False, canSend=not cfg.get('read_only', False),
                            expiresAt=1893456000000, closesAt=cfg.get('closes_at', 1893456000000), series=False,
                            roomId=cfg.get('room', room), viewerId=actor, muted=False, unread=0,
                            messages=[] if state else rows[-50:], hasOlder=False,
                            audience=[] if state else [dict(id=actor, displayName='Fixture Player', role='organizer')])
                if rows and cfg.get('readback_delay'): delay = cfg['readback_delay']
                if rows and cfg.get('readback_status'): status = cfg['readback_status']; data = {'error':'Synthetic history unavailable'}
            if cfg.get('chat_status'): status = cfg['chat_status']; data = {'error':'Synthetic access removed'}
        else:
            reply = len(path.strip('/').split('/')) > 3
            size = cfg.get('reply_count', 55) if reply else cfg.get('post_count', 25)
            items = [content(i, reply) for i in range(1, size + 1)]
            if not reply: items.reverse()
            offset = int(query.get('before', ['0'])[0])
            limit = 50 if reply else 20
            # Replies arrive newest page first, ordered ascending within a page.
            ordered = list(reversed(items)) if reply else items
            page = ordered[offset:offset+limit]
            if reply: page.reverse()
            data = dict(available=not cfg.get('unavailable', False), total=size, viewerId=actor, canManage=True,
                        next=str(offset+limit) if offset+limit<size else None)
            if reply: data.update(post=content(25), comments=page)
            else: data['posts'] = page
            status = cfg.get('discussion_status', 200)
            if status != 200: data = {'error':'Synthetic discussion unavailable'}
        time.sleep(delay)
        raw = json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        try: self.wfile.write(raw)
        except (BrokenPipeError, ConnectionResetError): pass
        with lock:
            with (root / 'requests.jsonl').open('a') as stream:
                stream.write(json.dumps(dict(start=start, end=time.time(), method=self.command, path=path,
                                            query=query, payload=payload, status=status,
                                            responseBytes=len(raw), requestBytes=len(body)))+'\n')

if __name__ == '__main__':
    actions.http.server.ThreadingHTTPServer(('127.0.0.1', 8788), H).serve_forever()
