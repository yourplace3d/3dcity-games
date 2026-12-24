"""Exercise a fresh local PHP staging copy. Never calls Google or production."""
import csv, io, json, os, subprocess, sys, time
from datetime import datetime
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
assert root.parent == Path('.cache').resolve()
private = root/'private'
assert not (private/'metrics.sqlite').exists(), 'Use a fresh staging directory'
php = os.getenv('PHP','php')
env = dict(os.environ,THREEDA_PRIVATE=str(private))
today = datetime.now(ZoneInfo('America/Los_Angeles')).date().isoformat()
origin='http://127.0.0.1:3086'
def cli(*args, data=None, success=True):
    result=subprocess.run([php,'seo/reporting/report.php',*args],text=True,input=data,
        env=env,capture_output=True)
    assert (result.returncode==0)==success, result.stderr
    return result.stdout

def post(body, host=origin):
    try:
        with urlopen(Request(origin+'/3da/reporting/count.php',data=json.dumps(body).encode(),
            headers={'Origin':host,'Content-Type':'application/json'})) as response:
            return response.status
    except HTTPError as e:
        return e.code

cli('init')
fixture=json.dumps({'rows':[{'keys':[today,'https://mindmacher.com/3da/de/berlin/'],
                            'clicks':4,'impressions':20,'position':7.5}]})
for _ in range(2): cli('fixture',today,'1',data=fixture)
cli('fixture',today,'1',data='{}',success=False)
cli('fixture',today,'1',data=fixture.replace('mindmacher.com','example.org'),success=False)
server=subprocess.Popen([php,'-S','127.0.0.1:3086','-t',str(root/'public')],env=env,
    stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.5)
    assert server.poll() is None
    valid=dict(event='view',page='en/london',source='other')
    assert post(valid)==404
    (private/'enabled').touch()
    assert post(valid,'https://example.net')==403
    for field in valid:
        assert post({**valid,field:'invalid'})==400
    assert post({**valid,'name':'private'})==400
    assert post({**valid,'page':'x'*200})==413
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),
            proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'127.0.0.1'} if os.getenv('HTTPS_PROXY') else None,
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        page=browser.new_page(viewport=dict(width=720,height=520))
        page.route('**/*.supabase.co/**',lambda r:r.fulfill(status=503))
        page.route('**/mindmacher.com/**',lambda r:r.abort())
        sent=[]
        page.on('request',lambda r:sent.append(r.post_data_json) if r.url.endswith('/count.php') else None)
        page.goto(origin+'/3da/de/berlin/',referer='https://www.google.de/')
        page.locator('.play').click()
        page.wait_for_function("window.game?.world && document.body.dataset.screen==='play'",timeout=90000)
        page.wait_for_timeout(500)
        page.evaluate("document.body.dataset.screen='start'")
        page.evaluate("document.body.dataset.screen='play'")
        page.wait_for_timeout(250)
        assert sent==[dict(event=e,page='de/berlin',source='google') for e in ('view','launch','start')],sent
        page.goto(origin+'/3da/en/london/')
        page.route('**/assets/*.js',lambda r:r.abort())
        page.locator('.play').click()
        page.wait_for_timeout(500)
        assert [x['event'] for x in sent[3:]]==['view','launch'],sent
        browser.close()
    report=cli('report',today,'1')
    rows={r['page']:r for r in csv.DictReader(io.StringIO(report))}
    b=rows['de/berlin']
    assert [b[k] for k in ('clicks','impressions','ctr_pct','google_views','google_launches','google_starts')]==['4','20','20','1','1','1'], b
    assert rows['en/london']['starts']=='0' and rows['en/london']['launches']=='1'
    print('PASS: disabled, origin, payload, import retry, successful drive, deduplication, failed load, CSV')
finally:
    server.terminate()
    server.wait()
    (private/'enabled').unlink(missing_ok=True)
