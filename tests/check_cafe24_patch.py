"""Test the authored add-on in an independent minimal fixture, not the paid skin."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
fixture='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0} #wrap{max-width:500px;margin:auto} #header .kd-header{height:65px;display:flex;align-items:center;justify-content:space-between} #header .kd-menu-wrap {padding:0;margin:0;list-style:none;} #header nav ul{padding:0;margin:0;list-style:none;} button,a{font:inherit} img{max-width:100%} #contents{min-width:0}</style><link rel="stylesheet" href="/web/upload/masidda/masidda-enhance.css"><script src="/web/upload/masidda/masidda-enhance.js" defer></script></head><body><div id="wrap"><header id="header"><div class="kd-header"><h1 class="kd-logo"><a href="/skin-skin1/index.html"><img src="/web/upload/masidda/superwa-logo.svg" alt="legacy"></a></h1><ul class="kd-menu-wrap"><li><button type="button">메뉴</button></li><li><a id="cart-native" href="/skin-skin1/order/basket.html">장바구니</a></li></ul></div><nav class="kd-top-category"><ul>''' + ''.join(f'<li><a href="/skin-skin1/product/list.html?cate_no={n}">{t}</a></li>' for n,t in [(45,'추천'),(25,'신상품'),(24,'베스트'),(44,'핫딜특가'),(46,'제철상품')])+'''</ul></nav></header><div id="contents"><div class="titleArea"><h2>Detail</h2></div><form id="native-form"><select id="product_option_id1"><option>상품 옵션</option><option>상품 1</option></select><button id="native-buy">구매하기</button></form><div id="native-list" class="xans-product-listmain-1">Existing products</div></div></div></body></html>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    for w in [320,390,500,1366]:
        page=b.new_page(viewport={'width':w,'height':900})
        def route(r):
            path=r.request.url.split('https://fixture.test',1)[-1]
            if path.startswith('/web/upload/masidda/'):
                name=path.split('/')[-1]; f=(root/('assets' if name.endswith('.svg') else 'cafe24')/name)
                return r.fulfill(status=200,path=f,content_type='image/svg+xml' if name.endswith('.svg') else 'text/css' if name.endswith('.css') else 'application/javascript')
            if path=='/skin-skin1/masidda.html':
                return r.fulfill(content_type='text/html',body='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/web/upload/masidda/masidda-enhance.css">'+(root/'cafe24/masidda.html').read_text())
            if path.startswith('/skin-skin1/'):
                return r.fulfill(content_type='text/html',body=fixture)
            return r.abort()
        page.route('**/*',lambda r:route(r) if r.request.url.startswith('https://fixture.test') else r.abort())
        page.goto('https://fixture.test/skin-skin1/index.html')
        assert page.locator('.msd-brand-logo').count()==1
        assert page.locator('.msd-nav-entry').count()==1
        assert page.locator('#msd-home-intro').count()==1
        assert page.locator('#native-list + #msd-home-intro').count()==1
        assert page.locator('.msd-nav-entry').inner_text()=='마시따'
        assert page.locator('.msd-parent-logo').bounding_box()['y'] < page.locator('.msd-brand-logo').bounding_box()['y']
        assert page.locator('.msd-home-intro .msd-action').inner_text()=='마시따 바로가기' 
        assert page.locator('#cart-native').get_attribute('href')=='/skin-skin1/order/basket.html'
        assert page.locator('#native-list').inner_text()=='Existing products'
        assert page.locator('#product_option_id1 option').count()==2
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.locator('.msd-brand-logo').click()
        assert page.locator('.msd-brand-page').count()==1
        assert page.locator('.msd-brand-card').count()==3
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.goto('https://fixture.test/skin-skin1/product/sample/325/')
        assert page.locator('#msd-home-intro').count()==0
        assert page.locator('.titleArea h2').inner_text()=='Detail'
        assert page.locator('#native-buy').inner_text()=='구매하기'
        page.close()
        print(f'{w}px: header + brand link + catalog + option/order preservation PASS')
    b.close()
