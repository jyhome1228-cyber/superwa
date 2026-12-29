"""Responsive promo rail UI checks; all external network is stubbed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os
root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server = ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    for width in (320,390,430,768,950,951,1024,1366,1440):
        page=browser.new_page(viewport={'width':width,'height':900},is_mobile=width<=520,has_touch=width<=520)
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.fulfill(status=200,content_type='text/html',body='External stub'))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        for name in ('index','masidda','product'):
            page.goto(base+name+'.html',wait_until='domcontentloaded')
            assert page.locator('.promo-carousel').count()==2
            assert page.locator('.promo-slide').count()==4
            assert page.locator('.promo-slide.is-active').count()==2
            show_mobile=name in ('index','masidda') and width<=950
            show_rail=width>950 or show_mobile
            assert page.locator('[data-promotions]').is_visible()==show_rail
            assert page.locator('[data-mobile-promotions] [data-promotions]').count()==int(show_mobile)
            assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+2')
            if show_rail:
                for group in page.locator('.promo-carousel').all():
                    assert group.locator('.promo-slide.is-active').get_attribute('aria-hidden')=='false'
                    group.locator('.promo-dot').nth(1).click()
                    assert group.locator('.promo-slide').nth(1).get_attribute('aria-hidden')=='false'
                    assert group.locator('.promo-slide').nth(0).get_attribute('tabindex')=='-1'
                    group.locator('.promo-dot').nth(0).click()
                    assert group.locator('.promo-slide').nth(0).get_attribute('aria-hidden')=='false'
                    assert group.locator('button').count()==2
                    assert group.locator('.promo-dot span').first.bounding_box()['width']<=6
                    assert group.evaluate('(el)=>el.clientWidth>100 && el.clientHeight>100')
                if width>950:
                    page.mouse.move(50,60)
                    assert page.locator('.pointer-mark').is_visible()
                    assert 'url(' not in page.locator('body').evaluate('(e)=>getComputedStyle(e).cursor')
                if width<=520:
                    assert page.locator('.pointer-mark').is_hidden()
                    assert 'masidda-cursor' not in page.locator('body').evaluate('(e)=>getComputedStyle(e).cursor')
            assert not errors,errors
        print(f'{width}px: 4 banners, manual pagination, pause, responsive layout OK')
        page.close()
    page=browser.new_page(viewport={'width':1366,'height':950})
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'masidda.html',wait_until='domcontentloaded')
    page.mouse.move(10,10)
    page.wait_for_timeout(7700)
    assert page.locator('.promo-carousel-fruit .promo-slide').nth(1).get_attribute('aria-hidden')=='false'
    assert page.locator('.promo-carousel-benefit .promo-slide').nth(1).get_attribute('aria-hidden')=='false'
    page.locator('.promo-carousel-fruit').hover()
    page.wait_for_timeout(6500)
    assert page.locator('.promo-carousel-fruit .promo-slide').nth(1).get_attribute('aria-hidden')=='false'
    page.set_viewport_size({'width':390,'height':900})
    assert page.locator('[data-mobile-promotions] [data-promotions]').count()==1
    page.emulate_media(reduced_motion='reduce')
    assert page.locator('.promo-pause').count()==0
    print('Autoplay, hover pause, desktop-to-mobile relocation, reduced motion OK')
    browser.close()
server.shutdown()
