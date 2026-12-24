"""Follow game routes in a local preview. Optional arguments are city slugs."""
import os, sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright

base = 'http://127.0.0.1:3000/3da/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),
        proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'127.0.0.1'} if os.getenv('HTTPS_PROXY') else None,
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    failures=[]
    Path('.cache').mkdir(exist_ok=True)
    known=json.loads(Path('seo/routes.json').read_text())
    if set(sys.argv[1:])-known.keys(): raise ValueError('Unknown route')
    for slug,points in known.items():
        if sys.argv[1:] and slug not in sys.argv[1:]: continue
        page=browser.new_page(viewport=dict(width=560,height=390))
        page.route('**/*.supabase.co/**',lambda r:r.fulfill(status=503))
        page.add_init_script("window.starts=[];addEventListener('3da:guide-start',e=>starts.push(e.detail))")
        try:
            page.goto(base+'en/'+slug+'/')
            page.locator('.play').click()
            page.wait_for_function("window.starts.length && window.game?.world && document.body.dataset.screen==='play'",timeout=90000)
            if page.evaluate('starts') != [dict(city=slug,language='en')]: raise ValueError('Invalid start event')
            page.evaluate("document.querySelector('#btn-menu').click()")
            result=page.evaluate(Path('seo/drive.js').read_text(),points)
            Path('.cache/'+slug+'.trace').write_text(json.dumps(result))
            result.pop('trace')
            print(slug,result,flush=True)
            if 'failed' in result: failures.append(slug)
        except Exception as e:
            print(slug,e,flush=True)
            failures.append(slug)
        finally: page.close()
    browser.close()
    if failures: raise SystemExit('Failed '+', '.join(failures))
