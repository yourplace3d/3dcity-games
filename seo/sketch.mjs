export function sketch({metres,path},lang) {
  const [label,start,end]={
    en:['Sample drive','Start','Finish'],de:['Beispielfahrt','Start','Ziel'],
    'pt-br':['Trajeto de exemplo','Largada','Chegada']
  }[lang];
  const xs=path.map(p=>p[0]),ys=path.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min(248/(maxX-minX),110/(maxY-minY));
  const xy=path.map(([x,y])=>[Math.round(150+(x-(minX+maxX)/2)*scale),Math.round(68-(y-(minY+maxY)/2)*scale)]);
  const [a,b]=xy[0],[c,d]=xy.at(-1);
  const km=(metres/1000).toLocaleString(lang,{minimumFractionDigits:1,maximumFractionDigits:1});
  const points=xy.map(pair=>pair.join(',')).join(' ');
  return `<figure class="sketch">
  <svg viewBox="0 0 300 136" role="img" aria-label="${label} · ${km} km">
    <defs><pattern id="grid" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M17 0H0V17" fill="none" stroke="#30403e"/></pattern></defs>
    <rect width="300" height="136" rx="8" fill="url(#grid)"/>
    <path d="M16 12l5 14-5-3-5 3Z" fill="#c6cfcc"/><text x="12" y="39" font-size="11" fill="#c6cfcc">N</text>
    <polyline points="${points}" stroke="#d2fe54" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
    <circle cx="${a}" cy="${b}" r="6" fill="#101819" stroke="#d2fe54" stroke-width="2"/>
    <rect x="${c-3.5}" y="${d-3.5}" width="7" height="7" fill="white"/>
  </svg>
  <figcaption>${label} · ≈ ${km} km &nbsp; ○ ${start} &nbsp; ■ ${end}</figcaption></figure>`;
}
