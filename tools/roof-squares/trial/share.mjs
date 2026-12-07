// Trial, 6 December 2026: of the houses sampled by sample.mjs (80 to 250 m², up to 15 m), how many have a
// red-brown roof (red > 1.12 x green and > 1.3 x blue), leaving out pixels with no picture and pixels where
// trees cover the roof. Run in the folder sample.mjs wrote to.
import fs from 'node:fs';
const srgb=v=>Math.round(255*Math.min(1,Math.max(0,v/10000*3.2))**(1/2.2));
for (const n of ['Altenmarkt','Luebeck','Blasewitz','SaoPaulo','MexicoCity','Queens','Tokyo']) {
  const {small,large}=JSON.parse(fs.readFileSync(`${n}.json`));
  const stat=a=>{ const ok=a.filter(v=>v[0]>0 && v[3]<2200); // leave out pixels that are mostly green (trees over the roof)
    const red=ok.filter(([r,g,b])=>r>1.12*g && r>1.3*b).length;
    const med=k=>{const s=ok.map(v=>v[k]).sort((x,y)=>x-y); return s[Math.floor(s.length/2)];};
    const c=[0,1,2].map(k=>srgb(med(k)));
    return `${ok.length} read, red-brown ${Math.round(100*red/ok.length)} %, median colour rgb(${c.join(',')}) #${c.map(x=>x.toString(16).padStart(2,'0')).join('')}`; };
  console.log(n.padEnd(11), '| houses:', stat(small), '| large:', stat(large));
}
