"""Local preview and add-on responsive QA. External network is stubbed; not an actual Cafe24 transaction test."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, parse_qs
import json, os
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
errors=[]; layouts=[]; checks=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    for width in (320,390,520,768,1024,1366):
        page=b.new_page(viewport={'width':width,'height':900},device_scale_factor=1,has_touch=width<=520,is_mobile=width<=520)
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.fulfill(status=200,content_type='text/html',body='Stubbed external resource'))
        page.on('pageerror',lambda e:errors.append(str(e)))
        for name in ('index','masidda','superwa','recommend','new','best','deals','season','product'):
            page.goto(base+name+'.html',wait_until='domcontentloaded')
            m=page.evaluate("""()=>({vw:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth,store:document.querySelector('.store').getBoundingClientRect().width, header:document.querySelector('.header-brand-lockup')?.getBoundingClientRect().right,actions:document.querySelector('.header-actions')?.getBoundingClientRect().left})""")
            layouts.append([width,name,m])
            if m['sw']>m['vw']+2: errors.append(f'{width} {name} overflow {m}')
            if m['header'] and m['actions'] and m['header']>m['actions']+1:errors.append(f'{width} {name} logo overlaps actions {m}')
            if m['header'] is not None:
                mark=page.evaluate("""async()=>{
                    const parent=document.querySelector('.superwa-header-logo img'), main=document.querySelector('.header-masidda-logo img');
                    await Promise.all([parent.decode(),main.decode()]);
                    const s=parent.getBoundingClientRect(), m=main.getBoundingClientRect(), h=document.querySelector('header.header').getBoundingClientRect();
                    // Optical bounds of the original SUPERWA SVG (MASIDDA fills its viewBox).
                    return {left:s.left+s.width*.029-m.left,ratio:s.width*.938/m.width,gap:m.top-s.top-s.height*.8333,top:s.top+s.height*.1167-h.top,bottom:h.bottom-m.bottom,actions:document.querySelector('.header-actions').getBoundingClientRect().left-m.right};
                }""")
                if not (abs(mark['left'])<.2 and (1.11<mark['ratio']<1.15 if name=='index' else .64<mark['ratio']<.67) and 5<=mark['gap']<=8 and min(mark['top'],mark['bottom'])>=10 and mark['actions']>24):
                    errors.append(f'{width} {name} optical logo alignment {mark}')
            for href in page.locator('a[href^="./"]').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))'):
                if not (root/urlparse(href).path).exists():errors.append('broken internal link '+href)
            if name=='index':
                assert page.locator('#cartBtn').get_attribute('href').endswith('/order/basket.html')
                assert page.locator('.main-nav a[href="./masidda.html"]').count()==1
                assert page.locator('.category-icons a').count()==6
                assert page.locator('.category-icons a').nth(2).get_attribute('href').endswith('cate_no=27')
                page.locator('.search-toggle').first.click()
                assert page.locator('#searchOverlay').is_visible()
                page.keyboard.press('Escape')
                assert not page.locator('#searchOverlay').is_visible()
                page.locator('.search-toggle').first.click()
                page.locator('#searchInput').fill('엔비사과')
                page.locator('#searchForm button').click()
                page.wait_for_url('**/product/search.html?keyword=*')
                assert parse_qs(urlparse(page.url).query)['keyword']==['엔비사과']
            if name=='product':
                page.locator('.detail-bottom-buy').click()
                page.wait_for_url('**/15/category/27/display/1/')
                assert '/skin-skin1/' in page.url
        page.goto(base+'product.html?item=carrot',wait_until='domcontentloaded')
        assert page.locator('.detail-bottom-buy').inner_text()=='채소 상품 보기'
        page.locator('.detail-bottom-buy').click()
        page.wait_for_url('**/product/list_thumb.html?cate_no=28')
        checks.append(f'{width}px: 9 pages, routes, search and purchase entry')
        page.close()
    b.close()
server.shutdown()
print(json.dumps({'checks':checks,'layouts':layouts,'errors':errors},ensure_ascii=False,indent=2))
assert not errors, errors
