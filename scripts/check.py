# Link, JSON-LD and em dash check over a static export: python3 scripts/check.py static
import os,re,json,sys,urllib.parse
root=sys.argv[1]; bad=0; ld=0; em=0
for dp,_,fs in os.walk(root):
  for f in fs:
    if not f.endswith('.html'): continue
    p=os.path.join(dp,f); s=open(p,encoding='utf-8').read()
    if '—' in s: em+=1; print('EMDASH',p)
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
      try: json.loads(m); ld+=1
      except Exception as e: print('BADLD',p,e)
    for u in re.findall(r'(?:href|src)="([^"]+)"',s)+[x.split()[0] for ss in re.findall(r'srcset="([^"]+)"',s) for x in ss.split(',')]:
      u=u.replace('https://delhirealestatedevelopers.in','')
      if not u.startswith('/') or u.startswith('//'): continue
      u=urllib.parse.unquote(u.split('#')[0].split('?')[0])
      t=os.path.join(root,u.lstrip('/'))
      if not (os.path.isfile(t) or os.path.isfile(os.path.join(t,'index.html')) or os.path.isfile(t+'.html')):
        bad+=1; print('BROKEN',p,u)
print('broken',bad,'ld',ld,'emdash files',em)
