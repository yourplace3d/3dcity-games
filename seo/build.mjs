import { sketch } from './sketch.mjs';
import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = path => readFileSync('seo/' + path, 'utf8');
const locations = JSON.parse(read('locations.json'));
const guides = JSON.parse(read('guides.json'));
const sketches = JSON.parse(read('sketches.json'));
const css = read('style.css');
const release = process.argv.includes('--release');
const home = 'https://mindmacher.com/3da/';
const languages = { en:'en', de:'de', 'pt-br':'pt-BR' };
// From PR #55, with a collision check before publication.
const slug = name => name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const names = Object.keys(locations);
assert.deepEqual(Object.keys(guides).sort(), [...names].sort());
assert.equal(new Set(names.map(slug)).size, names.length);
const labels = {
  en:['Free browser driving game','Drive here','Self-guided challenge','Driving tip','Controls','Drag on the left to move. Tap the small map to expand it. On a keyboard use arrows or WASD, E to enter a car and M for the map. This route is yours to follow in free play. The game does not score it.','Explore other cities','Gameplay','Drive in','City guides'],
  de:['Kostenloses Fahrspiel im Browser','Hier fahren','Deine eigene Tour','Fahrtipp','Steuerung','Zieh links zum Steuern. Tippe auf die kleine Karte, um sie zu vergrößern. Auf der Tastatur steuerst du mit Pfeiltasten oder WASD. Mit E steigst du ein, mit M öffnest du die Karte. Du fährst die Tour im freien Spiel und wertest sie selbst aus.','Weitere Städte','Spielansicht','Autofahren in','Stadttouren'],
  'pt-br':['Jogo de carro grátis no navegador','Dirigir aqui','Desafio livre','Dica de direção','Controles','Arraste o dedo à esquerda para se mover. Toque no minimapa para ampliar. No teclado, use as setas ou WASD, E para entrar no carro e M para abrir o mapa. Faça o trajeto no modo livre e confira o resultado por conta própria.','Outras cidades','Cena do jogo','Dirija em','Guias das cidades']
};
const url = (lang,city) => home + lang + '/' + slug(city) + '/';
const put = (path,body) => writeFileSync('dist/'+path,body);
const urls = [home];
const pages = {};
let index = readFileSync('dist/index.html','utf8');
assert(index.includes('data-t="credits"') && !index.includes('data-guides'));
assert(!release || !index.includes('noindex'));
mkdirSync('dist/city-images',{recursive:true});
for (const city of names) {
  const id = slug(city);
  assert(id);
  const img = 'city-images/'+id+'.webp';
  copyFileSync('seo/images/'+id+'.webp','dist/'+img);
  for (const [lang,tag] of Object.entries(languages)) {
    const [name,headline,description,challenge,tip] = guides[city][lang].map(esc);
    const [game,play,task,hint,how,controls,more,scene,drive] = labels[lang];
    const title = `${drive} ${name} | 3DA · ${game}`;
    const canonical = url(lang,city);
    urls.push(canonical);
    pages[canonical.slice(home.length)] = "#" + locations[city].join(",");
    const alternatives = Object.entries(languages).map(([l,t])=>`<link rel="alternate" hreflang="${t}" href="${url(l,city)}">`).join('\n');
    const nav = Object.entries(languages).map(([l,t])=>`<a lang="${t}" href="../../${l}/${id}/"${lang===l?' aria-current="page"':''}>${t.toUpperCase()}</a>`).join('');
    const others = names.filter(c=>c!==city).map(c=>`<a href="../${slug(c)}/">${esc(guides[c][lang][0])}</a>`).join('');
    const data = {'@context':'https://schema.org','@type':'WebPage',name:title,url:canonical,inLanguage:tag,image:home+img,
      about:[{'@type':'City',name:guides[city][lang][0]},{'@type':'VideoGame',name:'3DA',url:home,gamePlatform:'Web browser'}]};
    mkdirSync(`dist/${lang}/${id}`,{recursive:true});
    put(`${lang}/${id}/index.html`,`<!doctype html>
<html lang="${tag}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${release?'':'<meta name="robots" content="noindex">'}
<link rel="icon" href="../../icon.svg">
<title>${title}</title><meta name="description" content="${game}. ${headline}. ${challenge}">
<link rel="canonical" href="${canonical}">
${alternatives}
<link rel="alternate" hreflang="x-default" href="${url('en',city)}">
<meta property="og:type" content="website"><meta property="og:title" content="${title}">
<meta property="og:locale" content="${({en:'en_US',de:'de_DE','pt-br':'pt_BR'})[lang]}">
<meta property="og:description" content="${game}. ${headline}. ${challenge}"><meta property="og:image" content="${home+img}"><meta property="og:url" content="${canonical}">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<style>${css}</style></head>
<body><header><a class="logo" href="../../">3DA</a><nav>${nav}</nav></header>
<main><section class="hero"><div><div class="kicker">${game}</div><h1>${name}</h1>
<p>${description}</p><a class="play" href="../../#${locations[city].join(',')}">${play}</a></div>
<figure><img src="../../${img}" width="1080" height="608" fetchpriority="high" alt="3DA · ${scene} · ${name}">
<figcaption>${scene} · ${name} &nbsp; / &nbsp; ${locations[city].join(', ')}</figcaption></figure></section>
<section class="route"><div><div class="kicker">${task}</div><h2>${headline}</h2>${sketch(sketches[id],lang)}</div>
<aside><p>${challenge}</p><p><strong>${hint}.</strong> ${tip}</p></aside></section>
<details><summary>${how}</summary><p>${controls}</p></details>
<section class="more"><h2>${more}</h2><div class="row">${others}</div></section></main>
<footer><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://openfreemap.org/">OpenFreeMap</a> · Mapzen / AWS · ESA WorldCover 2021 (modified Copernicus Sentinel data)</footer></body></html>`);
  }
}
const observer = read("start.js").replace("__PAGES__", JSON.stringify(pages));
if (!release) index = index.replace("</body>", () => "<script>" + observer + "</script></body>");
const directory = Object.keys(languages).map(l=>`<a lang="${languages[l]}" href="./${l}/berlin/">${labels[l][9]}</a>`).join(' · ');
put('index.html',index.replace('<p class="small" data-t="credits"',`<p class="small" data-guides>${directory}</p><p class="small" data-t="credits"`));
put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>\n`);
