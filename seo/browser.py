"""Local build smoke checks. Pass --drive for seven real map starts."""
import os, sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright

base = 'http://127.0.0.1:3000/3da/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),
        proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'127.0.0.1'} if os.getenv('HTTPS_PROXY') else None,
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    urls = sorted(p.parent.relative_to('dist').as_posix()+'/' for p in Path('dist').glob('*/*/index.html'))
    assert len(urls)==3*len(json.loads(Path('seo/locations.json').read_text()))
    for width in [320,390,1280]:
        page = browser.new_page(viewport=dict(width=width,height=820))
        for url in urls:
            assert page.goto(base+url).ok
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth && document.images[0].naturalWidth === 1080'), url
            if url=='de/dresden/':
                page.screenshot(path=f'.cache/guide-{width}.png',full_page=True)
        page.close()
        print(width,len(urls),'passed')
    if '--drive' in sys.argv:
        for i,slug in enumerate(sorted(set(u.split('/')[1] for u in urls))):
            lang = ['de','en','pt-br'][i%3]
            page = browser.new_page(viewport=dict(width=750,height=520))
            page.route('**/*.supabase.co/**',lambda r:r.fulfill(status=503))
            page.add_init_script("window.starts=[];addEventListener('3da:guide-start',e=>starts.push(e.detail))")
            page.on('pageerror',lambda e: print(e))
            page.goto(base+lang+'/'+slug+'/')
            page.locator('.play').click()
            page.wait_for_function("window.starts.length && window.game?.world && document.body.dataset.screen==='play'",timeout=90000)
            assert page.evaluate('starts')==[dict(city=slug,language=lang)]
            assert page.evaluate("""() => {
                const [lat,lon]=location.hash.slice(1).split(',').map(Number)
                const c=game.world.centre
                return Math.hypot(lat-c.lat,lon-c.lon)<0.02
            }""")
            print(slug,lang,'play')
            page.close()
    browser.close()
