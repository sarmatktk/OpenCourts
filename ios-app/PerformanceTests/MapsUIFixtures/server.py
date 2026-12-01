"""Read-only loopback Maps fixture; synthetic state and logs stay in /private/tmp."""
import http.server,json,time,pathlib,threading,urllib.parse
root=pathlib.Path('/private/tmp/opencourts-maps-ui');root.mkdir(exist_ok=True);lock=threading.Lock();active=0
cfgpath=root/'config.json'
if not cfgpath.exists():cfgpath.write_text('{"count":2,"page_size":2,"run":"baseline-small"}')
def gid(i):return '00000000-0000-4000-8000-'+str(i).zfill(12)
def game(i):
 return dict(id=gid(i),title='Synthetic Map Game '+str(i),court=dict(id='court-'+str(i),name='Synthetic Court '+str(i),lat=38.84+i*.015,lon=-77.30+i*.01,access='public'),startsAt='2026-12-10T15:00:00Z',endsAt='2026-12-10T16:00:00Z',timeZone='America/New_York',format='doubles',capacity=4,playerCount=2,skillPreference='Any',status='open',visibility='public',organizer={'displayName':'Fixture Organizer'})
class H(http.server.BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  global active
  cfg=json.loads(cfgpath.read_text());u=urllib.parse.urlsplit(self.path);path=u.path;q=urllib.parse.parse_qs(u.query);start=time.time();status=200;data={};detail=False;peak=0
  if path=='/api/auth/me':data={'player':dict(id='synthetic-inbox-player',displayName='Fixture Player',bio='',generalLocation='Fairfax, Virginia',skillLevel='Any',discoverable=False),'connectedProviders':[],'csrfToken':'synthetic-csrf'}
  elif path=='/api/push/native/settings':status=503;data={'error':'Push disabled in synthetic fixture'}
  elif path=='/api/games/notifications':data={'notifications':[]}
  elif path in ['/api/games/mine','/api/games','/api/games/feed']:
   page=int(q.get('cursor',['0'])[0]);size=cfg.get('page_size',3);n=cfg.get('count',6);ids=range(page*size+1,min((page+1)*size,n)+1);nxt=str(page+1) if (page+1)*size<n else None
   if cfg.get('repeat_cursor') and page>0:nxt=str(page)
   if cfg.get('page2fail') and page>0:status=503;data={'error':'Synthetic page two failure'}
   elif path=='/api/games/mine':
    view=q.get('view',['upcoming'])[0];data={'games':[dict(id=gid(i),title='Synthetic Map Game '+str(i),starts_at=1796914800000,time_zone='America/New_York',court_name='Synthetic Court '+str(i),status='open',request_status='pending' if view=='requests' else 'approved',isOrganizer=i==1 and view=='upcoming',section=view,waitlistStatus='offered' if view=='waitlisted' and i==1 else 'waiting' if view=='waitlisted' else None,position=i) for i in ids],'nextCursor':nxt}
   else:data={'games':[game(i) for i in ids],'nextCursor':nxt}
   time.sleep(cfg.get('page_delay',.1))
  elif path.startswith('/api/games/'):
   try:i=int(path.split('/')[-1][-12:]);data={'game':game(i)};detail=True
   except ValueError:status=404;data={'error':'Fixture route missing'}
   if detail:
    with lock:active+=1;peak=active
    time.sleep(cfg.get('detail_delay',.4))
    if str(i)==str(cfg.get('detail_failure_id')):status=cfg.get('detail_failure_status',403);data={'error':'Synthetic detail access removed'}
    with lock:active-=1
  elif path=='/api/courts':data={'elements':[]}
  elif path=='/api/weather':data={'periods':[],'outlook':[],'timeZone':'America/New_York'}
  elif path=='/api/weather-alerts':data={'supported':True,'alerts':[]}
  elif path=='/api/rain':data={'assessments':[]}
  elif path.startswith('/api/groups'):data={'groups':[],'nextCursor':None}
  else:status=404;data={'error':'Fixture route missing'}
  raw=json.dumps(data).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(raw)));self.end_headers()
  try:self.wfile.write(raw)
  except BrokenPipeError:pass
  with lock:
   with (root/'requests.jsonl').open('a') as f:f.write(json.dumps(dict(run=cfg.get('run'),path=path,query=q,start=start,end=time.time(),status=status,detail=detail,concurrency=peak))+'\n')
 def do_POST(self):self.send_error(405,'Read-only synthetic fixture')
http.server.ThreadingHTTPServer(('127.0.0.1',8788),H).serve_forever()
