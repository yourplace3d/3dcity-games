"""Run with the local Vite server, Playwright, Chromium and Pillow."""
import json, os, sys, unicodedata
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),
        proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'127.0.0.1'} if os.getenv('HTTPS_PROXY') else None,
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for name,(lat,lon) in json.loads((root/'locations.json').read_text()).items():
        slug = unicodedata.normalize('NFD',name).encode('ascii','ignore').decode().lower().replace(' ','-')
        if sys.argv[1:] and slug not in sys.argv[1:]: continue
        page = browser.new_page(viewport=dict(width=1080,height=608))
        page.route('**/*.supabase.co/**',lambda r:r.fulfill(status=503))
        page.on('pageerror',lambda e: print(e))
        page.on('response',lambda r: print(r.status,r.url[:85]) if r.status>=400 and 'supabase' not in r.url else None)
        page.on('requestfailed',lambda r:print(r.failure,r.url[:80]))
        page.goto(f'http://127.0.0.1:5173/#{lat},{lon}')
        page.wait_for_function("window.game?.world && document.body.dataset.screen==='play'",timeout=90000)
        print(name,page.evaluate("game.world.centre"))
        page.evaluate("""() => {
            game.lightAt(9)
            game.director=(_,s)=>({...s,h:340,tilt:0.51,yaw:1.2})
        }""")
        page.wait_for_function("game.camera.position.y>220")
        page.wait_for_timeout(500)
        page.add_style_tag(content='body *:not(#scene):not(:has(#scene)){visibility:hidden!important}')
        shot = page.screenshot(timeout=30000)
        im = Image.open(BytesIO(shot))
        assert im.size==(1080,608), im.size
        im.save(root/'images'/(slug+'.webp'),quality=83)
        page.close()
    browser.close()
