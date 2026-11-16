"""Runtime/auth smoke checks only; never calls AI with an authenticated user."""
import concurrent.futures,json,pathlib,re,sys,urllib.error,urllib.request
key=re.search(r"SB_KEY='([^']+)'",pathlib.Path('web/gate.js').read_text()).group(1)
slugs=sys.argv[1:] or ['ai-feature-test','ai-test','ai','coach-account','delete-account']
def check(item):
 slug,method=item
 req=urllib.request.Request('https://jzctsfvowmuowfxaiayy.supabase.co/functions/v1/'+slug,method=method,data=b'{}' if method=='POST' else None,headers={'apikey':key,'Authorization':'Bearer '+key,'Content-Type':'application/json','User-Agent':'Mozilla/5.0'})
 try:
  with urllib.request.urlopen(req,timeout=30) as res:status=res.status;res.read()
 except urllib.error.HTTPError as error:status=error.code;error.read()
 expected={'OPTIONS':200,'GET':405,'POST':401}[method]
 assert status==expected, f'{slug} {method}: {status}, expected {expected}'
 return {'function':slug,'method':method,'status':status}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 results=list(pool.map(check,[(s,m) for s in slugs for m in ['OPTIONS','GET','POST']]))
print(json.dumps(results))
