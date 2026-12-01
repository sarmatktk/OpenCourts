"""Loopback synthetic group/game action fixture. State/config/log live outside the repository."""
import http.server,json,time,pathlib,threading,urllib.parse
root=pathlib.Path('/private/tmp/opencourts-actions-ui');root.mkdir(exist_ok=True); lock=threading.Lock()
config=root/'config.json'; state=root/'state.json'; log=root/'requests.jsonl'
if not config.exists():config.write_text('{}')
if not state.exists():state.write_text(json.dumps([dict(id='request-'+str(i),displayName='Synthetic Applicant '+str(i),role='member',updatedAt=1000+i) for i in range(1,21)]))
gid='00000000-0000-4000-8000-000000000012'
group=dict(id=gid,name='Synthetic Action Group',publicDescription='Local action timing fixture',generalLocation='Fairfax, Virginia',visibility='private',membershipStatus='active',role='owner',status='active')
gameid='00000000-0000-4000-8000-000000000021'
game=dict(id=gameid,title='Synthetic Action Game',court={'id':'synthetic-court','name':'Synthetic Court','lat':38.85,'lon':-77.3,'access':'public'},startsAt='2026-12-15T17:00:00Z',endsAt='2026-12-15T19:00:00Z',timeZone='America/New_York',format='doubles',capacity=20,playerCount=2,courtCount=1,skillPreference='any',status='scheduled',visibility='public',joined=True,isOrganizer=True,organizer={'id':'synthetic-inbox-player','displayName':'Fixture Player'},organizerPlaying=True)
participation=dict(isOrganizer=True,isGameOrganizer=True,canManageGuests=True,joined=True,requestStatus=None,joinPolicy='approval',isGroupMember=True,version=1,availablePlaces=18,waitlist=None)
class H(http.server.BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):self.run_request()
 def do_POST(self):self.run_request()
 def run_request(self):
  path=urllib.parse.urlsplit(self.path).path;cfg=json.loads(config.read_text());body=self.rfile.read(int(self.headers.get('Content-Length','0')));payload=json.loads(body) if body else None
  start=time.time();status=200;data={};current_game=dict(game,visibility='group',groupId=gid,groupName=group['name']) if cfg.get('group_game') else game
  if cfg.get('game_cancelled'):current_game=dict(current_game,status='cancelled')
  if path=='/api/auth/me':data={'player':dict(id='synthetic-inbox-player',displayName='Fixture Player',bio='',generalLocation='Fairfax, Virginia',skillLevel='Any',discoverable=False),'csrfToken':'synthetic-csrf','connectedProviders':[]}
  elif path=='/api/games/'+gameid:data={'game':current_game}
  elif path=='/api/games/'+gameid+'/participation':data=dict(participation,isOrganizer=not cfg.get('game_revoke'),canManageGuests=not cfg.get('game_revoke'))
  elif path=='/api/games/'+gameid+'/participants':data={'players':[{'id':'synthetic-inbox-player','displayName':'Fixture Player','guestCount':0}]}
  elif path=='/api/games/'+gameid+'/requests':data={'players':[] if (root/'game-approved').exists() else [{'id':'game-applicant','displayName':'Synthetic Game Applicant','requestedAt':1001}]}
  elif path=='/api/games/'+gameid+'/waitlist':data={'players':[]}
  elif path=='/api/games/'+gameid+'/guests':data={'own':{'confirmed':0,'requested':None,'status':None},'requests':[] if (root/'guest-decided').exists() else [{'playerId':'guest-applicant','displayName':'Synthetic Guest Applicant','guestCount':1,'requestedAt':1002}],'canAddGuestsDirectly':True}
  elif self.command=='POST' and path.startswith('/api/games/'+gameid+'/'):
   status=cfg.get('game_post_status',200);data={'ok':True} if status==200 else {'error':cfg.get('game_post_error','Synthetic game action failed')}
   if status==200:
    (root/'game-mutated').write_text('synthetic')
    if path.endswith('/approve'):(root/'game-approved').write_text('synthetic')
    if path.endswith(('/approve-guests','/reject-guests')):(root/'guest-decided').write_text('synthetic')
   if cfg.get('malformed_ack'):data={}
   if cfg.get('negative_ack'):data={'ok':False}
  elif path.startswith('/api/games') and path.endswith('/chat'):status=403;data={'error':'Synthetic chat disabled'}
  elif path in ['/api/games/feed','/api/games','/api/games/mine']:data={'games':[current_game],'nextCursor':None}
  elif path=='/api/games/notifications':data={'notifications':[]}
  elif path in ['/api/groups/mine','/api/groups']:data={'groups':[group],'next':None}
  elif path=='/api/groups/'+gid:data={'group':group,'membership':{'status':'active','role':'owner'},'content':{'description':'Synthetic member content','skillPreference':'any','version':1},'discussionCount':0,'archived':False}
  elif path=='/api/groups/'+gid+'/requests':data={'players':json.loads(state.read_text()),'limitedTo':200}
  elif path in ['/api/groups/'+gid+'/approve','/api/groups/'+gid+'/reject']:
   status=cfg.get('post_status',200)
   if status==200:
    with lock:
     rows=json.loads(state.read_text());rows=[r for r in rows if r['id']!=payload['playerId']];tmp=state.with_suffix('.tmp');tmp.write_text(json.dumps(rows));tmp.replace(state)
   data={'ok':True} if status==200 else {'error':'Synthetic decision failure'}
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
  time.sleep(cfg.get('post_delay',5) if self.command=='POST' else cfg.get('read_delay',0.15) if path.startswith(('/api/groups/'+gid,'/api/games/'+gameid)) else 0)
  if path=='/api/groups/'+gid+'/requests' and cfg.get('queue_status'):status=cfg['queue_status'];data={'error':'Synthetic queue unavailable'}
  if path=='/api/groups/'+gid and cfg.get('revoke_after_post') and (root/'mutated').exists():status=403;data={'error':'Synthetic access removed'}
  if self.command=='POST' and path.endswith(('/approve','/reject')):
   (root/'mutated').write_text('synthetic')
   if cfg.get('malformed_ack'):data={}
   if cfg.get('negative_ack'):data={'ok':False}
  if path=='/api/games/'+gameid+'/participants' and cfg.get('game_readback_status') and (root/'game-mutated').exists():status=cfg['game_readback_status'];data={'error':'Synthetic readback unavailable'}
  raw=json.dumps(data).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(raw)));self.send_header('Cache-Control','no-store');self.end_headers()
  try:self.wfile.write(raw)
  except BrokenPipeError:pass
  with lock:
   with log.open('a') as f:f.write(json.dumps(dict(start=start,end=time.time(),method=self.command,path=path,payload=payload,status=status,responseBytes=len(raw),requestBytes=len(body)))+'\n')
if __name__ == '__main__':
 http.server.ThreadingHTTPServer(('127.0.0.1',8787),H).serve_forever()
