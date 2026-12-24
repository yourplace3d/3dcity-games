// Explicit, separate staging tree. Never writes to dist or contacts Google.
import {mkdirSync,cpSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const dest=process.argv[2];
assert(/^\.cache\/[a-zA-Z0-9_-]+$/.test(dest) && !existsSync(dest),'Use a fresh .cache/name directory');
const root=dest+'/public/3da/';
const pages=[...readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>https:\/\/mindmacher\.com\/3da\/([a-z-]+\/[a-z-]+)\/<\/loc>/g)].map(m=>m[1]);
assert.equal(pages.length,Object.keys(JSON.parse(readFileSync('seo/locations.json'))).length*3);
mkdirSync(dest+'/private',{recursive:true,mode:0o700});
cpSync('dist',root,{recursive:true});
mkdirSync(root+'reporting');
for (const f of ['client.js','count.php']) cpSync('seo/reporting/'+f,root+'reporting/'+f);
for(const page of ['',...pages]){
  const path=root+(page?page+'/':'')+'index.html';
  let html=readFileSync(path,'utf8');
  if(!page && !html.includes('3da:guide-start')){
    const locations=JSON.parse(readFileSync('seo/locations.json','utf8'));
    const hashes=new Map(Object.entries(locations).map(([name,point])=>[
      name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll(' ','-'),'#'+point.join(',')
    ]));
    const links=Object.fromEntries(pages.map(key=>[key+'/',hashes.get(key.split('/')[1])]));
    assert(Object.values(links).every(Boolean));
    const observer=readFileSync('seo/start.js','utf8').replace('__PAGES__',JSON.stringify(links));
    html=html.replace('</body>',()=>'<script>'+observer+'</script></body>');
  }
  assert(html.includes('</body>') && !html.includes('reporting/client.js'));
  const src=(page?'../../':'./')+'reporting/client.js';
  const insert='<script src="'+src+'" data-page="'+page+'"></script>';
  writeFileSync(path,html.replace('</body>',insert+'</body>'));
}
writeFileSync(dest+'/private/pages.json',JSON.stringify(pages));
