"""Summarize isolated fixture run windows; list and map labels must stay distinct."""
import json,sys
rows=[json.loads(line) for line in open(sys.argv[1] if len(sys.argv)>1 else '/private/tmp/opencourts-maps-ui/requests.jsonl')]
for run in sorted({row['run'] for row in rows}):
 selected=[row for row in rows if row['run']==run and (row['path'] in ['/api/games/mine','/api/games','/api/games/feed'] or row['detail'])]
 if selected:
  print(json.dumps(dict(run=run,pages=sum(not row['detail'] for row in selected),details=sum(row['detail'] for row in selected),peakDetailConcurrency=max(row['concurrency'] for row in selected),serverChainSeconds=round(max(row['end'] for row in selected)-min(row['start'] for row in selected),3),detailIDs=[row['path'].split('/')[-1] for row in selected if row['detail']],statuses=[row['status'] for row in selected])))
