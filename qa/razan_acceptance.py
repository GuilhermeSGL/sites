"""Real browser smoke gate for the existing RAZAN Sites repo; no external side effects.
python qa/razan_acceptance.py --root . --size 390x844 --out qa-result.json
Pass --plan to enumerate cases without launching browsers.
"""
import argparse, json, re, sys, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import urlsplit
SIZES=['360x800','390x844','768x1024','1280x720','1920x1080']
MODES=['no-preference','reduce']
def discover(root):
 index=(root/'index.html').read_text(encoding='utf-8')
 paths=list(dict.fromkeys(re.findall(r's/[a-z0-9-]+/index\.html',index)))
 if not paths:raise ValueError('No official projects discovered')
 if any(not (root/p).is_file() for p in paths):raise ValueError('Referenced project missing from checkout')
 return paths
def plan(root,sizes):
 paths=discover(root)
 return [{'path':path,'size':size,'motion':mode} for size in sizes for mode in MODES for path in ['index.html']+paths]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
def run(root,cases,out):
 from playwright.sync_api import sync_playwright
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
 Thread(target=server.serve_forever,daemon=True).start()
 origin=f'http://127.0.0.1:{server.server_port}'
 results=[]
 try:
  with sync_playwright() as p:
   browser=p.chromium.launch()
   for case in cases:
    w,h=map(int,case['size'].split('x'));t=time.monotonic()
    row={**case,'status':'failed','checks':{},'errors':[],'local_http_errors':[],'blocked_external':[]}
    context=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<=768,reduced_motion=case['motion'],service_workers='block')
    try:
     def route(r):
      url=r.request.url
      if url.startswith(('data:','blob:')):r.continue_()
      elif url.startswith(origin+'/') and r.request.method in ('GET','HEAD'):r.continue_()
      else:
       row['blocked_external'].append(url[:160]);r.abort()
     context.route('**/*',route)
     page=context.new_page()
     page.set_default_timeout(12000)
     page.on('pageerror',lambda e:row['errors'].append(str(e)[:400]))
     def response(r):
      if r.url.startswith(origin+'/') and r.status>=400:row['local_http_errors'].append({'url':r.url[len(origin):][:200],'status':r.status})
     page.on('response',response)
     res=page.goto(origin+'/'+case['path'],wait_until='domcontentloaded',timeout=20000)
     row['checks']['http_200']=res is not None and res.status==200
     page.wait_for_function("document.body && (document.body.innerText.trim().length > 0 || [...document.querySelectorAll('canvas,img,video')].some(x=>{const b=x.getBoundingClientRect();return b.width>0 && b.height>0}))",timeout=10000)
     page.wait_for_timeout(500)
     actual=page.evaluate("""() => {
       const html=document.documentElement,body=document.body;
       return {title:document.title.length>0,viewport:!!document.querySelector('meta[name=viewport]'),
       reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
       overflow:Math.max(0,html.scrollWidth-innerWidth),bodyText:body.innerText.trim().length,
       noindex:(document.querySelector('meta[name=robots]')?.content||'').includes('noindex'),
       elements:document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').length}
     }""")
     row['details']=actual
     row['checks'].update({'title':actual['title'],'viewport':actual['viewport'],'reduced_motion_emulated':actual['reduced']==(case['motion']=='reduce'),'no_horizontal_overflow':actual['overflow']<=2,'demo_noindex':case['path']=='index.html' or actual['noindex'],'initial_content':actual['bodyText']>0 or actual['elements']>0})
     page.keyboard.press('Tab')
     row['details']['first_focus']=page.evaluate("document.activeElement?.tagName||''")
     if case['path']=='s/oat-ember/index.html' and case['motion']=='reduce':
      row['checks']['oat_static_fallback']=page.evaluate("document.documentElement.classList.contains('sem3d')")
      row['checks']['oat_static_no_canvas_animation']=page.evaluate("getComputedStyle(document.getElementById('ringCanvas')).display==='none'")
     row['checks']['no_uncaught_error']=not row['errors'];row['checks']['no_local_http_error']=not row['local_http_errors']
     row['status']='passed' if all(row['checks'].values()) else 'failed'
    except Exception as exc:row['errors'].append(str(exc)[:700])
    finally:
     context.close();row['duration_ms']=round((time.monotonic()-t)*1000)
     # Deduplicate/cap diagnostic arrays; never log request bodies.
     row['blocked_external']=sorted(set(row['blocked_external']))[:20]
     results.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
   browser.close()
 finally:
  server.shutdown()
  out.parent.mkdir(parents=True,exist_ok=True)
  out.write_text(json.dumps({'total':len(cases),'executed':len(results),'passed':sum(r['status']=='passed' for r in results),'results':results},indent=2,ensure_ascii=False),encoding='utf-8')
 print(f"PASS {sum(r['status']=='passed' for r in results)}/{len(cases)}",flush=True)
 return len(results)==len(cases) and all(r['status']=='passed' for r in results)
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,default=Path('.'));ap.add_argument('--size',choices=SIZES,action='append');ap.add_argument('--out',type=Path,default=Path('qa-results.json'));ap.add_argument('--plan',action='store_true');a=ap.parse_args()
 cases=plan(a.root.resolve(),a.size or SIZES)
 if a.plan:
  a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps({'total':len(cases),'cases':cases,'status':'planned_only'},indent=2));print(f'{len(cases)} cases planned');return
 if not run(a.root.resolve(),cases,a.out):sys.exit(1)
if __name__=='__main__':main()
