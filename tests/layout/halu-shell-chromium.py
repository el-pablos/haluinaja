"""Run against local Vite: python -B tests/layout/halu-shell-chromium.py http://127.0.0.1:18244 /path/to/evidence
Requires Chromium, Python websockets and Pillow; set CHROME to override the local executable.
"""
import base64
import io
import itertools
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlsplit

from PIL import Image
from websockets.sync.client import connect

base, out = sys.argv[1], Path(sys.argv[2])
assert urlsplit(base).hostname in ('127.0.0.1', 'localhost'), 'Local preview only'
out.mkdir(parents=True, exist_ok=True)


def find_chrome():
    """CHROME wins, then the usual binaries on PATH, then the known local build."""
    candidates = [os.environ.get('CHROME')]
    candidates += [shutil.which(name) for name in
                   ('chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome')]
    candidates.append('/root/.hermes/tools/chromium-1248/chrome-linux64/chrome')
    for path in candidates:
        if path and os.path.isfile(path) and os.access(path, os.X_OK):
            return path
    sys.exit('Chromium not found: set CHROME=/path/to/chrome')


chrome = find_chrome()
product = '/p/freefly-alta-8'
fixture = r'''
const item = {id:'layout-drone', productId:'freefly-alta-8', variantSelections:['Drone Saja'], quantity:1,
              shopId:'gudang-angan', addedAt:1700000000000};
if (location.pathname === '/keranjang' || location.pathname === '/checkout') {
  localStorage.setItem('haluinaja:v1', JSON.stringify({items:Array.from({length:8}, (_, i) => ({...item,id:`layout-${i}`}))}));
}
if (location.pathname === '/pesanan') {
  localStorage.setItem('haluinaja:orders:v1', JSON.stringify({orders:Array.from({length:8}, (_, i) =>
    ({id:`layout-${i}`,items:[item], total:20000000,shopName:'Gudang Angan',status:'unpaid',
      createdAt:1700000000000,updatedAt:1700000000000,paid:false}))}));
}
'''
measure = r'''(() => {
 const sel = s => document.querySelector(s);
 const round = n => Math.round(n * 100) / 100;
 const rect = e => e && Array.from(['left','top','right','bottom','width','height'], k=>round(e.getBoundingClientRect()[k]));
 const describe = e => {
   const [l,t,r,b,w,h]=rect(e), x=l+w/2, y=t+h/2;
   const hit=document.elementFromPoint(x,y);
   return {name:e.getAttribute('aria-label')||e.innerText.trim(), rect:[l,t,r,b,w,h],
     minWidth:getComputedStyle(e).minWidth, interception:hit?.closest('.honesty-banner')?'honesty-banner':hit?.tagName,
     hit:!!hit&&e.contains(hit)&&x>=0&&x<visualViewport.width&&y>=0&&y<visualViewport.height};
 };
 const find = text => [...document.querySelectorAll('main button, .app-shell button')].find(b => b.innerText.trim() === text);
 const buy = find('Beli sekarang');
 const pay = find('Checkout') || find('Bayar pakai Saldo Halu') || find('Saldo Halu kurang');
 const action = buy?.parentElement;
 const intactWords = e => {
   const text = [...e.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
   if (!text) return false;
   return [...text.textContent.matchAll(/\S+/g)].every(m => {
     const word = new Range();
     word.setStart(text, m.index);
     word.setEnd(text, m.index+m[0].length);
     return word.getClientRects().length === 1;
   });
 };
 const root = document.documentElement;
 const banner = sel('.honesty-banner');
 const shell = sel('.app-shell');
 const page = sel('.app-main > .page-enter');
 return {root:root.scrollWidth, client:root.clientWidth, body:document.body.scrollWidth, inner:innerWidth,
   viewport:[round(visualViewport.width),round(visualViewport.height),visualViewport.scale],
   cdp:null, scrollY, scrollX, mode:root.dataset.mode||'light',
   banner:rect(banner), bannerScrollHeight:banner.scrollHeight, shell:rect(shell), nav:rect(sel('.bottom-nav')), hero:rect(sel('.hero-banner-item')),
   header:rect(sel('.app-header')), actions:action&&[...action.querySelectorAll('button')].map(describe), action:rect(action),
   intactActions:action&&[...action.querySelectorAll('.btn')].every(intactWords), checkout:pay&&describe(pay),
   footer:rect(sel('main footer')), pageTranslate:page&&getComputedStyle(page).translate,
   mainScroll:sel('main').scrollWidth, controls:[...sel('.app-header').querySelectorAll('a,button')].map(describe),
   navControls:[...sel('.bottom-nav').querySelectorAll('a,button')].map(describe),
   inlandOverflow:[...sel('main').querySelectorAll('*')].filter(e=>{
     const r=e.getBoundingClientRect(); return r.width && !e.closest('svg,.sr-only') &&
       (r.right>shell.getBoundingClientRect().right+1||r.left<shell.getBoundingClientRect().left-1) &&
       ![...ancestors(e)].some(a=>['auto','scroll','hidden','clip'].includes(getComputedStyle(a).overflowX));
   }).slice(0,12).map(e=>[e.localName,e.className,rect(e)])};
 function* ancestors(e) {for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement) yield p;}
})()'''

with tempfile.TemporaryDirectory(prefix='halu-layout-shell-', dir=out) as profile:
    with subprocess.Popen([chrome, '--headless', '--no-sandbox', '--disable-dev-shm-usage',
                           '--disable-background-networking', '--remote-debugging-port=0',
                           f'--user-data-dir={profile}', 'about:blank'],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) as browser:
        try:
            endpoint = Path(profile) / 'DevToolsActivePort'
            for _ in range(100):
                if endpoint.exists():
                    break
                if browser.poll() is not None:
                    raise RuntimeError('Chromium exited')
                time.sleep(.05)
            port, socket = endpoint.read_text().splitlines()
            with connect(f'ws://127.0.0.1:{port}{socket}', max_size=24_000_000) as ws:
                msg_ids = itertools.count(1)

                def cdp(method, session=None, **params):
                    seq = next(msg_ids)
                    request = dict(id=seq, method=method, params=params)
                    if session:
                        request['sessionId'] = session
                    ws.send(json.dumps(request))
                    while True:
                        reply = json.loads(ws.recv(timeout=25))
                        if reply.get('id') == seq:
                            if 'error' in reply:
                                raise RuntimeError(reply['error'])
                            return reply.get('result', {})

                version = cdp('Browser.getVersion')['product']
                routes = (product, '/keranjang', '/pesanan')
                cases = [(w, h, mode, route, {}) for w, h in ((320,844), (390,844), (768,1024), (1280,900))
                         for mode in ('light','dark') for route in routes]
                cases += [(390,844,'dark',route,{'top':24,'bottom':34,'left':14,'right':6}) for route in routes]
                cases += [(390,844,'dark','/checkout',{'top':24,'bottom':34,'left':14,'right':6})]
                cases += [(w,h,'light','/',{}) for w,h in ((390,844),(1280,900))]  # home hero gradient
                report = []
                for w,h,mode,route,insets in cases:
                    ctx = cdp('Target.createBrowserContext')['browserContextId']
                    try:
                        target = cdp('Target.createTarget', url='about:blank', browserContextId=ctx)['targetId']
                        sid = cdp('Target.attachToTarget', targetId=target, flatten=True)['sessionId']

                        def call(method, **params):
                            return cdp(method, sid, **params)

                        def evaluate(source, await_promise=False):
                            r = call('Runtime.evaluate', expression=source, awaitPromise=await_promise, returnByValue=True)
                            if 'exceptionDetails' in r:
                                raise RuntimeError(r['exceptionDetails'])
                            return r['result'].get('value')

                        hook = f"localStorage.setItem('haluinaja:appearance:v1', JSON.stringify({{theme:'taro',mode:'{mode}'}}));"
                        call('Page.enable')
                        call('Network.enable')
                        call('Network.setCacheDisabled', cacheDisabled=True)
                        call('Network.setBypassServiceWorker', bypass=True)
                        call('Page.addScriptToEvaluateOnNewDocument', source=hook+fixture)
                        mobile = w < 1024
                        call('Emulation.setDeviceMetricsOverride', width=w, height=h, deviceScaleFactor=1, mobile=mobile,
                             screenWidth=w, screenHeight=h)
                        call('Emulation.setTouchEmulationEnabled', enabled=mobile)
                        if insets:
                            call('Emulation.setSafeAreaInsetsOverride', insets=insets)
                        page = call('Page.navigate', url=base+route)
                        assert not page.get('errorText'), page
                        for _ in range(100):
                            if evaluate("!!document.querySelector('.bottom-nav')"):
                                break
                            time.sleep(.08)
                        evaluate('document.fonts.ready.then(()=>true)', True)
                        time.sleep(.55)  # Default motion, after page-enter ends.
                        tag = f"{route.strip('/').replace('/', '-') or 'home'}-{w}-{mode}" + ('-safe' if insets else '')
                        failures = []
                        row = {'case':tag, 'requested':[w,h], 'insets':insets}
                        for end in (False, True):
                            if end:
                                evaluate("scrollTo({top:document.documentElement.scrollHeight,left:0,behavior:'instant'})")
                                time.sleep(.08)
                            g = evaluate(measure)
                            metrics = call('Page.getLayoutMetrics')
                            g['cdp'] = [metrics['cssLayoutViewport']['clientWidth'],metrics['cssVisualViewport']['clientWidth']]
                            step = 'end' if end else 'start'
                            row[step] = g
                            def check(condition, problem):
                                if not condition:
                                    failures.append(f'{step}:{problem}')
                            check(g['mode']==mode, 'mode')
                            client = g['client']  # Desktop Chromium's 6px scrollbar is not overflow.
                            check(g['root']==client==g['body']==g['viewport'][0] and
                                  g['cdp']==[client,client] and g['inner']==w and
                                  (client==w or (not mobile and client==w-6)) and
                                  g['viewport'][2]==1 and not g['scrollX'],
                                  f"widths={g['root']}/{g['client']}/{g['body']}/{g['inner']}/{g['viewport'][0]}/{g['cdp']}")
                            check(g['mainScroll'] <= g['shell'][4]+1 and not g['inlandOverflow'], 'main content overflow')
                            check(len(g['controls'])==3 and all(c['hit'] for c in g['controls']),
                                  f"header={[(c['hit'],c.get('interception')) for c in g['controls']]}")
                            check(g['banner'][3] <= g['header'][1]+.02 and g['bannerScrollHeight']<=g['banner'][5]+.02,
                                  'banner overlaps header or clips text')
                            check(g['controls'][1]['name']=='Keranjang' and g['controls'][2]['name']=='Chat', 'header names')
                            check(all(c['rect'][5]>=44 and c['rect'][4]>=44 for c in g['controls']), 'header target <44px')
                            check(len(g['navControls'])==4 and all(c['hit'] for c in g['navControls']), 'nav hit')
                            check(abs(g['nav'][3]-h)<1 and abs(g['nav'][0]-g['shell'][0])<1 and
                                  abs(g['nav'][2]-g['shell'][2])<1, 'nav framing')
                            if route == product:
                                check(bool(g.get('actions')) and all(c['hit'] and c['rect'][5]>=44 and c['rect'][4]>=44 and
                                      c['rect'][0]>=g['shell'][0] and c['rect'][2]<=g['shell'][2] for c in g['actions']),
                                      f"product actions={[(c['name'],c['hit']) for c in g.get('actions',[])]}")
                                check([c['name'] for c in g.get('actions', [])] in
                                      (['Chat', 'Favorit', 'Masukkan keranjang', 'Beli sekarang'],
                                       ['Chat toko', 'Favorit', 'Masukkan keranjang', 'Beli sekarang']), 'action names')
                                check(g.get('intactActions'), 'action text breaks mid-word')
                                check(bool(g.get('action')) and abs(g['action'][3]-g['nav'][1])<1, 'dock gap/overlap')
                                if end:
                                    check(g['scrollY']>0, 'product did not scroll')
                                    check(bool(g.get('footer')) and bool(g.get('action')) and g['footer'][3]<=g['action'][1]+1,
                                          'footer under dock')

                            if insets:
                                check(g['controls'][0]['rect'][1]>=insets['top'] and g['shell'][0]>=insets['left'] and
                                      g['shell'][2]<=w-insets['right'], 'safe top/sides')
                                check(all(c['rect'][3]<=h-insets['bottom'] for c in g['navControls']), 'safe bottom')
                            if route == '/' and not end:
                                # The purple gradient must really paint behind the white hero text:
                                # a z-index:-1 layer can disappear behind the page background.
                                png = base64.b64decode(call('Page.captureScreenshot', format='png', captureBeyondViewport=False)['data'])
                                (out / f'{tag}-{step}.png').write_bytes(png)
                                hero = g.get('hero')
                                if not isinstance(hero, list) or len(hero) < 2:
                                    failures.append('hero banner missing')
                                else:
                                    x, y = round(hero[0] + 12), round(hero[1] + 5)
                                    rgb = Image.open(io.BytesIO(png)).convert('RGB').getpixel((x, y))
                                    luminance = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255
                                    if luminance > 0.5:
                                        failures.append(f'hero gradient not painted behind text: pixel {rgb} at {(x, y)}')
                            if end or (route==product and w==390):
                                png = call('Page.captureScreenshot', format='png', captureBeyondViewport=False)['data']
                                (out/f'{tag}-{step}.png').write_bytes(base64.b64decode(png))
                        if route in ('/keranjang', '/checkout'):
                            # Checkout may be sticky or in flow; it must clear the dock when reached.
                            evaluate("[...document.querySelectorAll('main button')].find(b => "
                                     "['Checkout','Bayar pakai Saldo Halu','Saldo Halu kurang'].includes(b.innerText.trim()))"
                                     "?.scrollIntoView({block:'center',behavior:'instant'})")
                            pay = evaluate(measure).get('checkout')
                            if not pay or not pay['hit'] or pay['rect'][3]>g['nav'][1]+1:
                                failures.append(f'checkout not reachable above nav: {pay}')
                        row['failures'] = failures
                        report.append(row)
                        print(f"{'FAIL' if failures else 'PASS'} {tag} widths(root/client/visual)="
                              f"{g['root']}/{g['client']}/{g['viewport'][0]} scroll={g['scrollY']} "
                              f"header={''.join('Y' if c['hit'] else 'N' for c in g['controls'])} "
                              f"{' | '.join(failures)}", flush=True)
                    finally:
                        cdp('Target.disposeBrowserContext', browserContextId=ctx)
                bad = sum(bool(r['failures']) for r in report)
                (out/'results.json').write_text(json.dumps({'engine':version,'url':base,'cases':report}, indent=2))
                print(f'{version}: {len(report)-bad}/{len(report)} scenarios pass, {bad} fail')
        finally:
            browser.terminate()
            try:
                browser.wait(10)
            except subprocess.TimeoutExpired:
                browser.kill()
                browser.wait()
sys.exit(bool(bad))
