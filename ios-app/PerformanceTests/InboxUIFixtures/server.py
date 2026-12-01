"""Loopback synthetic Inbox fixture. State/config/log live outside the repository."""
import http.server,json,time,pathlib,threading,urllib.parse
root=pathlib.Path('/private/tmp/opencourts-inbox-ui');root.mkdir(exist_ok=True); lock=threading.Lock()
config=root/'config.json'; state=root/'state.json'; log=root/'requests.jsonl'
if not config.exists():config.write_text('{}')
if not state.exists():
 rows=[]
 for i,kind in enumerate(['schedule_changed','game_invited','chat_message','group_removed','game_cancelled']):
  rows.append(dict(id='synthetic-'+str(i),kind=kind,displayName='Fixture Player',gameId='00000000-0000-4000-8000-000000000011' if i==1 else None,gameTitle='Removed Game' if i==1 else None,groupId='00000000-0000-4000-8000-000000000012' if i==3 else None,groupName='Removed Group' if i==3 else None,createdAt=(time.time()-i*600)*1000,readAt=None,archived=i==4))
 rows.append(dict(id='synthetic-expired',kind='game_invited',displayName='Expired Fixture',gameId='00000000-0000-4000-8000-000000000013',gameTitle='Expired Invitation',createdAt=(time.time()-90000)*1000,readAt=None,archived=True,reason='Invitation expired',invitationStatus='expired'))
 tmp=state.with_suffix('.tmp');tmp.write_text(json.dumps(rows));tmp.replace(state)
class H(http.server.BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):self.run_request()
 def do_POST(self):self.run_request()
 def run_request(self):
  path=urllib.parse.urlsplit(self.path).path;cfg=json.loads(config.read_text());body=self.rfile.read(int(self.headers.get('Content-Length','0')));payload=json.loads(body) if body else None
  start=time.time();status=200;data={}
  if path=='/api/auth/me':data={'player':dict(id='synthetic-inbox-player',displayName='Fixture Player',bio='',generalLocation='Fairfax, Virginia',skillLevel='Any',discoverable=False),'csrfToken':'synthetic-csrf','connectedProviders':[]}
  elif path=='/api/games/notifications':
   status=cfg.get('get_status',200);data={'notifications':json.loads(state.read_text())} if status==200 else {'error':'Synthetic Inbox unavailable'}
  elif path=='/api/games/notifications/read':
   status=503 if payload['id']==cfg.get('fail_id') else 200
   if status==200:
    with lock:
     rows=json.loads(state.read_text())
     for row in rows:
      if row['id']==payload['id']:row['readAt']=time.time()*1000
     tmp=state.with_suffix('.tmp');tmp.write_text(json.dumps(rows));tmp.replace(state)
   data={'ok':True} if status==200 else {'error':'Synthetic read failure'}
  elif path=='/api/push/native/settings':status=503;data={'error':'Push disabled in isolated fixture'}
  elif path=='/api/notifications/settings':data={'available':False,'deliveryAvailable':False}
  elif path.startswith('/api/games/00000000-0000-4000-8000-000000000011') or path.startswith('/api/groups/00000000-0000-4000-8000-000000000012'):status=cfg.get('detail_status',403);data={'error':'Current access removed'}
  elif path=='/api/courts':data={'elements':[]}
  elif path=='/api/weather':data={'periods':[],'outlook':[],'timeZone':'America/New_York'}
  elif path=='/api/weather-alerts':data={'supported':True,'alerts':[]}
  elif path=='/api/rain':data={'assessments':[]}
  elif path.startswith('/api/games'):data={'games':[],'nextCursor':None}
  elif path.startswith('/api/groups'):data={'groups':[],'nextCursor':None}
  elif path.startswith('/api/players'):data={'players':[],'nextCursor':None}
  else:status=404;data={'error':'Fixture route not configured'}
  time.sleep(cfg.get('post_delay',cfg.get('delay',0)) if self.command=='POST' and 'notifications' in path else cfg.get('delay',0) if 'notifications' in path else 0)
  raw=json.dumps(data).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(raw)));self.send_header('Cache-Control','no-store');self.end_headers()
  try:self.wfile.write(raw)
  except BrokenPipeError:pass
  with lock:
   with log.open('a') as f:f.write(json.dumps(dict(start=start,end=time.time(),method=self.command,path=path,payload=payload,status=status))+'\n')
http.server.ThreadingHTTPServer(('127.0.0.1',8787),H).serve_forever()
