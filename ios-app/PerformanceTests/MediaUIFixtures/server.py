"""Loopback synthetic cover/private-photo fixture; no remote requests or real credentials."""
import http.server,json,time,pathlib,threading,urllib.parse
root=pathlib.Path('/private/tmp/opencourts-media-ui');root.mkdir(exist_ok=True);lock=threading.Lock()
asset=pathlib.Path(__file__).resolve().parents[3]/'public/landing-fairfax.webp'
cfgpath=root/'config.json'
if not cfgpath.exists():cfgpath.write_text('{}')
def group(i):return dict(id='00000000-0000-4000-8000-'+str(i).zfill(12),name=['Synthetic Fairfax Tennis','Synthetic Cover Missing','Synthetic Cover Error'][i-1],publicDescription='Local public cover verification fixture.',generalLocation='Fairfax, Virginia',visibility='public',status='active')
class H(http.server.BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  cfg=json.loads(cfgpath.read_text());path=urllib.parse.urlsplit(self.path).path;start=time.time();status=200;mime='application/json';data={}
  if path=='/api/auth/me':data={'player':dict(id='synthetic-inbox-player',displayName='Fixture Player',bio='',generalLocation='Fairfax, Virginia',skillLevel='Any',discoverable=False) if cfg.get('signed_in',False) else None,'csrfToken':'synthetic-csrf','connectedProviders':[]}
  elif path=='/api/push/native/settings':status=503;data={'error':'Push disabled in synthetic fixture'}
  elif path=='/api/notifications/settings':data={'available':False,'deliveryAvailable':False}
  elif path=='/api/games/notifications':data={'notifications':[]}
  elif path=='/api/media/player/synthetic-inbox-player/visibility':
   data={'shared':cfg.get('shared',True),'hasPhoto':cfg.get('has_photo',True)};time.sleep(cfg.get('visibility_delay',0))
  elif path=='/api/media/player/synthetic-inbox-player':
   status=cfg.get('photo_status',200);mime='image/webp';data=None
   time.sleep(cfg.get('photo_delay',.1))
  elif path=='/api/media/player/synthetic-other-player':
   status=cfg.get('other_photo_status',200);mime='image/webp';data=None;time.sleep(.1)
  elif path=='/api/players':data={'players':[dict(id='synthetic-other-player',displayName='Other Fixture',generalLocation='Fairfax, Virginia',skillLevel='Any',bio='Synthetic shared photo verification')],'next':None}
  elif path=='/api/players/blocks':data={'players':[],'next':None}
  elif path=='/api/groups':data={'groups':[group(i) for i in [1,2,3]],'next':None}
  elif path.startswith('/api/groups/'):
   try:data={'group':group(int(path[-12:])),'archived':False}
   except:status=404
  elif path.startswith('/api/media/group/'):
   i=int(path[-12:]);status=cfg.get('cover_status',200) if i==1 else 404 if i==2 else 503
   mime='image/webp';data=None
   time.sleep(cfg.get('cover_delay',.1))
  elif path=='/api/courts':data={'elements':[]}
  elif path=='/api/weather':data={'periods':[],'outlook':[],'timeZone':'America/New_York'}
  elif path=='/api/weather-alerts':data={'supported':True,'alerts':[]}
  elif path=='/api/rain':data={'assessments':[]}
  elif path.startswith('/api/games'):data={'games':[],'nextCursor':None}
  else:status=404
  raw=asset.read_bytes() if data is None and status==200 else json.dumps(data or {'error':'Synthetic cover unavailable'}).encode()
  self.send_response(status);self.send_header('Content-Type',mime);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(raw)));self.end_headers()
  try:self.wfile.write(raw)
  except (BrokenPipeError,ConnectionResetError):pass
  with lock:
   with (root/'requests.jsonl').open('a') as f:f.write(json.dumps(dict(path=path,status=status,bytes=len(raw),start=start,end=time.time(),authorization=bool(self.headers.get('Authorization')),cookie=bool(self.headers.get('Cookie'))))+'\n')
 def do_POST(self):self.mutate()
 def do_DELETE(self):self.mutate()
 def mutate(self):
  path=urllib.parse.urlsplit(self.path).path
  allowed=path in ['/api/media/player/synthetic-inbox-player','/api/media/player/synthetic-inbox-player/visibility','/api/auth/logout']
  if not allowed:self.send_error(405,'Synthetic mutation not configured');return
  cfg=json.loads(cfgpath.read_text());body=self.rfile.read(int(self.headers.get('Content-Length','0')))
  if path.endswith('/visibility'):cfg['shared']=json.loads(body)['shared']
  elif self.command=='DELETE':cfg['has_photo']=False;cfg['photo_status']=404
  elif path.endswith('/logout'):cfg['signed_in']=False
  cfgpath.write_text(json.dumps(cfg));raw=b'{"ok":true}'
  self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
  with lock:
   with (root/'requests.jsonl').open('a') as f:f.write(json.dumps(dict(path=path,method=self.command,status=200,bytes=len(raw),start=time.time(),end=time.time(),authorization=bool(self.headers.get('Authorization')),cookie=False))+'\n')
http.server.ThreadingHTTPServer(('127.0.0.1',8789),H).serve_forever()
