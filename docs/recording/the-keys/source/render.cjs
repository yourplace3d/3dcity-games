const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});try{
let p=await b.newPage();p.on('pageerror',console.error);p.on('console',e=>console.log(e.text().slice(-300)))
await p.route('http://keys.local/**',r=>{let f=r.request().url().split('local/')[1]||'index.html';return r.fulfill({path:f.startsWith('assets/')||f==='index.html'?'dist/'+f:f})})
await p.goto('http://keys.local/');await p.waitForFunction(()=>window.frame!=null,null,{timeout:8000});
for(let i of process.argv[2]==='all'?Array.from({length:192},(_,i)=>i):process.argv.slice(2).map(Number)){
let jpeg=await p.evaluate(i=>window.frame(i/24),i);fs.writeFileSync('frames/'+i+'.jpg',Buffer.from(jpeg,'base64'));if(i%24==0)console.log(i,Date.now())
}
}finally{await b.close()}})()
