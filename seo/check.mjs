import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const read = f => readFileSync(f,'utf8');
const base='https://mindmacher.com/3da/';
const locations = JSON.parse(read('seo/locations.json'));
const guides = JSON.parse(read('seo/guides.json'));
const sitemap = [...read('dist/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const urls = new Set(sitemap);
const routes=JSON.parse(read('seo/routes.json'));
const sketches=JSON.parse(read('seo/sketches.json'));
assert.deepEqual(Object.keys(routes).sort(),Object.keys(sketches).sort());
assert.equal(Object.keys(routes).length,Object.keys(locations).length);
const tags = {en:'en',de:'de','pt-br':'pt-BR'};
assert.equal(urls.size,1+3*Object.keys(locations).length);
assert.equal(urls.size,sitemap.length);
assert(urls.has(base));
const unique = [new Set(),new Set(),new Set()];
const index = read('dist/index.html');
const preview = index.includes('noindex');
assert.equal(index.includes('3da:guide-start'),preview);
assert(!index.includes('__PAGES__'));
for (const [,path] of index.matchAll(/<a lang="[^"]+" href="([^"]+)"/g)) assert(urls.has(new URL(path,base).href));
for (const [city,coords] of Object.entries(locations)) {
  const slug = city.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll(' ','-');
  assert(routes[slug]?.length>=2 && sketches[slug]?.metres>0);
  assert(sketches[slug].path.every(p=>p.length===2 && p.every(Number.isFinite)));
  const img = readFileSync('dist/city-images/'+slug+'.webp');
  assert(img.length>5000 && img.length<200000 && img.toString('ascii',8,12)==='WEBP',city);
  for (const [lang,tag] of Object.entries(tags)) {
    const url = base+lang+'/'+slug+'/';
    const html = read('dist/'+lang+'/'+slug+'/index.html');
    assert(urls.has(url) && html.includes(`<html lang="${tag}">`));
    assert.equal(html.includes('noindex'),preview);
    assert(html.includes(`rel="canonical" href="${url}"`));
    assert(html.includes(`href="../../#${coords.join(',')}"`));
    assert(html.includes('openstreetmap.org/copyright'));
    assert(html.includes('<polyline points=') && !html.includes('reporting/client.js'));
    assert(!index.includes('reporting/client.js'));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(schema.url,url);
    assert.equal(schema.inLanguage,tag);
    assert.equal(schema.image,base+'city-images/'+slug+'.webp');
    for (const [l,t] of Object.entries({...tags,'en-default':'x-default'})) {
      const expected=base+(t==='x-default'?'en':l)+'/'+slug+'/';
      assert(urls.has(expected) && html.includes(`hreflang="${t}" href="${expected}"`));
    }
    for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(href,url);
      if (target.origin!==new URL(base).origin) continue;
      assert(target.href.startsWith(base));
      const path=target.pathname.slice('/3da/'.length);
      assert(statSync('dist/'+path+(path.endsWith('/')||!path?'index.html':'')).isFile());
    }
    const fields = [schema.name,...guides[city][lang].slice(2,4)];
    fields.forEach((v,i)=>{
      assert(v?.length>20 && !unique[i].has(v),url);
      unique[i].add(v);
    });
  }
}
// Exercise the FTP list expression against actual output, without any FTP calls.
const workflow = read('.github/workflows/pages.yml');
const expr = workflow.split('files=$( (')[1].split(') | sed')[0];
assert.equal(expr,'find . -type f ! -path ./index.html ! -path ./sitemap.xml | sort; echo ./sitemap.xml; echo ./index.html');
const files=execFileSync('sh',['-c',expr],{cwd:'dist',encoding:'utf8'}).trim().split('\n');
assert.deepEqual(files.slice(-2),['./sitemap.xml','./index.html']);
for (const url of urls) assert(files.includes('./'+url.slice(base.length)+'index.html'));
console.log(urls.size,'URLs verified',preview?'preview':'release');
