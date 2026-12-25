import{n as e}from"./i18n-C9YcGcXf.js";var t=Object.create,n=Object.defineProperty,r=Object.getOwnPropertyDescriptor,i=Object.getOwnPropertyNames,a=Object.getPrototypeOf,o=Object.prototype.hasOwnProperty,s=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),c=(e,t,a,s)=>{if(t&&typeof t==`object`||typeof t==`function`)for(var c=i(t),l=0,u=c.length,d;l<u;l++)d=c[l],!o.call(e,d)&&d!==a&&n(e,d,{get:(e=>t[e]).bind(null,d),enumerable:!(s=r(t,d))||s.enumerable});return e},l=(e,r,i)=>(i=e==null?{}:t(a(e)),c(r||!e||!e.__esModule||!o.call(e,`default`)?n(i,`default`,{value:e,enumerable:!0}):i,e)),u=`drive-it-3d-map-v1`,d=`tiles`;function f(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error)})}async function p(){if(typeof indexedDB>`u`)return null;let e=indexedDB.open(u,1);e.onupgradeneeded=()=>e.result.createObjectStore(d);let t=await new Promise((t,n)=>{let r=!1;e.onsuccess=()=>{r?e.result.close():t(e.result)},e.onerror=()=>n(e.error),e.onblocked=()=>{r=!0,t(null)}});if(!t)return null;let n=e=>t.transaction(d,e).objectStore(d);return{async match(e){let t=await f(n(`readonly`).get(e));return t?new Response(t.body,{headers:{"content-type":t.type}}):void 0},async put(e,t){let r=await t.arrayBuffer();await f(n(`readwrite`).put({body:r,type:t.headers.get(`content-type`)??``},e))},async keys(){return f(n(`readonly`).getAllKeys())},async clear(){await f(n(`readwrite`).clear())}}}var m=null;function h(){return m??=(async()=>{if(typeof caches<`u`)try{return await caches.open(u)}catch{}try{return await p()}catch{return null}})(),m}async function g(e,t={}){t.signal?.throwIfAborted();let n=await h();if(t.signal?.throwIfAborted(),n){let r;try{r=await n.match(e)}catch{}if(t.signal?.throwIfAborted(),r)return r}let r=await fetch(e,t);if(n&&r.ok)try{await n.put(e,r.clone())}catch{}return t.signal?.throwIfAborted(),r}var _=new Set([`motorway`,`primary`,`secondary`,`tertiary`,`minor`,`service`]),v=new Set([`primary`,`secondary`,`tertiary`,`minor`,`service`,`path`]),y=new Set([`motorway`,`primary`,`secondary`,`tertiary`,`minor`]),b={motorway:21,primary:14,secondary:12.5,tertiary:11,minor:8.5,service:5},x=32,S=6,C=2.5,w=200,T=80,E=60,D=-.5,O=8,k=2.2,A=7.5,j=.94,M=48,N=80,P=e=>e*10+5e3,F=15,I=1,ee=e=>e===`service`?0:e===`minor`?F:1/0,te=12,ne=class{half;leftHand;lines=[];cells=new Map;segLine=[];segIdx=[];trafficLines=[];walkLines=[];driveLines=[];tramLines=[];trainLines=[];bps=[];nodeAt=[];nodeLine=[];nodeS=[];adj=[];roofed=[];roofToll=[];constructor(e,t,n=!1){this.half=t,this.leftHand=n;let r=new Map;for(let t of e){let e=t.kind===`rail`&&t.widthM<2,n=t.kind===`rail`&&!e;if(!_.has(t.kind)&&!v.has(t.kind)&&!e&&!n)continue;let i=[];for(let e of t.pts){let t=i[i.length-1];(!t||Math.hypot(e[0]-t[0],e[1]-t[1])>.05)&&i.push(e)}if(i.length<2)continue;let a=new Float32Array(i.length);for(let e=1;e<i.length;e++)a[e]=a[e-1]+Math.hypot(i[e][0]-i[e-1][0],i[e][1]-i[e-1][1]);let o=a[i.length-1];if(o<2)continue;let s=this.lines.length;e&&t.railDir&&r.set(s,t.railDir),this.lines.push({kind:t.kind,pts:i,cum:a,len:o,w:t.widthM,bridge:t.bridge,drive:_.has(t.kind),walk:v.has(t.kind),traffic:y.has(t.kind),tram:e,train:n,funicular:n&&!!t.funicular,piece:-1,short:!1,oneway:t.oneway??0,railWay:null,steps:!!t.steps,passage:!!t.passage,tunnel:!!t.tunnel,portal:[!1,!1],mouth:[0,0],bore:-1,ends:[[],[]],joins:[]});for(let e=0;e<i.length-1;e++){let t=this.segLine.length;this.segLine.push(s),this.segIdx.push(e);let[n,r]=i[e],[a,o]=i[e+1],c=Math.floor(Math.min(n,a)/x),l=Math.floor(Math.max(n,a)/x),u=Math.floor(Math.min(r,o)/x),d=Math.floor(Math.max(r,o)/x);for(let e=u;e<=d;e++)for(let n=c;n<=l;n++){let r=re(n,e),i=this.cells.get(r);i?i.push(t):this.cells.set(r,[t])}}}this.connect(),this.markShort(),this.markTunnels(),this.railSides(r),this.lines.forEach((e,t)=>{e.tunnel||(e.traffic&&this.trafficLines.push(t),e.walk&&this.walkLines.push(t),e.drive&&this.driveLines.push(t),e.tram&&!e.short&&this.tramLines.push(t),e.train&&!e.short&&this.trainLines.push(t))}),this.graph()}graph(){this.lines.forEach((e,t)=>{if(!e.drive){this.bps.push(new Float32Array),this.nodeAt.push(new Int32Array);return}let n=[0,...e.joins.filter(e=>this.lines[e.line].drive).map(e=>e.s),e.len].sort((e,t)=>e-t).filter((e,t,n)=>t===0||e-n[t-1]>.01),r=new Int32Array(n.length);n.forEach((e,i)=>{r[i]=this.adj.length,this.adj.push([]),this.nodeLine.push(t),this.nodeS.push(e),i>0&&(this.adj[r[i]].push([r[i-1],e-n[i-1],-1]),this.adj[r[i-1]].push([r[i],e-n[i-1],1]))}),this.bps.push(Float32Array.from(n)),this.nodeAt.push(r)}),this.lines.forEach((e,t)=>{if(e.drive){for(let n of e.joins){if(!this.lines[n.line].drive)continue;let e=this.nodeNear(t,n.s),r=this.nodeNear(n.line,n.s2);this.adj[e].push([r,1,0]),this.adj[r].push([e,1,0])}for(let n of[0,1]){let r=this.nodeAt[t][n===0?0:this.nodeAt[t].length-1];for(let t of e.ends[n]){if(!this.lines[t.line].drive)continue;let e=this.nodeNear(t.line,t.s);this.adj[r].push([e,1,0]),this.adj[e].push([r,1,0])}}}})}nodeNear(e,t){let n=this.bps[e],r=0;for(let e=1;e<n.length;e++)Math.abs(n[e]-t)<Math.abs(n[r]-t)&&(r=e);return this.nodeAt[e][r]}around(e,t){let n=this.bps[e],r=0;for(;r<n.length-2&&n[r+1]<t;)r++;return[[this.nodeAt[e][r],Math.abs(t-n[r])],[this.nodeAt[e][r+1],Math.abs(n[r+1]-t)]]}toll(e,t,n){return t===0||L(this.lines[e],t)?n:P(n)}cover(e,t=()=>!0){this.roofed=this.lines.map(n=>{let r=ee(n.kind);if(!n.drive||n.tunnel||r===1/0)return[];let i=[],a=-1;for(let r=0;r+1<n.pts.length;r++){let[o,s]=n.pts[r],[c,l]=n.pts[r+1],u=n.cum[r],d=n.cum[r+1];if(!t(Math.min(o,c),Math.min(s,l),Math.max(o,c),Math.max(s,l)))a>=0&&i.push([a,u]),a=-1;else for(let t=Math.ceil(u/I)*I;t<d;t+=I){let n=(t-u)/(d-u),r=e(o+(c-o)*n,s+(l-s)*n);r&&a<0?a=t:!r&&a>=0&&(i.push([a,t]),a=-1)}}return a>=0&&i.push([a,n.len]),i.filter(([e,t])=>t-e>r).map(([e,t])=>[e,t,19*(1-r/(t-e))])}),this.roofToll=this.adj.map((e,t)=>this.roofed[this.nodeLine[t]].length?e.map(([e,,n])=>n===0?0:this.roofOver(this.nodeLine[t],this.nodeS[t],this.nodeS[e])):null)}roofOver(e,t,n){let r=this.roofed[e];if(!r?.length)return 0;let i=Math.min(t,n),a=Math.max(t,n),o=0;for(let[e,t,n]of r)o+=Math.max(0,Math.min(a,t)-Math.max(i,e))*n;return o}wrong(e,t,n,r=!1){return t!==0&&!(r&&n<=te)&&!L(this.lines[e],t)}tollNear(e,t,n){let r=Math.abs(n-t);return(this.wrong(e,n>=t?1:-1,r,!0)?P(r):r)+this.roofOver(e,t,n)}slice(e,t,n){let r=this.lines[e],i=[this.point(e,t)];if(n>=t)for(let e=0;e<r.pts.length;e++)r.cum[e]>t&&r.cum[e]<n&&i.push(r.pts[e]);else for(let e=r.pts.length-1;e>=0;e--)r.cum[e]<t&&r.cum[e]>n&&i.push(r.pts[e]);return i.push(this.point(e,n)),i}field(e,t){let n=this.nearest(e,t,200,`drive`);if(!n)return null;let r=new Float64Array(this.adj.length).fill(1/0),i=new Float64Array(this.adj.length).fill(1/0),a=new Uint8Array(this.adj.length),o=[],s=(e,t)=>{o.push([e,t]);let n=o.length-1;for(;n>0;){let e=n-1>>1;if(o[e][0]<=o[n][0])break;[o[e],o[n]]=[o[n],o[e]],n=e}},c=()=>{let e=o[0],t=o.pop();if(o.length){o[0]=t;let e=0;for(;;){let t=e*2+1,n=t+1,r=e;if(t<o.length&&o[t][0]<o[r][0]&&(r=t),n<o.length&&o[n][0]<o[r][0]&&(r=n),r===e)break;[o[r],o[e]]=[o[e],o[r]],e=r}}return e};for(this.around(n.line,n.s).forEach(([e,t],o)=>{let c=this.tollNear(n.line,this.nodeS[e],n.s);c<r[e]&&(r[e]=c,i[e]=t,a[e]=+!!this.wrong(n.line,o===0?1:-1,t,!0),s(c,e))});o.length;){let[e,t]=c();if(e>r[t])continue;let n=this.roofToll[t];this.adj[t].forEach(([o,c,l],u)=>{let d=-l,f=this.toll(this.nodeLine[t],d,c)+(n?.[u]??0);e+f<r[o]&&(r[o]=e+f,i[o]=i[t]+c,a[o]=a[t]||this.wrong(this.nodeLine[t],d,c)?1:0,s(e+f,o))})}return{dist:r,metres:i,against:a,line:n.line,s:n.s,x:n.x,y:n.y}}route(e,t,n,r=1/0,i=!1){let a=i&&this.nearest(t,n,30,`drive`,!1,!0)||this.nearest(t,n,120,`drive`);if(!a)return null;let[o,s]=this.around(a.line,a.s),c=e.dist[o[0]]+this.tollNear(a.line,a.s,this.nodeS[o[0]]),l=e.dist[s[0]]+this.tollNear(a.line,a.s,this.nodeS[s[0]]),u=c<=l?o:s,d=Math.min(c,l),f=this.around(e.line,e.s);if(a.line===e.line&&f[0][0]===o[0]&&f[1][0]===s[0]){let t=Math.abs(a.s-e.s);if(this.tollNear(a.line,a.s,e.s)<=d)return{pts:this.slice(a.line,a.s,e.s),metres:t,against:this.wrong(a.line,e.s>=a.s?1:-1,t,!0)}}if(!Number.isFinite(d))return null;let p=e.metres[u[0]]+u[1],m=!!e.against[u[0]]||this.wrong(a.line,u===o?-1:1,u[1],!0),h=this.slice(a.line,a.s,this.nodeS[u[0]]),g=u[0],_=u[1];for(let t=0;t<5e3&&_<r&&!((f[0][0]===g||f[1][0]===g)&&this.tollNear(e.line,this.nodeS[g],e.s)<=e.dist[g]+1e-6);t++){let t=-1,n=1/0,r=0,i=this.roofToll[g];if(this.adj[g].forEach(([a,o,s],c)=>{let l=e.dist[a]+this.toll(this.nodeLine[g],s,o)+(i?.[c]??0);e.dist[a]<e.dist[g]-1e-6&&l<n&&(t=a,n=l,r=o)}),t<0)break;this.nodeLine[t]===this.nodeLine[g]?h.push(...this.slice(this.nodeLine[g],this.nodeS[g],this.nodeS[t]).slice(1)):h.push(this.point(this.nodeLine[t],this.nodeS[t])),_+=r,g=t}return _<r&&this.nodeLine[g]===e.line&&h.push(...this.slice(e.line,this.nodeS[g],e.s).slice(1)),{pts:h,metres:p,against:m}}markTunnels(){let e=this.lines.map((e,t)=>t),t=t=>{for(;e[t]!==t;)t=e[t]=e[e[t]];return t},n=this.half-10,r=new Map;this.lines.forEach((n,r)=>{if(n.tunnel){n.walk=!1;for(let i of[...n.ends[0],...n.ends[1],...n.joins])this.lines[i.line].tunnel&&(e[t(r)]=t(i.line));n.portal=[0,1].map(e=>n.ends[e].some(e=>!this.lines[e.line].tunnel&&this.lines[e.line].drive))}}),this.lines.forEach((e,i)=>{if(!e.tunnel)return;let a=r.get(t(i))??{portals:0,edges:0};for(let t of[0,1]){let[r,i]=e.pts[t?e.pts.length-1:0];e.portal[t]?a.portals++:!e.ends[t].length&&(Math.abs(r)>n||Math.abs(i)>n)&&a.edges++}r.set(t(i),a)}),this.lines.forEach((e,n)=>{if(!e.tunnel)return;let i=r.get(t(n));if(e.bore=t(n),i.portals>=1&&i.portals+i.edges>=2)for(let t of[0,1])e.portal[t]&&(e.mouth[t]=this.mouthAt(n,t));else e.drive=!1,e.traffic=!1,e.portal=[!1,!1]})}tunnelRun(e){let t=[e];for(let n of[0,1]){let r=e,i=n;for(let e=0;e<50;e++){let e=this.lines[r],[n,a]=this.heading({line:r,s:i?e.len:0,dir:i?1:-1}),o=-1,s=0;for(let r of e.ends[i]){let e=this.lines[r.line];if(!e.tunnel||!e.drive||t.includes(r.line)||r.s>3&&r.s<e.len-3)continue;let i=r.s<3?0:1,[c,l]=this.heading({line:r.line,s:i?e.len:0,dir:i?-1:1});if(n*c+a*l>.7){o=r.line,s=+!i;break}}if(o<0)break;t.push(o),r=o,i=s}}return t}mouthAt(e,t){let n=this.lines[e],[r,i]=this.heading({line:e,s:t?n.len:0,dir:t?-1:1}),a=new Set;for(let e of n.ends[t]){let t=this.lines[e.line];if(e.s>3&&e.s<t.len-3)continue;let[n,o]=this.heading({line:e.line,s:e.s<3?0:t.len,dir:e.s<3?1:-1});n*r+o*i<-.7&&a.add(e.line)}let o=Math.min(40,n.len/2);for(let r=0;r<=o;r++){let[i,o]=this.point(e,t?n.len-r:r),s=!0;if(this.each(i,o,25,(t,r)=>{let c=this.lines[t];s&&t!==e&&!c.tunnel&&c.drive&&!a.has(t)&&this.project(t,r,i,o).d<c.w/2+n.w/2+.5&&(s=!1)}),s)return r}return 0}railSides(e){this.lines.forEach((t,n)=>{if(!t.tram)return;let r=Math.max(1,Math.round(t.len/O)),i=new Int8Array(r);t.railWay=i;let a=e.get(n);if(a){i.fill(a);return}for(let e=0;e<r;e++){let a=(e+.5)*t.len/r,[o,s]=this.point(n,a),[c,l]=this.heading({line:n,s:a,dir:1}),u=!1,d=!1;this.each(o,s,A,(e,t)=>{let r=this.lines[e];if(!r.tram)return;let i=this.project(e,t,o,s);if(e===n&&Math.abs(i.s-a)<30||i.d<k||i.d>A)return;let f=i.x-o,p=i.y-s;if(Math.abs(f*c+p*l)>1.5)return;let[m,h]=r.pts[t],[g,_]=r.pts[t+1];Math.abs((g-m)*c+(_-h)*l)/(Math.hypot(g-m,_-h)||1)<j||(c*p-l*f>0?u=!0:d=!0)}),u!==d&&(i[e]=(u?1:-1)*(this.leftHand?-1:1))}let o=i.reduce((e,t)=>e+ +!!t,0);for(let e=0;e<r;){let n=e;for(;n<r&&i[n]===i[e];)n++;i[e]&&(n-e)*(t.len/r)<M&&(o<r*.8||n-e<o)&&i.fill(0,e,n),e=n}let s=Math.ceil(N/O),c=-1;for(let e=0;e<r;e++)i[e]&&(c>=0&&e-c>1&&e-c-1<=s&&i[c]===i[e]&&i.fill(i[e],c+1,e),c=e)})}railWay(e,t){let n=this.lines[e],r=n.railWay;return r?r[Math.max(0,Math.min(r.length-1,Math.floor(t/n.len*r.length)))]:0}railMay(e){let t=this.lines[e.line];for(let n=0;n<=60;n+=O){let r=e.s+e.dir*n;if(r<0||r>t.len)break;let i=this.railWay(e.line,r);if(i)return i===e.dir}return!0}otherTrack(e,t){let n=this.railWay(e,t);if(!n)return null;let[r,i]=this.point(e,t),[a,o]=this.heading({line:e,s:t,dir:n}),s=null,c=1/0;return this.each(r,i,9.5,(n,l)=>{let u=this.lines[n];if(!u.tram||u.short)return;let d=this.project(n,l,r,i);if(n===e&&Math.abs(d.s-t)<30||d.d<k||d.d>9.5||d.d>=c)return;let f=this.railWay(n,d.s);if(!f)return;let[p,m]=this.heading({line:n,s:d.s,dir:f});p*a+m*o>-.8||(s={line:n,s:d.s,dir:f},c=d.d)}),s}markShort(){let e=this.lines.map((e,t)=>t),t=t=>{for(;e[t]!==t;)t=e[t]=e[e[t]];return t},n=(e,t)=>e.train&&t.train||e.tram&&t.tram;this.lines.forEach((r,i)=>{if(r.train||r.tram){for(let a of[0,1]){let[o,s]=this.heading({line:i,s:a?r.len:0,dir:a?1:-1});for(let c of r.ends[a]){let a=this.lines[c.line];if(!n(r,a))continue;let[l,u]=this.heading({line:c.line,s:c.s,dir:1}),d=o*l+s*u;(a.len-c.s>4&&d>-.5||c.s>4&&-d>-.5)&&(e[t(i)]=t(c.line))}}for(let a of r.joins){let o=this.lines[a.line];if(!n(r,o)||a.s<1||a.s>r.len-1||a.s2<1||a.s2>o.len-1)continue;let[s,c]=this.heading({line:i,s:a.s,dir:1}),[l,u]=this.heading({line:a.line,s:a.s2,dir:1});Math.abs(s*l+c*u)>.7&&(e[t(i)]=t(a.line))}}});let r=new Map;this.lines.forEach((e,n)=>{(e.train||e.tram)&&r.set(t(n),(r.get(t(n))??0)+e.len)});for(let[e,n]of this.lines.entries())(n.train||n.tram)&&(n.short=(r.get(t(e))??0)<(n.funicular?E:n.train?w:T),n.piece=t(e))}connect(){this.lines.forEach((e,t)=>{for(let n of[0,1]){let r=n===0?e.pts[0]:e.pts[e.pts.length-1],i=new Map;this.each(r[0],r[1],C,(e,n)=>{if(e===t)return;let a=this.project(e,n,r[0],r[1]);if(a.d>C)return;let o=i.get(e);(!o||a.d<o.d)&&i.set(e,a)});for(let r of i.values()){let i=this.lines[r.line];e.tunnel!==i.tunnel&&r.s>3&&r.s<i.len-3||(e.ends[n].push({line:r.line,s:r.s}),r.s>3&&r.s<i.len-3&&i.joins.push({s:r.s,line:t,s2:n===0?0:e.len}))}}}),this.cross();for(let e of this.lines)e.joins.sort((e,t)=>e.s-t.s)}cross(){let e=new Set,t=this.lines.length;for(let n of this.cells.values())for(let r=0;r<n.length;r++)for(let i=r+1;i<n.length;i++){let a=this.segLine[n[r]],o=this.segLine[n[i]];if(a===o)continue;let s=this.lines[a],c=this.lines[o];if(s.bridge!==c.bridge||s.tunnel!==c.tunnel)continue;let l=this.segIdx[n[r]],u=this.segIdx[n[i]],[d,f]=s.pts[l],[p,m]=s.pts[l+1],[h,g]=c.pts[u],[_,v]=c.pts[u+1],y=(p-d)*(v-g)-(m-f)*(_-h);if(Math.abs(y)<1e-9)continue;let b=((h-d)*(v-g)-(g-f)*(_-h))/y,x=((h-d)*(m-f)-(g-f)*(p-d))/y;if(b<0||b>1||x<0||x>1)continue;let S=s.cum[l]+(s.cum[l+1]-s.cum[l])*b,C=c.cum[u]+(c.cum[u+1]-c.cum[u])*x,w=(a*t+o)*4096+Math.round(S/2);e.has(w)||(e.add(w),s.joins.push({s:S,line:o,s2:C}),c.joins.push({s:C,line:a,s2:S}))}}each(e,t,n,r){let i=Math.floor((e-n)/x),a=Math.floor((e+n)/x),o=Math.floor((t-n)/x),s=Math.floor((t+n)/x);for(let e=o;e<=s;e++)for(let t=i;t<=a;t++){let n=this.cells.get(re(t,e));if(n)for(let e of n)r(this.segLine[e],this.segIdx[e])}}project(e,t,n,r){let i=this.lines[e],[a,o]=i.pts[t],[s,c]=i.pts[t+1],l=s-a,u=c-o,d=l*l+u*u,f=d>0?Math.max(0,Math.min(1,((n-a)*l+(r-o)*u)/d)):0,p=a+l*f,m=o+u*f;return{line:e,s:i.cum[t]+Math.sqrt(d)*f,d:Math.hypot(n-p,r-m),x:p,y:m}}nearestAlong(e,t,n,r,i,a){let o=null,s=1/0;return this.each(e,t,n,(c,l)=>{let u=this.lines[c];if(!u[r]||u.short||u.tunnel)return;let d=this.project(c,l,e,t);if(d.d>n)return;let[f,p]=u.pts[l],[m,h]=u.pts[l+1],g=Math.hypot(m-f,h-p)||1,_=d.d+12*(1-Math.abs(((m-f)*i+(h-p)*a)/g));_<s&&(s=_,o=d)}),o}nearest(e,t,n,r=`any`,i=!1,a=!1){let o=null;return this.each(e,t,n,(s,c)=>{let l=this.lines[s];if(l.tunnel!==a||r!==`any`&&!l[r]||i&&l.short)return;let u=this.project(s,c,e,t);u.d<=n&&(!o||u.d<o.d)&&(o=u)}),o}get streetKm(){let e=0;for(let t of this.trafficLines){let n=this.lines[t].pts;for(let t=1;t<n.length;t++)e+=oe(n[t-1],n[t],this.half)}return e/1e3}get hasTrams(){return this.tramLines.length>0}get hasTrains(){return this.trainLines.reduce((e,t)=>e+this.lines[t].len,0)>400}crossesApart(e,t,n=`drive`){let r=new Map;this.each(e,t,20,(i,a)=>{let o=this.lines[i];if(!o[n]&&!o.tram&&!o.train||o.tunnel)return;let s=this.project(i,a,e,t),c=r.get(i);if(c&&c.d<=s.d)return;let[l,u]=o.pts[a],[d,f]=o.pts[a+1],p=Math.hypot(d-l,f-u)||1;r.set(i,{d:s.d,hx:(d-l)/p,hy:(f-u)/p})});let i=[],a=[];for(let[e,t]of r){let r=this.lines[e];(r.tram||r.train)&&t.d<=S?i.push({up:r.bridge,...t}):r[n]&&t.d<=r.w/2+1.5&&a.push({up:r.bridge,...t})}if(!i.length||!a.length)return!1;let o=i[0].up,s=a[0].up;return o===s||i.some(e=>e.up!==o)||a.some(e=>e.up!==s)?!1:i.every(e=>a.every(t=>Math.abs(e.hx*t.hx+e.hy*t.hy)<.9))}onRoad(e,t){let n=!1;return this.each(e,t,12,(r,i)=>{if(n)return;let a=this.lines[r];a.tunnel||this.project(r,i,e,t).d<=a.w/2+2.5&&(n=!0)}),n}point(e,t){let n=this.lines[e],r=ie(n,t),i=n.pts[r],a=n.pts[r+1],o=(t-n.cum[r])/Math.max(1e-6,n.cum[r+1]-n.cum[r]);return[i[0]+(a[0]-i[0])*o,i[1]+(a[1]-i[1])*o]}heading(e){let t=this.lines[e.line],n=ie(t,e.s),r=t.pts[n],i=t.pts[n+1],a=Math.hypot(i[0]-r[0],i[1]-r[1])||1;return[(i[0]-r[0])/a*e.dir,(i[1]-r[1])/a*e.dir]}lanePoint(e,t){let[n,r]=this.point(e.line,e.s),[i,a]=this.heading(e);return[n+a*t,r-i*t]}optionsAt(e,t){let n=this.lines[e.line];if(!n[t])return[];let r=[];return n.len-e.s>4&&r.push({line:e.line,s:e.s,dir:1}),e.s>4&&r.push({line:e.line,s:e.s,dir:-1}),r}advance(e,t,n,r){let i=this.lines[e.line],a=e.s,o=e.s+e.dir*t;for(let t of i.joins)if(e.dir>0?t.s>a&&t.s<=o:t.s<a&&t.s>=o){let i=this.optionsAt({line:t.line,s:t.s2},n);if(!i.length)continue;let a=r(i,e);if(a){Object.assign(e,a);return}}if(o>=0&&o<=i.len){e.s=o;return}let s=i.ends[+(e.dir>0)].flatMap(e=>this.optionsAt(e,n)),c=s.length?r(s,null):null;c?Object.assign(e,c):(e.s=Math.max(0,Math.min(i.len,o)),e.dir=e.dir>0?-1:1)}randomPlace(e,t,n,r,i,a=Math.random){let o=e===`traffic`?this.trafficLines:e===`walk`?this.walkLines:e===`tram`?this.tramLines:e===`train`?this.trainLines:this.driveLines;if(!o.length)return null;let s=this.half-25;for(let c=0;c<60;c++){let c=null;if(i<700){let o=a()*Math.PI*2,s=r+a()*(i-r),l=this.nearest(t+Math.cos(o)*s,n+Math.sin(o)*s,40,e,e===`tram`||e===`train`);l&&(c={line:l.line,s:l.s,dir:a()<.5?1:-1})}else{let e=o[Math.floor(a()*o.length)];c={line:e,s:a()*this.lines[e].len,dir:a()<.5?1:-1}}if(!c)continue;let[l,u]=this.point(c.line,c.s),d=Math.hypot(l-t,u-n);if(!(d<r||d>i||Math.abs(l)>s||Math.abs(u)>s))return c}return null}};function re(e,t){return(e+4096)*8192+(t+4096)}function ie(e,t){let n=0,r=e.pts.length-2;for(;n<r&&e.cum[n+1]<t;)n++;return n}function ae(e,t=1){return e.oneway&&e.oneway===t?e.w<5?.7:Math.min(1.8,e.w*.15):e.oneway?e.w<5?1.2:Math.max(1.5,Math.min(3.2,e.w*.25)):e.w<5?.7:Math.min(3.2,e.w*.25)}function L(e,t){return!e.oneway||e.oneway===t}function oe(e,t,n){let r=t[0]-e[0],i=t[1]-e[1],a=0,o=1;for(let[t,s]of[[-r,e[0]+n],[r,n-e[0]],[-i,e[1]+n],[i,n-e[1]]])if(t===0){if(s<0)return 0}else{let e=s/t;t<0?a=Math.max(a,e):o=Math.min(o,e)}return o>a?(o-a)*Math.hypot(r,i):0}var se={fuel:`supply`,fire:`rush`,police:`clean`},ce={plain:260,supply:230,rush:220,clean:280},le=(e,t)=>Math.min(ce[e],t);function ue(e,t,n,r){let i=Math.round(n*(e===`rush`?6:2)/10)*10;return e===`supply`&&r&&(i+=Math.round(t*.2/10)*10),t+i}var de=.1,fe=e=>1+de*(Math.min(10,Math.max(1,e))-1),pe=(e,t=1)=>Math.round(Math.min(300,e)*fe(t)),me={plain:`#2bd4e0`,supply:`#ff8a1f`,rush:`#ff3b30`,clean:`#3d74ff`,party:`#ff5cb8`,home:`#5fd08a`},he=`#ffd400`;function ge(e){return(t,n,r)=>e.free(t,n,r)&&!e.roofs?.overNear(t,n,2.5)}function _e(e){return(t,n)=>!e.solids.inside(t,n)&&!e.roofs?.overNear(t,n,2.5)}function R(e,t,n,r){let i=e.lines[n].len;for(let a=0;a<=24;a+=2)for(let o of a?[r+a,r-a]:[r]){if(o<0||o>i)continue;let[r,a]=e.point(n,o);if(t(r,a,1))return o}return null}var ve={fuel:`fuel`,fire_station:`fire`,police:`police`},ye=class{cell;cells=new Map;constructor(e){this.cell=e}add(e){let t=`${Math.floor(e.x/this.cell)},${Math.floor(e.y/this.cell)}`,n=this.cells.get(t);n?n.push(e):this.cells.set(t,[e])}near(e,t,n,r=()=>!0){let i=Math.floor(e/this.cell),a=Math.floor(t/this.cell);for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++)for(let c of this.cells.get(`${i+s},${a+o}`)??[])if(Math.hypot(c.x-e,c.y-t)<n&&r(c))return!0;return!1}};function z(e,t,n,r){let i=[],a=new ye(40);for(let o of e){let e=o.tile.layers.poi;if(!e)continue;let s=2**o.z;for(let c=0;c<e.length;c++){let l=e.feature(c);if(l.type!==1)continue;let u=r[String(l.properties.subclass??``)];if(!u)continue;let d=l.loadGeometry()[0]?.[0];if(!d||d.x<0||d.y<0||d.x>=e.extent||d.y>=e.extent)continue;let f=(o.x+d.x/e.extent)/s*360-180,p=Math.atan(Math.sinh(Math.PI*(1-2*(o.y+d.y/e.extent)/s)))*180/Math.PI,[m,h]=t.toLocal(f,p);if(Math.abs(m)>n||Math.abs(h)>n||a.near(m,h,40,e=>e.kind===u))continue;let g={kind:u,x:m,y:h};i.push(g),a.add(g)}}return i}function be(e,t,n){return z(e,t,n,ve)}function xe(e,t,n){return z(e,t,n,{bank:`bank`})}function Se(e,t,n){return z(e,t,n,{car:`garage`,car_repair:`garage`})}var B={restaurant:`restaurant`,fast_food:`restaurant`,supermarket:`shop`,convenience:`shop`};function Ce(e,t,n){return z(e,t,n,B).map(e=>({kind:`food`,food:e.kind,x:e.x,y:e.y}))}var V=new Set([`school`,`kindergarten`,`college`,`university`,`place_of_worship`,`hospital`,`clinic`,`cemetery`,`grave_yard`,`prison`,`embassy`,`diplomatic`]);function H(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.poi;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==1||!V.has(String(s.properties.subclass??``))&&!V.has(String(s.properties.class??``)))continue;let c=s.loadGeometry()[0]?.[0];if(!c||c.x<0||c.y<0||c.x>=e.extent||c.y>=e.extent)continue;let l=(i.x+c.x/e.extent)/a*360-180,u=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+c.y/e.extent)/a)))*180/Math.PI,[d,f]=t.toLocal(l,u);Math.abs(d)<=n&&Math.abs(f)<=n&&r.push({x:d,y:f})}}return r}function we(e,t,n){let r=(Math.imul(e,2654435761)^Math.imul(t,2246822507)^Math.imul(n,3266489909))>>>0;return r=Math.imul(r^r>>>15,739982445)>>>0,r=Math.imul(r^r>>>12,695872825)>>>0,((r^r>>>15)>>>0)/4294967296}var Te=[`fuel`,`fire`,`police`,`bank`,`food`,`garage`],Ee=.011,De=450;function Oe(e,t,n,r,i=[`fuel`,`fire`,`police`]){let a=[],o=t.toLngLat(-n,-n),s=t.toLngLat(n,n);for(let c=Math.floor(o.lat/Ee);c<=Math.floor(s.lat/Ee);c++){let l=Ee/Math.max(.2,Math.cos((c+.5)*Ee*Math.PI/180));for(let u=Math.floor(o.lon/l);u<=Math.floor(s.lon/l);u++)for(let o of i){let i=Te.indexOf(o),s=(c+.15+.7*we(c,u,i*2+1))*Ee,d=(u+.15+.7*we(c,u,i*2+2))*l,[f,p]=t.toLocal(d,s);if(Math.abs(f)>n-40||Math.abs(p)>n-40||e.some(e=>e.kind===o&&Math.hypot(e.x-f,e.y-p)<De))continue;let m=r.nearest(f,p,240,`traffic`);if(!m)continue;let[h,g]=r.point(m.line,m.s),[_,v]=r.heading({line:m.line,s:m.s,dir:1}),y=r.lines[m.line].w/2+7;a.push({kind:o,x:h+v*y,y:g-_*y,invented:!0})}}return a}var ke=new Map;function Ae(e,t=!1){let n=ke.get(e+t);if(n)return n;let r=document.createElement(`canvas`);r.width=r.height=128;let i=r.getContext(`2d`),a=e=>{i.beginPath(),i.arc(64,64,60,0,Math.PI*2),i.fillStyle=`#16181c`,i.fill(),i.beginPath(),i.arc(64,64,50,0,Math.PI*2),i.fillStyle=e,i.fill()};if(e===`fuel`)a(`#e8862e`),i.fillStyle=`#16181c`,i.fillRect(38,34,34,58),i.fillRect(32,90,46,8),i.fillStyle=`#f4f1ea`,i.fillRect(44,41,22,16),i.lineWidth=7,i.lineCap=`round`,i.strokeStyle=`#16181c`,i.beginPath(),i.moveTo(72,56),i.lineTo(88,56),i.lineTo(88,84),i.stroke();else if(e===`fire`)a(`#f4f1ea`),i.fillStyle=`#d8362e`,i.beginPath(),i.moveTo(64,24),i.bezierCurveTo(70,46,94,54,90,80),i.bezierCurveTo(88,96,76,104,64,104),i.bezierCurveTo(52,104,40,96,38,80),i.bezierCurveTo(36,66,46,60,50,50),i.bezierCurveTo(54,58,58,60,60,56),i.bezierCurveTo(64,46,60,34,64,24),i.fill(),i.fillStyle=`#ffd400`,i.beginPath(),i.moveTo(64,66),i.bezierCurveTo(72,76,78,82,74,92),i.bezierCurveTo(72,99,56,99,54,92),i.bezierCurveTo(51,82,60,78,64,66),i.fill();else if(e===`restaurant`)a(`#d8457f`),i.fillStyle=`#f4f1ea`,i.fillRect(46,30,5,22),i.fillRect(55,30,5,22),i.fillRect(37,30,5,22),i.beginPath(),i.moveTo(37,50),i.lineTo(60,50),i.bezierCurveTo(60,60,54,64,52,64),i.lineTo(45,64),i.bezierCurveTo(43,64,37,60,37,50),i.fill(),i.fillRect(44,62,9,38),i.beginPath(),i.moveTo(76,100),i.lineTo(76,30),i.bezierCurveTo(90,36,92,56,88,70),i.lineTo(84,70),i.lineTo(84,100),i.closePath(),i.fill();else if(e===`shop`){a(`#d8457f`),i.strokeStyle=`#f4f1ea`,i.lineWidth=7,i.lineCap=`round`,i.beginPath(),i.arc(64,58,20,Math.PI,0),i.stroke(),i.fillStyle=`#f4f1ea`,i.beginPath(),i.moveTo(30,56),i.lineTo(98,56),i.lineTo(90,96),i.lineTo(38,96),i.closePath(),i.fill(),i.fillStyle=`#d8457f`;for(let e of[50,64,78])i.fillRect(e-3,64,6,24)}else if(e===`bank`){a(`#6a4fc2`),i.fillStyle=`#f4f1ea`,i.beginPath(),i.moveTo(64,26),i.lineTo(98,46),i.lineTo(30,46),i.closePath(),i.fill(),i.fillRect(32,49,64,6);for(let e of[38,59,80])i.fillRect(e,58,10,28);i.fillRect(30,89,68,9)}else if(e===`garage`)a(`#b9c2cc`),i.fillStyle=`#16181c`,i.beginPath(),i.moveTo(64,22),i.lineTo(104,44),i.lineTo(98,53),i.lineTo(64,34),i.lineTo(30,53),i.lineTo(24,44),i.closePath(),i.fill(),i.fillRect(28,48,8,46),i.fillRect(92,48,8,46),i.beginPath(),i.moveTo(50,58),i.lineTo(78,58),i.lineTo(84,72),i.lineTo(84,90),i.lineTo(44,90),i.lineTo(44,72),i.closePath(),i.fill(),i.fillRect(46,88,9,10),i.fillRect(73,88,9,10),i.fillStyle=`#b9c2cc`,i.beginPath(),i.moveTo(53,62),i.lineTo(75,62),i.lineTo(78,70),i.lineTo(50,70),i.closePath(),i.fill(),i.fillRect(48,76,8,6),i.fillRect(72,76,8,6);else{a(`#1f4fa8`),i.fillStyle=`#f4f1ea`,i.beginPath(),i.moveTo(64,28),i.lineTo(92,38),i.lineTo(92,64),i.bezierCurveTo(92,84,78,96,64,102),i.bezierCurveTo(50,96,36,84,36,64),i.lineTo(36,38),i.closePath(),i.fill(),i.fillStyle=`#1f4fa8`,i.beginPath();for(let e=0;e<10;e++){let t=-Math.PI/2+e*Math.PI/5,n=e%2?7:17;i.lineTo(64+Math.cos(t)*n,62+Math.sin(t)*n)}i.closePath(),i.fill()}return t&&(i.setLineDash([15,11]),i.lineWidth=9,i.strokeStyle=`#f4f1ea`,i.beginPath(),i.arc(64,64,55,0,Math.PI*2),i.stroke()),ke.set(e+t,r),r}var je=[`pharmacy`,`bakery`,`cafe`,`restaurant`,`bar`,`supermarket`,`florist`,`hardware`,`school`,`clinic`,`dentist`,`butcher`,`books`,`hairdresser`,`post`,`bikes`],Me={pharmacy:`pharmacy`,chemist:`pharmacy`,bakery:`bakery`,pastry:`bakery`,cafe:`cafe`,ice_cream:`cafe`,restaurant:`restaurant`,fast_food:`restaurant`,bar:`bar`,pub:`bar`,biergarten:`bar`,supermarket:`supermarket`,convenience:`supermarket`,greengrocer:`supermarket`,florist:`florist`,garden_centre:`florist`,hardware:`hardware`,doityourself:`hardware`,school:`school`,kindergarten:`school`,hospital:`clinic`,clinic:`clinic`,doctors:`clinic`,dentist:`dentist`,butcher:`butcher`,books:`books`,hairdresser:`hairdresser`,post_office:`post`,bicycle:`bikes`};function Ne(e,t,n){return z(e,t,n,Me)}function Pe(e,t,n){let r=null,i=45;for(let a of e){let e=Math.hypot(a.x-t,a.y-n);e<i&&(i=e,r=a)}return r}function Fe(t){let n=e.places[t.kind],r=Math.abs(Math.round(t.x)*73856093^Math.round(t.y)*19349663),i=n.cargo[r%n.cargo.length];return{what:i,line:e.cargoLine(i,n.to)}}var Ie=1e3,Le=1001,Re=1002,ze=1003,Be=1004,Ve=1005,He=1006,Ue=1007,We=1008,Ge=1009,Ke=1010,qe=1011,Je=1012,Ye=1013,Xe=1014,Ze=1015,Qe=1016,$e=1017,et=1018,tt=1020,nt=35902,rt=35899,it=1021,at=1022,ot=1023,st=1026,ct=1027,lt=1028,ut=1029,dt=1030,ft=1031,pt=1033,mt=33776,ht=33777,gt=33778,_t=33779,vt=35840,yt=35841,bt=35842,xt=35843,St=36196,Ct=37492,wt=37496,Tt=37488,Et=37489,Dt=37490,Ot=37491,kt=37808,At=37809,jt=37810,Mt=37811,Nt=37812,Pt=37813,Ft=37814,It=37815,Lt=37816,Rt=37817,zt=37818,Bt=37819,Vt=37820,Ht=37821,Ut=36492,Wt=36494,Gt=36495,Kt=36283,qt=36284,Jt=36285,Yt=36286,Xt=2300,Zt=2301,Qt=2302,$t=2303,en=2400,tn=2401,nn=2402,rn=3200,an=`srgb`,on=`srgb-linear`,sn=`linear`,cn=`srgb`,ln=7680,un=35044,dn=2e3;function fn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function pn(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function mn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function hn(){let e=mn(`canvas`);return e.style.display=`block`,e}var gn={};function _n(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function vn(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function U(...e){e=vn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function W(...e){e=vn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function yn(...e){let t=e.join(` `);t in gn||(gn[t]=!0,U(...e))}function bn(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var xn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Sn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Cn=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),wn=1234567,Tn=Math.PI/180,En=180/Math.PI;function Dn(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Cn[e&255]+Cn[e>>8&255]+Cn[e>>16&255]+Cn[e>>24&255]+`-`+Cn[t&255]+Cn[t>>8&255]+`-`+Cn[t>>16&15|64]+Cn[t>>24&255]+`-`+Cn[n&63|128]+Cn[n>>8&255]+`-`+Cn[n>>16&255]+Cn[n>>24&255]+Cn[r&255]+Cn[r>>8&255]+Cn[r>>16&255]+Cn[r>>24&255]).toLowerCase()}function G(e,t,n){return Math.max(t,Math.min(n,e))}function On(e,t){return(e%t+t)%t}function kn(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function An(e,t,n){return e===t?0:(n-e)/(t-e)}function jn(e,t,n){return(1-n)*e+n*t}function Mn(e,t,n,r){return jn(e,t,1-Math.exp(-n*r))}function Nn(e,t=1){return t-Math.abs(On(e,t*2)-t)}function Pn(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Fn(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function In(e,t){return e+Math.floor(Math.random()*(t-e+1))}function Ln(e,t){return e+Math.random()*(t-e)}function Rn(e){return e*(.5-Math.random())}function zn(e){e!==void 0&&(wn=e);let t=wn+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Bn(e){return e*Tn}function Vn(e){return e*En}function Hn(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Un(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Wn(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Gn(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:U(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Kn(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function qn(e,t){if(t.constructor===Float32Array)return e;let n=Kn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Jn(e,t){if(t.constructor===Float32Array)return e;let n=Kn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Yn={DEG2RAD:Tn,RAD2DEG:En,generateUUID:Dn,clamp:G,euclideanModulo:On,mapLinear:kn,inverseLerp:An,lerp:jn,damp:Mn,pingpong:Nn,smoothstep:Pn,smootherstep:Fn,randInt:In,randFloat:Ln,randFloatSpread:Rn,seededRandom:zn,degToRad:Bn,radToDeg:Vn,isPowerOfTwo:Hn,ceilPowerOfTwo:Un,floorPowerOfTwo:Wn,setQuaternionFromProperEuler:Gn,normalize:Jn,denormalize:qn},K=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=G(this.x,e.x,t.x),this.y=G(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=G(this.x,e,t),this.y=G(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(G(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(G(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Xn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:U(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(G(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Qn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Qn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=G(this.x,e.x,t.x),this.y=G(this.y,e.y,t.y),this.z=G(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=G(this.x,e,t),this.y=G(this.y,e,t),this.z=G(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(G(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Zn.copy(this).projectOnVector(e),this.sub(Zn)}reflect(e){return this.sub(Zn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(G(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zn=new q,Qn=new Xn,J=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return yn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply($n.makeScale(e,t)),this}rotate(e){return yn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply($n.makeRotation(-e)),this}translate(e,t){return yn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply($n.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},$n=new J,er=new J().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),tr=new J().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function nr(){let e={enabled:!0,workingColorSpace:on,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=rr(e.r),e.g=rr(e.g),e.b=rr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=ir(e.r),e.g=ir(e.g),e.b=ir(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?sn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[on]:{primaries:t,whitePoint:r,transfer:sn,toXYZ:er,fromXYZ:tr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:an},outputColorSpaceConfig:{drawingBufferColorSpace:an}},[an]:{primaries:t,whitePoint:r,transfer:cn,toXYZ:er,fromXYZ:tr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:an}}}),e}var Y=nr();function rr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function ir(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ar,or=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ar===void 0&&(ar=mn(`canvas`)),ar.width=e.width,ar.height=e.height;let t=ar.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ar}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=mn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=rr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(rr(t[e]/255)*255):t[e]=rr(t[e]);return{data:t,width:e.width,height:e.height}}return U(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},sr=0,cr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:sr++}),this.uuid=Dn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(lr(r[t].image)):e.push(lr(r[t]))}else e=lr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function lr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?or.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(U(`Texture: Unable to serialize Texture.`),{})}var ur=0,dr=new q,fr=class e extends Sn{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Le,i=Le,a=He,o=We,s=ot,c=Ge,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ur++}),this.uuid=Dn(),this.name=``,this.source=new cr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new K(0,0),this.repeat=new K(1,1),this.center=new K(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new J,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(dr).x}get height(){return this.source.getSize(dr).y}get depth(){return this.source.getSize(dr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){U(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?U(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ie:e.x-=Math.floor(e.x);break;case Le:e.x=e.x<0?0:1;break;case Re:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Ie:e.y-=Math.floor(e.y);break;case Le:e.y=e.y<0?0:1;break;case Re:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};fr.DEFAULT_IMAGE=null,fr.DEFAULT_MAPPING=300,fr.DEFAULT_ANISOTROPY=1;var pr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=G(this.x,e.x,t.x),this.y=G(this.y,e.y,t.y),this.z=G(this.z,e.z,t.z),this.w=G(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=G(this.x,e,t),this.y=G(this.y,e,t),this.z=G(this.z,e,t),this.w=G(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(G(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},mr=class extends Sn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:He,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new pr(0,0,e,t),this.scissorTest=!1,this.viewport=new pr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new fr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:He,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new cr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},hr=class extends mr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},gr=class extends fr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ze,this.minFilter=ze,this.wrapR=Le,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},_r=class extends fr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ze,this.minFilter=ze,this.wrapR=Le,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},vr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/yr.setFromMatrixColumn(e,0).length(),i=1/yr.setFromMatrixColumn(e,1).length(),a=1/yr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(xr,e,Sr)}lookAt(e,t,n){let r=this.elements;return Tr.subVectors(e,t),Tr.lengthSq()===0&&(Tr.z=1),Tr.normalize(),Cr.crossVectors(n,Tr),Cr.lengthSq()===0&&(Math.abs(n.z)===1?Tr.x+=1e-4:Tr.z+=1e-4,Tr.normalize(),Cr.crossVectors(n,Tr)),Cr.normalize(),wr.crossVectors(Tr,Cr),r[0]=Cr.x,r[4]=wr.x,r[8]=Tr.x,r[1]=Cr.y,r[5]=wr.y,r[9]=Tr.y,r[2]=Cr.z,r[6]=wr.z,r[10]=Tr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=yr.set(r[0],r[1],r[2]).length(),o=yr.set(r[4],r[5],r[6]).length(),s=yr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),br.copy(this);let c=1/a,l=1/o,u=1/s;return br.elements[0]*=c,br.elements[1]*=c,br.elements[2]*=c,br.elements[4]*=l,br.elements[5]*=l,br.elements[6]*=l,br.elements[8]*=u,br.elements[9]*=u,br.elements[10]*=u,t.setFromRotationMatrix(br),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=dn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=dn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},yr=new q,br=new vr,xr=new q(0,0,0),Sr=new q(1,1,1),Cr=new q,wr=new q,Tr=new q,Er=new vr,Dr=new Xn,Or=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(G(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-G(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(G(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-G(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(G(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-G(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:U(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Er.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Er,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Dr.setFromEuler(this),this.setFromQuaternion(Dr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Or.DEFAULT_ORDER=`XYZ`;var kr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Ar=0,jr=new q,Mr=new Xn,Nr=new vr,Pr=new q,Fr=new q,Ir=new q,Lr=new Xn,Rr=new q(1,0,0),zr=new q(0,1,0),Br=new q(0,0,1),Vr={type:`added`},Hr={type:`removed`},Ur={type:`childadded`,child:null},Wr={type:`childremoved`,child:null},Gr=class e extends Sn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ar++}),this.uuid=Dn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new q,n=new Or,r=new Xn,i=new q(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new vr},normalMatrix:{value:new J}}),this.matrix=new vr,this.matrixWorld=new vr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new kr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Mr.setFromAxisAngle(e,t),this.quaternion.multiply(Mr),this}rotateOnWorldAxis(e,t){return Mr.setFromAxisAngle(e,t),this.quaternion.premultiply(Mr),this}rotateX(e){return this.rotateOnAxis(Rr,e)}rotateY(e){return this.rotateOnAxis(zr,e)}rotateZ(e){return this.rotateOnAxis(Br,e)}translateOnAxis(e,t){return jr.copy(e).applyQuaternion(this.quaternion),this.position.add(jr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rr,e)}translateY(e){return this.translateOnAxis(zr,e)}translateZ(e){return this.translateOnAxis(Br,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Nr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Pr.copy(e):Pr.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nr.lookAt(Fr,Pr,this.up):Nr.lookAt(Pr,Fr,this.up),this.quaternion.setFromRotationMatrix(Nr),r&&(Nr.extractRotation(r.matrixWorld),Mr.setFromRotationMatrix(Nr),this.quaternion.premultiply(Mr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(W(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Vr),Ur.child=e,this.dispatchEvent(Ur),Ur.child=null):W(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Hr),Wr.child=e,this.dispatchEvent(Wr),Wr.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Nr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Nr.multiply(e.parent.matrixWorld)),e.applyMatrix4(Nr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Vr),Ur.child=e,this.dispatchEvent(Ur),Ur.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fr,e,Ir),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fr,Lr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Gr.DEFAULT_UP=new q(0,1,0),Gr.DEFAULT_MATRIX_AUTO_UPDATE=!0,Gr.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Kr=class extends Gr{constructor(){super(),this.isGroup=!0,this.type=`Group`}},qr={type:`move`},Jr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Kr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Kr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Kr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(qr)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Kr;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Yr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xr={h:0,s:0,l:0},Zr={h:0,s:0,l:0};function Qr(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var X=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=an){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Y.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Y.workingColorSpace){return this.r=e,this.g=t,this.b=n,Y.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Y.workingColorSpace){if(e=On(e,1),t=G(t,0,1),n=G(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Qr(i,r,e+1/3),this.g=Qr(i,r,e),this.b=Qr(i,r,e-1/3)}return Y.colorSpaceToWorking(this,r),this}setStyle(e,t=an){function n(t){t!==void 0&&parseFloat(t)<1&&U(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:U(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);U(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=an){let n=Yr[e.toLowerCase()];return n===void 0?U(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=rr(e.r),this.g=rr(e.g),this.b=rr(e.b),this}copyLinearToSRGB(e){return this.r=ir(e.r),this.g=ir(e.g),this.b=ir(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=an){return Y.workingToColorSpace($r.copy(this),e),Math.round(G($r.r*255,0,255))*65536+Math.round(G($r.g*255,0,255))*256+Math.round(G($r.b*255,0,255))}getHexString(e=an){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Y.workingColorSpace){Y.workingToColorSpace($r.copy(this),t);let n=$r.r,r=$r.g,i=$r.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Y.workingColorSpace){return Y.workingToColorSpace($r.copy(this),t),e.r=$r.r,e.g=$r.g,e.b=$r.b,e}getStyle(e=an){Y.workingToColorSpace($r.copy(this),e);let t=$r.r,n=$r.g,r=$r.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Xr),this.setHSL(Xr.h+e,Xr.s+t,Xr.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Xr),e.getHSL(Zr);let n=jn(Xr.h,Zr.h,t),r=jn(Xr.s,Zr.s,t),i=jn(Xr.l,Zr.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},$r=new X;X.NAMES=Yr;var ei=class extends Gr{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Or,this.environmentIntensity=1,this.environmentRotation=new Or,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ti=new q,ni=new q,ri=new q,ii=new q,ai=new q,oi=new q,si=new q,ci=new q,li=new q,ui=new q,di=new pr,fi=new pr,pi=new pr,mi=class e{constructor(e=new q,t=new q,n=new q){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ti.subVectors(e,t),r.cross(ti);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ti.subVectors(r,t),ni.subVectors(n,t),ri.subVectors(e,t);let a=ti.dot(ti),o=ti.dot(ni),s=ti.dot(ri),c=ni.dot(ni),l=ni.dot(ri),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ii)!==null&&ii.x>=0&&ii.y>=0&&ii.x+ii.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ii)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ii.x),s.addScaledVector(a,ii.y),s.addScaledVector(o,ii.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return di.setScalar(0),fi.setScalar(0),pi.setScalar(0),di.fromBufferAttribute(e,t),fi.fromBufferAttribute(e,n),pi.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(di,i.x),a.addScaledVector(fi,i.y),a.addScaledVector(pi,i.z),a}static isFrontFacing(e,t,n,r){return ti.subVectors(n,t),ni.subVectors(e,t),ti.cross(ni).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ti.subVectors(this.c,this.b),ni.subVectors(this.a,this.b),ti.cross(ni).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;ai.subVectors(r,n),oi.subVectors(i,n),ci.subVectors(e,n);let s=ai.dot(ci),c=oi.dot(ci);if(s<=0&&c<=0)return t.copy(n);li.subVectors(e,r);let l=ai.dot(li),u=oi.dot(li);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(ai,a);ui.subVectors(e,i);let f=ai.dot(ui),p=oi.dot(ui);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(oi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return si.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(si,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(ai,a).addScaledVector(oi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},hi=class{constructor(e=new q(1/0,1/0,1/0),t=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(_i.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(_i.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=_i.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,_i):_i.fromBufferAttribute(r,t),_i.applyMatrix4(e.matrixWorld),this.expandByPoint(_i);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),vi.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),vi.copy(e.boundingBox)),vi.applyMatrix4(e.matrixWorld),this.union(vi)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,_i),_i.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ti),Ei.subVectors(this.max,Ti),yi.subVectors(e.a,Ti),bi.subVectors(e.b,Ti),xi.subVectors(e.c,Ti),Si.subVectors(bi,yi),Ci.subVectors(xi,bi),wi.subVectors(yi,xi);let t=[0,-Si.z,Si.y,0,-Ci.z,Ci.y,0,-wi.z,wi.y,Si.z,0,-Si.x,Ci.z,0,-Ci.x,wi.z,0,-wi.x,-Si.y,Si.x,0,-Ci.y,Ci.x,0,-wi.y,wi.x,0];return!ki(t,yi,bi,xi,Ei)||(t=[1,0,0,0,1,0,0,0,1],!ki(t,yi,bi,xi,Ei))?!1:(Di.crossVectors(Si,Ci),t=[Di.x,Di.y,Di.z],ki(t,yi,bi,xi,Ei))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,_i).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(_i).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(gi)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},gi=[new q,new q,new q,new q,new q,new q,new q,new q],_i=new q,vi=new hi,yi=new q,bi=new q,xi=new q,Si=new q,Ci=new q,wi=new q,Ti=new q,Ei=new q,Di=new q,Oi=new q;function ki(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Oi.fromArray(e,a);let o=i.x*Math.abs(Oi.x)+i.y*Math.abs(Oi.y)+i.z*Math.abs(Oi.z),s=t.dot(Oi),c=n.dot(Oi),l=r.dot(Oi);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Ai=new q,ji=new K,Mi=0,Z=class extends Sn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Mi++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=un,this.updateRanges=[],this.gpuType=Ze,this.version=0,this._normalizationScale=e===void 0?void 0:Kn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ji.fromBufferAttribute(this,t),ji.applyMatrix3(e),this.setXY(t,ji.x,ji.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ai.fromBufferAttribute(this,t),Ai.applyMatrix3(e),this.setXYZ(t,Ai.x,Ai.y,Ai.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ai.fromBufferAttribute(this,t),Ai.applyMatrix4(e),this.setXYZ(t,Ai.x,Ai.y,Ai.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ai.fromBufferAttribute(this,t),Ai.applyNormalMatrix(e),this.setXYZ(t,Ai.x,Ai.y,Ai.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ai.fromBufferAttribute(this,t),Ai.transformDirection(e),this.setXYZ(t,Ai.x,Ai.y,Ai.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?qn(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Jn(e,this.array):Math.round(e*t)}},Ni=class extends Z{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Pi=class extends Z{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Fi=class extends Z{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ii=new hi,Li=new q,Ri=new q,zi=class{constructor(e=new q,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Ii.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Li.subVectors(e,this.center);let t=Li.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Li,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ri.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Li.copy(e.center).add(Ri)),this.expandByPoint(Li.copy(e.center).sub(Ri))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Bi=0,Vi=new vr,Hi=new Gr,Ui=new q,Wi=new hi,Gi=new hi,Ki=new q,qi=class e extends Sn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Bi++}),this.uuid=Dn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(fn(e)?Pi:Ni)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new J().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Vi.makeRotationFromQuaternion(e),this.applyMatrix4(Vi),this}rotateX(e){return Vi.makeRotationX(e),this.applyMatrix4(Vi),this}rotateY(e){return Vi.makeRotationY(e),this.applyMatrix4(Vi),this}rotateZ(e){return Vi.makeRotationZ(e),this.applyMatrix4(Vi),this}translate(e,t,n){return Vi.makeTranslation(e,t,n),this.applyMatrix4(Vi),this}scale(e,t,n){return Vi.makeScale(e,t,n),this.applyMatrix4(Vi),this}lookAt(e){return Hi.lookAt(e),Hi.updateMatrix(),this.applyMatrix4(Hi.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ui).negate(),this.translate(Ui.x,Ui.y,Ui.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Fi(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&U(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)W(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Wi.setFromBufferAttribute(n),this.morphTargetsRelative?(Ki.addVectors(this.boundingBox.min,Wi.min),this.boundingBox.expandByPoint(Ki),Ki.addVectors(this.boundingBox.max,Wi.max),this.boundingBox.expandByPoint(Ki)):(this.boundingBox.expandByPoint(Wi.min),this.boundingBox.expandByPoint(Wi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&W(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)W(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new q,1/0);else if(e){let n=this.boundingSphere.center;if(Wi.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Gi.setFromBufferAttribute(n),this.morphTargetsRelative?(Ki.addVectors(Wi.min,Gi.min),Wi.expandByPoint(Ki),Ki.addVectors(Wi.max,Gi.max),Wi.expandByPoint(Ki)):(Wi.expandByPoint(Gi.min),Wi.expandByPoint(Gi.max))}Wi.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Ki.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Ki));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Ki.fromBufferAttribute(a,t),o&&(Ui.fromBufferAttribute(e,t),Ki.add(Ui)),r=Math.max(r,n.distanceToSquared(Ki))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&W(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){W(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Z(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new q,s[e]=new q;let l=new q,u=new q,d=new q,f=new K,p=new K,m=new K,h=new q,g=new q;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new q,b=new q,x=new q,S=new q;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Z(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new q,i=new q,a=new q,o=new q,s=new q,c=new q,l=new q,u=new q;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ki.fromBufferAttribute(e,t),Ki.normalize(),e.setXYZ(t,Ki.x,Ki.y,Ki.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Z(a,r,i)}if(this.index===null)return U(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ji=new q,Yi=new q,Xi=new J,Zi=class{constructor(e=new q(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Ji.subVectors(n,t).cross(Yi.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Ji),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Xi.getNormalMatrix(e),r=this.coplanarPoint(Ji).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Qi=0,$i=class extends Sn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Qi++}),this.uuid=Dn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new X(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ln,this.stencilZFail=ln,this.stencilZPass=ln,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){U(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?U(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new X().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Zi().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new K().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new K().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ea=new q,ta=new q,na=new q,ra=new q,ia=class{constructor(e=new q,t=new q(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ea)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ea.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ea.copy(this.origin).addScaledVector(this.direction,t),ea.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ta.copy(e).add(t).multiplyScalar(.5),na.copy(t).sub(e).normalize(),ra.copy(this.origin).sub(ta);let i=e.distanceTo(t)*.5,a=-this.direction.dot(na),o=ra.dot(this.direction),s=-ra.dot(na),c=ra.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ta).addScaledVector(na,d),f}intersectSphere(e,t){if(e.radius<0)return null;ea.subVectors(e.center,this.origin);let n=ea.dot(this.direction),r=ea.dot(ea)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ea)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,ne=O-P*A,re=k-F*A,ie=j-P*N,ae=M-F*N,L=ie*re-ae*ne,oe=ee*ae-te*ie,se=ne*te-re*ee;if(r){if(L<0||oe<0||se<0)return null}else if((L<0||oe<0||se<0)&&(L>0||oe>0||se>0))return null;let ce=L+oe+se;if(ce===0)return null;let le=I*(L*D+oe*A+se*N);return(ce>0?le<0:le>0)?null:this.at(le/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},aa=class extends $i{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new X(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Or,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},oa=new vr,sa=new ia,ca=new zi,la=new q,ua=new q,da=new q,fa=new q,pa=new q,ma=new q,ha=new q,ga=new q,_a=class extends Gr{constructor(e=new qi,t=new aa){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ma.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(pa.fromBufferAttribute(s,e),a?ma.addScaledVector(pa,r):ma.addScaledVector(pa.sub(t),r))}t.add(ma)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ca.copy(n.boundingSphere),ca.applyMatrix4(i),sa.copy(e.ray).recast(e.near),ca.containsPoint(sa.origin)===!1&&(sa.intersectSphere(ca,la)===null||sa.origin.distanceToSquared(la)>(e.far-e.near)**2)||(oa.copy(i).invert(),sa.copy(e.ray).applyMatrix4(oa),(n.boundingBox===null||sa.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,sa)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=ya(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=ya(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=ya(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=ya(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function va(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;ga.copy(s),ga.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(ga);return l<n.near||l>n.far?null:{distance:l,point:ga.clone(),object:e}}function ya(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ua),e.getVertexPosition(c,da),e.getVertexPosition(l,fa);let u=va(e,t,n,r,ua,da,fa,ha);if(u){let e=new q;mi.getBarycoord(ha,ua,da,fa,e),i&&(u.uv=mi.getInterpolatedAttribute(i,s,c,l,e,new K)),a&&(u.uv1=mi.getInterpolatedAttribute(a,s,c,l,e,new K)),o&&(u.normal=mi.getInterpolatedAttribute(o,s,c,l,e,new q),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new q,materialIndex:0};mi.getNormal(ua,da,fa,t.normal),u.face=t,u.barycoord=e}return u}var ba=class extends fr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=ze,l=ze,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xa=class extends Z{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Sa=new vr,Ca=new vr,wa=[],Ta=new hi,Ea=new vr,Da=new _a,Oa=new zi,ka=class extends _a{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xa(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ea)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new hi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sa),Ta.copy(e.boundingBox).applyMatrix4(Sa),this.boundingBox.union(Ta)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new zi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sa),Oa.copy(e.boundingSphere).applyMatrix4(Sa),this.boundingSphere.union(Oa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Da.geometry=this.geometry,Da.material=this.material,Da.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Oa.copy(this.boundingSphere),Oa.applyMatrix4(n),e.ray.intersectsSphere(Oa)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Sa),Ca.multiplyMatrices(n,Sa),Da.matrixWorld=Ca,Da.raycast(e,wa);for(let e=0,n=wa.length;e<n;e++){let n=wa[e];n.instanceId=i,n.object=this,t.push(n)}wa.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new xa(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ba(new Float32Array(r*this.count),r,this.count,lt,Ze));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Aa=new zi,ja=new K(.5,.5),Ma=new q,Na=class{constructor(e=new Zi,t=new Zi,n=new Zi,r=new Zi,i=new Zi,a=new Zi){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=dn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Aa.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Aa.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Aa)}intersectsSprite(e){return Aa.center.set(0,0,0),Aa.radius=.7071067811865476+ja.distanceTo(e.center),Aa.applyMatrix4(e.matrixWorld),this.intersectsSphere(Aa)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Ma.x=r.normal.x>0?e.max.x:e.min.x,Ma.y=r.normal.y>0?e.max.y:e.min.y,Ma.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Ma)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Pa=new vr,Fa=class e{constructor(){this.coordinateSystem=dn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Pa.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Na),n[e].setFromProjectionMatrix(Pa,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Na),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Ia=class extends $i{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new X(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},La=new vr,Ra=new ia,za=new zi,Ba=new q,Va=class extends Gr{constructor(e=new qi,t=new Ia){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),za.copy(n.boundingSphere),za.applyMatrix4(r),za.radius+=i,e.ray.intersectsSphere(za)===!1)return;La.copy(r).invert(),Ra.copy(e.ray).applyMatrix4(La);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Ba.fromBufferAttribute(l,n),Ha(Ba,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Ba.fromBufferAttribute(l,a),Ha(Ba,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ha(e,t,n,r,i,a,o){let s=Ra.distanceSqToPoint(e);if(s<n){let n=new q;Ra.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ua=class extends fr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Wa=class extends fr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ga=class extends fr{constructor(e,t,n=Xe,r,i,a,o=ze,s=ze,c,l=st,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new cr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ka=class extends Ga{constructor(e,t=Xe,n=301,r,i,a=ze,o=ze,s,c=st){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},qa=class extends fr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ja=class e extends qi{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Fi(c,3)),this.setAttribute(`normal`,new Fi(l,3)),this.setAttribute(`uv`,new Fi(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new q;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ya=class e extends qi{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new q,l=new K;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new Fi(a,3)),this.setAttribute(`normal`,new Fi(o,3)),this.setAttribute(`uv`,new Fi(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Xa=class e extends qi{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new Fi(u,3)),this.setAttribute(`normal`,new Fi(d,3)),this.setAttribute(`uv`,new Fi(f,2));function _(){let a=new q,_=new q,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new K,m=new q,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Za=class e extends Xa{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Qa=class e extends qi{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new Fi(i,3)),this.setAttribute(`normal`,new Fi(i.slice(),3)),this.setAttribute(`uv`,new Fi(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new q,r=new q,i=new q;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new q;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new q;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new q,t=new q,n=new q,r=new q,o=new K,s=new K,c=new K;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},$a=class e extends Qa{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}};function eo(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=to(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=co(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return ro(a,o,n,s,c,l,0),o}function to(e,t,n,r,i){let a;if(i===No(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Ao(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Ao(i/r|0,e[i],e[i+1],a);return a&&So(a,a.next)&&(jo(a),a=a.next),a}function no(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(So(n,n.next)||xo(n.prev,n,n.next)===0)){if(jo(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function ro(e,t,n,r,i,a,o){if(!e)return;!o&&a&&mo(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?ao(e,r,i,a):io(e))t.push(c.i,e.i,l.i),jo(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=oo(no(e),t),ro(e,t,n,r,i,a,2)):o===2&&so(e,t,n,r,i,a):ro(no(e),t,n,r,i,a,1);break}}}function io(e){let t=e.prev,n=e,r=e.next;if(xo(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&yo(i,s,a,c,o,l,m.x,m.y)&&xo(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ao(e,t,n,r){let i=e.prev,a=e,o=e.next;if(xo(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=go(p,m,t,n,r),v=go(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&yo(s,u,c,d,l,f,y.x,y.y)&&xo(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&yo(s,u,c,d,l,f,b.x,b.y)&&xo(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&yo(s,u,c,d,l,f,y.x,y.y)&&xo(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&yo(s,u,c,d,l,f,b.x,b.y)&&xo(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function oo(e,t){let n=e;do{let r=n.prev,i=n.next.next;!So(r,i)&&Co(r,n,n.next,i)&&Do(r,i)&&Do(i,r)&&(t.push(r.i,n.i,i.i),jo(n),jo(n.next),n=e=i),n=n.next}while(n!==e);return no(n)}function so(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&bo(o,e)){let s=ko(o,e);o=no(o,o.next),s=no(s,s.next),ro(o,t,n,r,i,a,0),ro(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function co(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=to(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(_o(o))}i.sort(lo);for(let e=0;e<i.length;e++)n=uo(i[e],n);return n}function lo(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function uo(e,t){let n=fo(e,t);if(!n)return t;let r=ko(n,e);return no(r,r.next),no(n,n.next)}function fo(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(So(e,n))return n;do{if(So(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&vo(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Do(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&po(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function po(e,t){return xo(e.prev,e,t.prev)<0&&xo(t.next,e,e.next)<0}function mo(e,t,n,r){let i=e;do i.z===0&&(i.z=go(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,ho(i)}function ho(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function go(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function _o(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function vo(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function yo(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&vo(e,t,n,r,i,a,o,s)}function bo(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Eo(e,t)&&(Do(e,t)&&Do(t,e)&&Oo(e,t)&&(xo(e.prev,e,t.prev)||xo(e,t.prev,t))||So(e,t)&&xo(e.prev,e,e.next)>0&&xo(t.prev,t,t.next)>0)}function xo(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function So(e,t){return e.x===t.x&&e.y===t.y}function Co(e,t,n,r){let i=To(xo(e,t,n)),a=To(xo(e,t,r)),o=To(xo(n,r,e)),s=To(xo(n,r,t));return!!(i!==a&&o!==s||i===0&&wo(e,n,t)||a===0&&wo(e,r,t)||o===0&&wo(n,e,r)||s===0&&wo(n,t,r))}function wo(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function To(e){return e>0?1:e<0?-1:0}function Eo(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Co(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Do(e,t){return xo(e.prev,e,e.next)<0?xo(e,t,e.next)>=0&&xo(e,e.prev,t)>=0:xo(e,t,e.prev)<0||xo(e,e.next,t)<0}function Oo(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function ko(e,t){let n=Mo(e.i,e.x,e.y),r=Mo(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Ao(e,t,n,r){let i=Mo(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function jo(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Mo(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function No(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Po=class{static triangulate(e,t,n=2){return eo(e,t,n)}},Fo=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Io(e),Lo(n,e);let a=e.length;t.forEach(Io);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Lo(n,t[e]);let o=Po.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Io(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Lo(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Ro=class e extends Qa{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},zo=class e extends qi{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Fi(p,3)),this.setAttribute(`normal`,new Fi(m,3)),this.setAttribute(`uv`,new Fi(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Bo=class e extends qi{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new q,p=new K;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new Fi(s,3)),this.setAttribute(`normal`,new Fi(c,3)),this.setAttribute(`uv`,new Fi(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Vo=class e extends qi{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new q,d=new q,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Fi(p,3)),this.setAttribute(`normal`,new Fi(m,3)),this.setAttribute(`uv`,new Fi(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Ho=class e extends qi{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new q,f=new q,p=new q;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new Fi(c,3)),this.setAttribute(`normal`,new Fi(l,3)),this.setAttribute(`uv`,new Fi(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Uo(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Go(i))i.isRenderTargetTexture?(U(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Go(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Wo(e){let t={};for(let n=0;n<e.length;n++){let r=Uo(e[n]);for(let e in r)t[e]=r[e]}return t}function Go(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Ko(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function qo(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Y.workingColorSpace}var Jo={clone:Uo,merge:Wo},Yo=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xo=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zo=class extends $i{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Yo,this.fragmentShader=Xo,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Uo(e.uniforms),this.uniformsGroups=Ko(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new X().setHex(r.value);break;case`v2`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new pr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new J().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new vr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Qo=class extends Zo{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},$o=class extends $i{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new X(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new X(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Or,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},es=class extends $i{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=rn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ts=class extends $i{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ns(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function rs(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var is=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},as=class extends is{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:en,endingEnd:en}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case tn:i=e,o=2*t-n;break;case nn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case tn:a=e,s=2*n-t;break;case nn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},os=class extends is{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ss=class extends is{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},cs=class extends is{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ds(n,t,g,y,r);i[p]=ls(x,o,_,b,m)}return i}};function ls(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function us(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ds(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=ls(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=us(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var fs=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=ns(t,this.TimeBufferType),this.values=ns(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ns(e.times,Array),values:ns(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),rs(e.settings)&&(n.settings={inTangents:ns(e.settings.inTangents,Array),outTangents:ns(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ss(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new os(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new as(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new cs(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Xt:t=this.InterpolantFactoryMethodDiscrete;break;case Zt:t=this.InterpolantFactoryMethodLinear;break;case Qt:t=this.InterpolantFactoryMethodSmooth;break;case $t:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return U(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Xt;case this.InterpolantFactoryMethodLinear:return Zt;case this.InterpolantFactoryMethodSmooth:return Qt;case this.InterpolantFactoryMethodBezier:return $t}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;rs(this.settings)&&(ps(this.settings.inTangents,e),ps(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;rs(this.settings)&&(ms(this.settings.inTangents,e),ms(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(W(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(W(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){W(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){W(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&pn(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){W(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Qt,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,rs(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function ps(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function ms(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}fs.prototype.ValueTypeName=``,fs.prototype.TimeBufferType=Float32Array,fs.prototype.ValueBufferType=Float32Array,fs.prototype.DefaultInterpolation=Zt;var hs=class extends fs{constructor(e,t,n){super(e,t,n)}};hs.prototype.ValueTypeName=`bool`,hs.prototype.ValueBufferType=Array,hs.prototype.DefaultInterpolation=Xt,hs.prototype.InterpolantFactoryMethodLinear=void 0,hs.prototype.InterpolantFactoryMethodSmooth=void 0;var gs=class extends fs{constructor(e,t,n,r){super(e,t,n,r)}};gs.prototype.ValueTypeName=`color`;var _s=class extends fs{constructor(e,t,n,r){super(e,t,n,r)}};_s.prototype.ValueTypeName=`number`;var vs=class extends is{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Xn.slerpFlat(i,0,a,c-o,a,c,s);return i}},ys=class extends fs{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new vs(this.times,this.values,this.getValueSize(),e)}};ys.prototype.ValueTypeName=`quaternion`,ys.prototype.InterpolantFactoryMethodSmooth=void 0;var bs=class extends fs{constructor(e,t,n){super(e,t,n)}};bs.prototype.ValueTypeName=`string`,bs.prototype.ValueBufferType=Array,bs.prototype.DefaultInterpolation=Xt,bs.prototype.InterpolantFactoryMethodLinear=void 0,bs.prototype.InterpolantFactoryMethodSmooth=void 0;var xs=class extends fs{constructor(e,t,n,r){super(e,t,n,r)}};xs.prototype.ValueTypeName=`vector`;var Ss=class extends Gr{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new X(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Cs=class extends Ss{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Gr.DEFAULT_UP),this.updateMatrix(),this.groundColor=new X(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},ws=new vr,Ts=new q,Es=new q,Ds=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new K(512,512),this.mapType=Ge,this.map=null,this.mapPass=null,this.matrix=new vr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Na,this._frameExtents=new K(1,1),this._viewportCount=1,this._viewports=[new pr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ts.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ts),Es.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Es),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){ws.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(ws,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ws)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Os=new q,ks=new Xn,As=new q,js=class extends Gr{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new vr,this.projectionMatrix=new vr,this.projectionMatrixInverse=new vr,this.coordinateSystem=dn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Os,ks,As),As.x===1&&As.y===1&&As.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Os,ks,As.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Os,ks,As),As.x===1&&As.y===1&&As.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Os,ks,As.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ms=new q,Ns=new K,Ps=new K,Fs=class extends js{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=En*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Tn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return En*2*Math.atan(Math.tan(Tn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ms.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ms.x,Ms.y).multiplyScalar(-e/Ms.z),Ms.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ms.x,Ms.y).multiplyScalar(-e/Ms.z)}getViewSize(e,t){return this.getViewBounds(e,Ns,Ps),t.subVectors(Ps,Ns)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Tn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Is=class extends js{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ls=class extends Ds{constructor(){super(new Is(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Rs=class extends Ss{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Gr.DEFAULT_UP),this.updateMatrix(),this.target=new Gr,this.shadow=new Ls}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},zs=-90,Bs=1,Vs=class extends Gr{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Fs(zs,Bs,e,t);r.layers=this.layers,this.add(r);let i=new Fs(zs,Bs,e,t);i.layers=this.layers,this.add(i);let a=new Fs(zs,Bs,e,t);a.layers=this.layers,this.add(a);let o=new Fs(zs,Bs,e,t);o.layers=this.layers,this.add(o);let s=new Fs(zs,Bs,e,t);s.layers=this.layers,this.add(s);let c=new Fs(zs,Bs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Hs=class extends Fs{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Us=`\\[\\]\\.:\\/`,Ws=RegExp(`[\\[\\]\\.:\\/]`,`g`),Gs=`[^\\[\\]\\.:\\/]`,Ks=`[^`+Us.replace(`\\.`,``)+`]`,qs=`((?:WC+[\\/:])*)`.replace(`WC`,Gs),Js=`(WCOD+)?`.replace(`WCOD`,Ks),Ys=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Gs),Xs=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Gs),Zs=RegExp(`^`+qs+Js+Ys+Xs+`$`),Qs=[`material`,`materials`,`bones`,`map`],$s=class{constructor(e,t,n){let r=n||ec.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ec=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Ws,``)}static parseTrackName(e){let t=Zs.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Qs.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){U(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){W(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){W(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){W(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){W(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){W(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){W(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){W(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;W(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){W(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){W(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ec.Composite=$s,ec.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ec.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ec.prototype.GetterByBindingType=[ec.prototype._getValue_direct,ec.prototype._getValue_array,ec.prototype._getValue_arrayElement,ec.prototype._getValue_toArray],ec.prototype.SetterByBindingTypeAndVersioning=[[ec.prototype._setValue_direct,ec.prototype._setValue_direct_setNeedsUpdate,ec.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ec.prototype._setValue_array,ec.prototype._setValue_array_setNeedsUpdate,ec.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ec.prototype._setValue_arrayElement,ec.prototype._setValue_arrayElement_setNeedsUpdate,ec.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ec.prototype._setValue_fromArray,ec.prototype._setValue_fromArray_setNeedsUpdate,ec.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function tc(e,t,n,r){let i=nc(r);switch(n){case it:return e*t;case lt:return e*t/i.components*i.byteLength;case ut:return e*t/i.components*i.byteLength;case dt:return e*t*2/i.components*i.byteLength;case ft:return e*t*2/i.components*i.byteLength;case at:return e*t*3/i.components*i.byteLength;case ot:return e*t*4/i.components*i.byteLength;case pt:return e*t*4/i.components*i.byteLength;case mt:case ht:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case gt:case _t:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case yt:case xt:return Math.max(e,16)*Math.max(t,8)/4;case vt:case bt:return Math.max(e,8)*Math.max(t,8)/2;case St:case Ct:case Tt:case Et:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case wt:case Dt:case Ot:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case kt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case At:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case jt:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Mt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Nt:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Pt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Ft:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case It:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Lt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Rt:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case zt:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Bt:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Vt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Ht:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ut:case Wt:case Gt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Kt:case qt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Jt:case Yt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function nc(e){switch(e){case Ge:case Ke:return{byteLength:1,components:1};case Je:case qe:case Qe:return{byteLength:2,components:1};case $e:case et:return{byteLength:2,components:4};case Xe:case Ye:case Ze:return{byteLength:4,components:1};case nt:case rt:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?U(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function rc(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function ic(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},$={common:{diffuse:{value:new X(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new J},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new J}},envmap:{envMap:{value:null},envMapRotation:{value:new J},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new J}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new J}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new J},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new J},normalScale:{value:new K(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new J},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new J}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new J}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new J}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new X(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0},uvTransform:{value:new J}},sprite:{diffuse:{value:new X(16777215)},opacity:{value:1},center:{value:new K(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new J},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0}}},ac={basic:{uniforms:Wo([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:Wo([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:Wo([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:Wo([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:Wo([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new X(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:Wo([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:Wo([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:Wo([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:Wo([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:Wo([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:Wo([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new J},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new J}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:Wo([$.common,$.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:Wo([$.lights,$.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};ac.physical={uniforms:Wo([ac.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new J},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new J},clearcoatNormalScale:{value:new K(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new J},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new J},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new J},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new J},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new J},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new J},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new J},transmissionSamplerSize:{value:new K},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new J},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new J},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new J},anisotropyVector:{value:new K},anisotropyMap:{value:null},anisotropyMapTransform:{value:new J}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var oc={r:0,b:0,g:0},sc=new vr,cc=new J;cc.set(-1,0,0,0,1,0,0,0,1);function lc(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new _a(new Ja(1,1,1),new Zo({name:`BackgroundCubeMaterial`,uniforms:Uo(ac.backgroundCube.uniforms),vertexShader:ac.backgroundCube.vertexShader,fragmentShader:ac.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(sc.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(cc),l.material.toneMapped=Y.getTransfer(i.colorSpace)!==cn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new _a(new zo(2,2),new Zo({name:`BackgroundMaterial`,uniforms:Uo(ac.background.uniforms),vertexShader:ac.background.vertexShader,fragmentShader:ac.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Y.getTransfer(i.colorSpace)!==cn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(oc,qo(e)),n.buffers.color.setClear(oc.r,oc.g,oc.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function uc(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function dc(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function fc(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(U(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&U(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&U(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function pc(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Zi,s=new J,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var mc=class extends hr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ua(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ja(5,5,5),i=new Zo({name:`CubemapFromEquirect`,uniforms:Uo(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new _a(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=He),new Vs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},hc=256,gc=3,_c=20,vc=256,yc=16,bc=3,xc=new q,Sc=new X,Cc=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Vs(1,10,null),this._boxMesh=new _a(new Ja(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=xc}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Sc));let h=new Vs(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ac(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=kc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(hc,Wn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?hc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=wc(e,!1,!1),n=Math.log2(e)-gc;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=wc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ac()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=kc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ec(),this._integrationMaterial=Dc());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/yc);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-bc)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(vc*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Oc());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function wc(e,t,n){return new mc(e,{minFilter:We,generateMipmaps:t,type:Qe,colorSpace:on,depthBuffer:n})}function Tc(e,t,n){return new Zo({name:e,uniforms:t,vertexShader:Q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Ec(){return Tc(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${vc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Dc(){return Tc(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:yc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Oc(){return Tc(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_c}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function kc(){return Tc(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ac(){return Tc(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function jc(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new mc(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Cc(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Cc(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Mc(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&yn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Nc(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Pi:Ni)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Pc(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Fc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:W(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Ic(e,t,n){let r=new WeakMap,i=new pr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new gr(h,p,m,u);g.type=Ze,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new K(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Lc(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Rc={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function zc(e,t,n,r,i,a){let o=new hr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new qi;u.setAttribute(`position`,new Fi([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Fi([0,2,0,0,2,0],2));let d=new Qo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new _a(u,d),p=new Is(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new hr(t,n,{type:Qe,depthBuffer:!1,stencilBuffer:!1}),c=new hr(t,n,{type:Qe,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Ga(t,n),a===!0&&(l.format=ct,l.type=tt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Y.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Rc[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Bc=new fr,Vc=new Ga(1,1),Hc=new Ka(1),Uc=new gr,Wc=new _r,Gc=new Ua,Kc=[],qc=[],Jc=new Float32Array(16),Yc=new Float32Array(9),Xc=new Float32Array(4);function Zc(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Kc[i];if(a===void 0&&(a=new Float32Array(i),Kc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Qc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function $c(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function el(e,t){let n=qc[t];n===void 0&&(n=new Int32Array(t),qc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function tl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function nl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Qc(n,t))return;e.uniform2fv(this.addr,t),$c(n,t)}}function rl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Qc(n,t))return;e.uniform3fv(this.addr,t),$c(n,t)}}function il(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Qc(n,t))return;e.uniform4fv(this.addr,t),$c(n,t)}}function al(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Qc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),$c(n,t)}else{if(Qc(n,r))return;Xc.set(r),e.uniformMatrix2fv(this.addr,!1,Xc),$c(n,r)}}function ol(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Qc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),$c(n,t)}else{if(Qc(n,r))return;Yc.set(r),e.uniformMatrix3fv(this.addr,!1,Yc),$c(n,r)}}function sl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Qc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),$c(n,t)}else{if(Qc(n,r))return;Jc.set(r),e.uniformMatrix4fv(this.addr,!1,Jc),$c(n,r)}}function cl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function ll(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Qc(n,t))return;e.uniform2iv(this.addr,t),$c(n,t)}}function ul(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Qc(n,t))return;e.uniform3iv(this.addr,t),$c(n,t)}}function dl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Qc(n,t))return;e.uniform4iv(this.addr,t),$c(n,t)}}function fl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function pl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Qc(n,t))return;e.uniform2uiv(this.addr,t),$c(n,t)}}function ml(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Qc(n,t))return;e.uniform3uiv(this.addr,t),$c(n,t)}}function hl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Qc(n,t))return;e.uniform4uiv(this.addr,t),$c(n,t)}}function gl(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function _l(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?gl(Vc):Bc,n.setTexture2D(t||a,i)}function vl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Wc,i)}function yl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?gl(Hc):Gc,n.setTextureCube(t||a,i)}function bl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Uc,i)}function xl(e){switch(e){case 5126:return tl;case 35664:return nl;case 35665:return rl;case 35666:return il;case 35674:return al;case 35675:return ol;case 35676:return sl;case 5124:case 35670:return cl;case 35667:case 35671:return ll;case 35668:case 35672:return ul;case 35669:case 35673:return dl;case 5125:return fl;case 36294:return pl;case 36295:return ml;case 36296:return hl;case 35678:case 36198:case 36298:case 36306:case 35682:return _l;case 35679:case 36299:case 36307:return vl;case 35680:case 36300:case 36308:case 36293:return yl;case 36289:case 36303:case 36311:case 36292:return bl}}function Sl(e,t){e.uniform1fv(this.addr,t)}function Cl(e,t){let n=Zc(t,this.size,2);e.uniform2fv(this.addr,n)}function wl(e,t){let n=Zc(t,this.size,3);e.uniform3fv(this.addr,n)}function Tl(e,t){let n=Zc(t,this.size,4);e.uniform4fv(this.addr,n)}function El(e,t){let n=Zc(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Dl(e,t){let n=Zc(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ol(e,t){let n=Zc(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function kl(e,t){e.uniform1iv(this.addr,t)}function Al(e,t){e.uniform2iv(this.addr,t)}function jl(e,t){e.uniform3iv(this.addr,t)}function Ml(e,t){e.uniform4iv(this.addr,t)}function Nl(e,t){e.uniform1uiv(this.addr,t)}function Pl(e,t){e.uniform2uiv(this.addr,t)}function Fl(e,t){e.uniform3uiv(this.addr,t)}function Il(e,t){e.uniform4uiv(this.addr,t)}function Ll(e,t,n){let r=this.cache,i=t.length,a=el(n,i);Qc(r,a)||(e.uniform1iv(this.addr,a),$c(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?gl(Vc):Bc;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Rl(e,t,n){let r=this.cache,i=t.length,a=el(n,i);Qc(r,a)||(e.uniform1iv(this.addr,a),$c(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Wc,a[e])}function zl(e,t,n){let r=this.cache,i=t.length,a=el(n,i);Qc(r,a)||(e.uniform1iv(this.addr,a),$c(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?gl(Hc):Gc;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Bl(e,t,n){let r=this.cache,i=t.length,a=el(n,i);Qc(r,a)||(e.uniform1iv(this.addr,a),$c(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Uc,a[e])}function Vl(e){switch(e){case 5126:return Sl;case 35664:return Cl;case 35665:return wl;case 35666:return Tl;case 35674:return El;case 35675:return Dl;case 35676:return Ol;case 5124:case 35670:return kl;case 35667:case 35671:return Al;case 35668:case 35672:return jl;case 35669:case 35673:return Ml;case 5125:return Nl;case 36294:return Pl;case 36295:return Fl;case 36296:return Il;case 35678:case 36198:case 36298:case 36306:case 35682:return Ll;case 35679:case 36299:case 36307:return Rl;case 35680:case 36300:case 36308:case 36293:return zl;case 36289:case 36303:case 36311:case 36292:return Bl}}var Hl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=xl(t.type)}},Ul=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Vl(t.type)}},Wl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Gl=/(\w+)(\])?(\[|\.)?/g;function Kl(e,t){e.seq.push(t),e.map[t.id]=t}function ql(e,t,n){let r=e.name,i=r.length;for(Gl.lastIndex=0;;){let a=Gl.exec(r),o=Gl.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Kl(n,l===void 0?new Hl(s,e,t):new Ul(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Wl(s),Kl(n,e)),n=e}}}var Jl=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);ql(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Yl(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Xl=37297,Zl=0;function Ql(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var $l=new J;function eu(e){Y._getMatrix($l,Y.workingColorSpace,e);let t=`mat3( ${$l.elements.map(e=>e.toFixed(4))} )`;switch(Y.getTransfer(e)){case sn:return[t,`LinearTransferOETF`];case cn:return[t,`sRGBTransferOETF`];default:return U(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function tu(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Ql(e.getShaderSource(t),r)}return i}function nu(e,t){let n=eu(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var ru={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function iu(e,t){let n=ru[t];return n===void 0?(U(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var au=new q;function ou(){return Y.getLuminanceCoefficients(au),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${au.x.toFixed(4)}, ${au.y.toFixed(4)}, ${au.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function su(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(uu).join(`
`)}function cu(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function lu(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function uu(e){return e!==``}function du(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function fu(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var pu=/^[ \t]*#include +<([\w\d./]+)>/gm;function mu(e){return e.replace(pu,hu)}function hu(e,t){let n=Q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return mu(n)}var gu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _u(e){return e.replace(gu,vu)}function vu(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function yu(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var bu={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function xu(e){return bu[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Su={302:`ENVMAP_MODE_REFRACTION`};function Cu(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Su[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var wu={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Tu(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:wu[e.combine]||`ENVMAP_BLENDING_NONE`}function Eu(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=xu(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Cu(n),d=Tu(n),f=su(n),p=cu(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(uu).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(uu).join(`
`),g.length>0&&(g+=`
`)):(h=[yu(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(uu).join(`
`),g=[yu(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:iu(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,nu(`linearToOutputTexel`,n.outputColorSpace),ou(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(uu).join(`
`)),o=mu(o),o=du(o,n),o=fu(o,n),s=mu(s),s=du(s,n),s=fu(s,n),o=_u(o),s=_u(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Yl(i,i.VERTEX_SHADER,v),x=Yl(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=tu(i,b,`vertex`),n=tu(i,x,`fragment`);W(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):U(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Jl(i,m),w=lu(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Xl)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Zl++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Du=0,Ou=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ku(e),t.set(e,n)),n}},ku=class{constructor(e){this.id=Du++,this.code=e,this.usedTimes=0}};function Au(e){return e===1030||e===37490||e===36285}function ju(e,t,n,r,i,a){let o=new kr,s=new Ou,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&U(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=ac[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,ee=I&&b.isPMREMTexture===!0,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,ie=!!i.normalMap,ae=!!i.displacementMap,L=!!i.emissiveMap,oe=!!i.metalnessMap,se=!!i.roughnessMap,ce=i.anisotropy>0,le=i.clearcoat>0,ue=i.diffuseRoughness>0,de=i.dispersion>0,fe=i.retroreflectivity>0,pe=i.iridescence>0,me=i.sheen>0,he=i.transmission>0,ge=ce&&!!i.anisotropyMap,_e=le&&!!i.clearcoatMap,R=le&&!!i.clearcoatNormalMap,ve=le&&!!i.clearcoatRoughnessMap,ye=ue&&!!i.diffuseRoughnessMap,z=pe&&!!i.iridescenceMap,be=pe&&!!i.iridescenceThicknessMap,xe=me&&!!i.sheenColorMap,Se=me&&!!i.sheenRoughnessMap,B=!!i.specularMap,Ce=!!i.specularColorMap,V=!!i.specularIntensityMap,H=he&&!!i.transmissionMap,we=he&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,De=i.alphaTest>0,Oe=!!i.alphaHash,ke=!!i.extensions,Ae=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ae=e.toneMapping);let je=ee?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Me={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Y.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:ee,envMapMaxLod:ee?je.length-1:null,envMapSize:ee?je[0].width:null,aoMap:te,lightMap:ne,bumpMap:re,normalMap:ie,displacementMap:ae,emissiveMap:L,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,packedNormalMap:ie&&i.normalMapType===0&&Au(i.normalMap.format),metalnessMap:oe,roughnessMap:se,anisotropy:ce,anisotropyMap:ge,clearcoat:le,clearcoatMap:_e,clearcoatNormalMap:R,clearcoatRoughnessMap:ve,diffuseRoughness:ue,diffuseRoughnessMap:ye,dispersion:de,retroreflection:fe,iridescence:pe,iridescenceMap:z,iridescenceThicknessMap:be,sheen:me,sheenColorMap:xe,sheenRoughnessMap:Se,specularMap:B,specularColorMap:Ce,specularIntensityMap:V,transmission:he,transmissionMap:H,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:De,alphaHash:Oe,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:te&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:ie&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:L&&p(i.emissiveMap.channel),metalnessMapUv:oe&&p(i.metalnessMap.channel),roughnessMapUv:se&&p(i.roughnessMap.channel),anisotropyMapUv:ge&&p(i.anisotropyMap.channel),clearcoatMapUv:_e&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:R&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ye&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:z&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:be&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Se&&p(i.sheenRoughnessMap.channel),specularMapUv:B&&p(i.specularMap.channel),specularColorMapUv:Ce&&p(i.specularColorMap.channel),specularIntensityMapUv:V&&p(i.specularIntensityMap.channel),transmissionMapUv:H&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ie||ce),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Ee),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ae,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Y.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:L&&i.emissiveMap.isVideoTexture===!0&&Y.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ke&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ke&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Me.vertexUv1s=c.has(1),Me.vertexUv2s=c.has(2),Me.vertexUv3s=c.has(3),c.clear(),Me}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=ac[t];n=Jo.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Eu(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Mu(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Nu(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Pu(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Fu(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Nu),r.length>1&&r.sort(t||Pu),i.length>1&&i.sort(t||Pu)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Iu(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Fu,e.set(t,[i])):n>=r.length?(i=new Fu,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Lu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new q,color:new X};break;case`SpotLight`:n={position:new q,direction:new q,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new q,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new q,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new q,halfWidth:new q,halfHeight:new q}}return e[t.id]=n,n}}}function Ru(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var zu=0;function Bu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Vu(e){let t=new Lu,n=Ru(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new q);let i=new q,a=new vr,o=new vr;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Bu);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=zu++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Hu(e){let t=new Vu(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Uu(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Hu(e),t.set(n,[a])):r>=i.length?(a=new Hu(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Wu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Gu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ku=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],qu=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],Ju=new vr,Yu=new q,Xu=new q;function Zu(e,t,n){let r=new Na,i=new K,a=new K,o=new pr,s=new es,c=new ts,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Zo({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new K},radius:{value:4}},vertexShader:Wu,fragmentShader:Gu}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new qi;m.setAttribute(`position`,new Z(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new _a(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(U(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){U(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){U(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new hr(i.x,i.y,{format:dt,type:Qe,minFilter:He,magFilter:He,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Ga(i.x,i.y,Ze),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=st,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ze,d.map.depthTexture.magFilter=ze}else l.isPointLight?(d.map=new mc(i.x),d.map.depthTexture=new Ka(i.x,Xe)):(d.map=new hr(i.x,i.y),d.map.depthTexture=new Ga(i.x,i.y,Xe)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=st,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=He,d.map.depthTexture.magFilter=He):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ze,d.map.depthTexture.magFilter=ze);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&4294967294?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Yu.setFromMatrixPosition(l.matrixWorld),e.position.copy(Yu),Xu.copy(e.position),Xu.add(Ku[t]),e.up.copy(qu[t]),e.lookAt(Xu),e.updateMatrixWorld(),n.makeTranslation(-Yu.x,-Yu.y,-Yu.z),Ju.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ju,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new hr(i.x,i.y,{format:dt,type:Qe}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Qu(e,t){function n(){let t=!1,n=new pr,r=null,i=new pr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=xn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new pr().fromArray(te),ie=new pr().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let L={};L[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),L[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),L[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),L[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),oe(e.DEPTH_TEST),o.setFunc(3),he(!1),ge(1),oe(e.CULL_FACE),pe(0);function oe(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function se(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ce(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function le(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ue(t){return h!==t&&(e.useProgram(t),h=t,!0)}let de={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};de[103]=e.MIN,de[104]=e.MAX;let fe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function pe(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(se(e.BLEND),g=!1);else if(g===!1&&(oe(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:W(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:W(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:W(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:W(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(de[n],de[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(fe[r],fe[i],fe[o],fe[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function me(t,n){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let r=t.side===1;n&&(r=!r),he(r),t.blending===1&&t.transparent===!1?pe(0):pe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),R(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)}function he(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ge(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function _e(t){t!==k&&(N&&e.lineWidth(t),k=t)}function R(t,n,r){t?(oe(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):se(e.POLYGON_OFFSET_FILL)}function ve(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)}function ye(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function z(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||L[t]),i.type=t,i.texture=n)}function be(){let t=ee[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function xe(){try{e.compressedTexImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Se(){try{e.compressedTexImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function B(){try{e.texSubImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Ce(){try{e.texSubImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function V(){try{e.compressedTexSubImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function H(){try{e.compressedTexSubImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function we(){try{e.texStorage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Te(){try{e.texStorage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Ee(){try{e.texImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function De(){try{e.texImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Oe(t){return d[t]===void 0?e.getParameter(t):d[t]}function ke(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ae(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))}function je(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))}function Me(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Ne(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Pe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,ee={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:oe,disable:se,bindFramebuffer:ce,drawBuffers:le,useProgram:ue,setBlending:pe,setMaterial:me,setFlipSided:he,setCullFace:ge,setLineWidth:_e,setPolygonOffset:R,setScissorTest:ve,activeTexture:ye,bindTexture:z,unbindTexture:be,compressedTexImage2D:xe,compressedTexImage3D:Se,texImage2D:Ee,texImage3D:De,pixelStorei:ke,getParameter:Oe,updateUBOMapping:Me,uniformBlockBinding:Ne,texStorage2D:we,texStorage3D:Te,texSubImage2D:B,texSubImage3D:Ce,compressedTexSubImage2D:V,compressedTexSubImage3D:H,scissor:Ae,viewport:je,reset:Pe}}function $u(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new K,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):mn(`canvas`)}function v(e,t,n){let r=1,i=we(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),U(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&U(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];U(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||U(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?sn:Y.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,U(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),P(e)}function j(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function P(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let F=0;function I(){F=0}function ee(){return F}function te(e){F=e}function ne(){let e=F;return e>=i.maxTextures&&U(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),F+=1,e}function re(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ie(t,i){let a=r.get(t);if(t.isVideoTexture&&V(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)U(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)U(`WebGLRenderer: Texture marked for update but image is incomplete`);else{me(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ae(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?me(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function L(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?me(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function oe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?he(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let se={[Ie]:e.REPEAT,[Le]:e.CLAMP_TO_EDGE,[Re]:e.MIRRORED_REPEAT},ce={[ze]:e.NEAREST,[Be]:e.NEAREST_MIPMAP_NEAREST,[Ve]:e.NEAREST_MIPMAP_LINEAR,[He]:e.LINEAR,[Ue]:e.LINEAR_MIPMAP_NEAREST,[We]:e.LINEAR_MIPMAP_LINEAR},le={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ue(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&U(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,se[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,se[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,se[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ce[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ce[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,le[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function de(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=re(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function fe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function pe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=fe(n.start,r.width,4),c=fe(t.start,r.width,4);n.start<=i+1&&a===c&&fe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function me(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=de(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Y.getPrimaries(Y.workingColorSpace),r=o.colorSpace===``?null:Y.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=H(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ue(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===ct,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&pe(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=tc(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else U(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?U(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=tc(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=we(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=we(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function he(t,o,s){if(o.image.length!==6)return;let c=de(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Y.getPrimaries(Y.workingColorSpace),r=o.colorSpace===``?null:Y.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=H(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);ue(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===ct,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?U(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=we(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ge(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,B(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function _e(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ce(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,B(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,B(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Ce(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,B(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,B(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function R(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?oe(i.depthTexture,0):ie(i.depthTexture,0);let u=c.__webglTexture,d=B(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ve(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)R(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?R(i.__webglFramebuffer[0],t,0):R(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),_e(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),_e(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,i){let a=r.get(t);n!==void 0&&ge(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ve(t)}function z(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Ce(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=B(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),_e(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ue(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ge(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ge(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ue(c,a),ge(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ue(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ge(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ge(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ve(t)}function be(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}}let xe=[];function Se(t){if(t.samples>0){if(Ce(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(xe.length=0,xe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&xe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,xe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function B(e){return Math.min(i.maxSamples,e.samples)}function Ce(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function V(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function H(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Y.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&U(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):W(`WebGLTextures: Unsupported texture color space:`,n)),t}function we(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=ne,this.resetTextureUnits=I,this.getTextureUnits=ee,this.setTextureUnits=te,this.setTexture2D=ie,this.setTexture2DArray=ae,this.setTexture3D=L,this.setTextureCube=oe,this.rebindTextures=ye,this.setupRenderTarget=z,this.updateRenderTargetMipmap=be,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=Ce,this.dispose=j}function ed(e,t){function n(n,r=``){let i,a=Y.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var td=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,nd=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,rd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new qa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Zo({vertexShader:td,fragmentShader:nd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _a(new zo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},id=class extends Sn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new rd,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new K,C=null,w=null,T=new Fs;T.viewport=new pr;let E=new Fs;E.viewport=new pr;let D=[T,E],O=new Hs,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Jr,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Jr,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Jr,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&U(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&U(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ct:st,a=_.stencil?tt:Xe);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new hr(d.textureWidth,d.textureHeight,{format:ot,type:Ge,depthTexture:new Ga(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new hr(f.framebufferWidth,f.framebufferHeight,{format:ot,type:Ge,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=En*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null;function ee(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new Fs,o.layers.enable(n),o.viewport=new pr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new qa,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let te=new rc;te.setAnimationLoop(ee),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},ad=new vr,od=new J;od.set(-1,0,0,0,1,0,0,0,1);function sd(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,qo(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(ad.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(od),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function cd(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?U(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):U(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var ld=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ud=null;function dd(){return ud===null&&(ud=new ba(ld,16,16,dt,Qe),ud.name=`DFG_LUT`,ud.minFilter=He,ud.magFilter=He,ud.wrapS=Le,ud.wrapT=Le,ud.generateMipmaps=!1,ud.needsUpdate=!0),ud}var fd=class{constructor(e={}){let{canvas:t=hn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Ge}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([pt,ft,ut]),g=new Set([Ge,Xe,Je,tt,$e,et]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=an;let j=0,M=0,N=null,P=-1,F=null,I=new pr,ee=new pr,te=null,ne=new X(0),re=0,ie=t.width,ae=t.height,L=1,oe=null,se=null,ce=new pr(0,0,ie,ae),le=new pr(0,0,ie,ae),ue=!1,de=new Na,fe=new Fa,pe=!1,me=!1,he=new vr,ge=new q,_e=new pr,R={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function ye(){return N===null?L:1}let z=n;function be(e,n){return t.getContext(e,n)}let xe,Se,B,Ce,V,H,we,Te,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,Ue,!1),t.addEventListener(`webglcontextrestored`,Ke,!1),t.addEventListener(`webglcontextcreationerror`,qe,!1),z===null){let t=`webgl2`;if(z=be(t,e),z===null)throw be(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Ve()}catch(e){throw t.removeEventListener(`webglcontextlost`,Ue,!1),t.removeEventListener(`webglcontextrestored`,Ke,!1),t.removeEventListener(`webglcontextcreationerror`,qe,!1),W(`WebGLRenderer: `+e.message),e}function Ve(){xe=new Mc(z),xe.init(),Re=new ed(z,xe),Se=new fc(z,xe,e,Re),B=new Qu(z,xe),Se.reversedDepthBuffer&&d&&B.buffers.depth.setReversed(!0),O=z.createFramebuffer(),k=z.createFramebuffer(),A=z.createFramebuffer(),Ce=new Fc(z),V=new Mu,H=new $u(z,xe,B,V,Se,Re,Ce),we=new jc(T),Te=new ic(z),ze=new uc(z,Te),Ee=new Nc(z,Te,Ce,ze),De=new Lc(z,Ee,Te,ze,Ce),Fe=new Ic(z,Se,H),Me=new pc(V),Oe=new ju(T,we,xe,Se,ze,Me),ke=new sd(T,V),Ae=new Iu,je=new Uu(xe),Pe=new lc(T,we,B,De,p,s),Ne=new Zu(T,De,Se),Be=new cd(z,Ce,Se,B),Ie=new dc(z,xe,Ce),Le=new Pc(z,xe,Ce),Ce.programs=Oe.programs,T.capabilities=Se,T.extensions=xe,T.properties=V,T.renderLists=Ae,T.shadowMap=Ne,T.state=B,T.info=Ce}m!==1009&&(w=new zc(m,t.width,t.height,o,r,i));let He=new id(T,z);this.xr=He,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let e=xe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=xe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(e){e!==void 0&&(L=e,this.setSize(ie,ae,!1))},this.getSize=function(e){return e.set(ie,ae)},this.setSize=function(e,n,r=!0){He.isPresenting?U(`WebGLRenderer: Can't change size while VR device is presenting.`):(ie=e,ae=n,t.width=Math.floor(e*L),t.height=Math.floor(n*L),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ie*L,ae*L).floor()},this.setDrawingBufferSize=function(e,n,r){ie=e,ae=n,L=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)W(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){U(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(ce)},this.setViewport=function(e,t,n,r){e.isVector4?ce.set(e.x,e.y,e.z,e.w):ce.set(e,t,n,r),B.viewport(I.copy(ce).multiplyScalar(ye()).round())},this.getScissor=function(e){return e.copy(le)},this.setScissor=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),B.scissor(ee.copy(le).multiplyScalar(ye()).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(e){B.setScissorTest(ue=e)},this.setOpaqueSort=function(e){oe=e},this.setTransparentSort=function(e){se=e},this.getClearColor=function(e){return e.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Pe.getClearColor(),r=Pe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,z.clearBufferuiv(z.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,z.clearBufferiv(z.COLOR,0,v))}else r|=z.COLOR_BUFFER_BIT}t&&(r|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&z.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Ue,!1),t.removeEventListener(`webglcontextrestored`,Ke,!1),t.removeEventListener(`webglcontextcreationerror`,qe,!1),Pe.dispose(),Ae.dispose(),je.dispose(),H.dispose(),V.dispose(),we.dispose(),De.dispose(),Ee.dispose(),ze.dispose(),Be.dispose(),Oe.dispose(),He.dispose(),He.removeEventListener(`sessionstart`,ot),He.removeEventListener(`sessionend`,st),ct.stop()};function Ue(e){e.preventDefault(),_n(`WebGLRenderer: Context Lost.`),E=!0}function Ke(){_n(`WebGLRenderer: Context Restored.`),E=!1;let e=Ce.autoReset,t=Ne.enabled,n=Ne.autoUpdate,r=Ne.needsUpdate,i=Ne.type;Ve(),Ce.autoReset=e,Ne.enabled=t,Ne.autoUpdate=n,Ne.needsUpdate=r,Ne.type=i}function qe(e){W(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ye(e){let t=e.target;t.removeEventListener(`dispose`,Ye),Ze(t)}function Ze(e){nt(e),V.remove(e)}function nt(e){let t=V.get(e).programs;t!==void 0&&(t.forEach(function(e){Oe.releaseProgram(e)}),e.isShaderMaterial&&Oe.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=R);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=St(e,t,n,r,i);B.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ee.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ze.setup(i,r,s,n,c);let h,g=Ie;if(c!==null&&(h=Te.get(c),g=Le,g.setIndex(h)),i.isMesh)r.wireframe===!0?(B.setLineWidth(r.wireframeLinewidth*ye()),g.setMode(z.LINES)):g.setMode(z.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),B.setLineWidth(e*ye()),i.isLineSegments?g.setMode(z.LINES):i.isLineLoop?g.setMode(z.LINE_LOOP):g.setMode(z.LINE_STRIP)}else i.isPoints?g.setMode(z.POINTS):i.isSprite&&g.setMode(z.TRIANGLES);if(i.isBatchedMesh){if(xe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Te.get(c).bytesPerElement:1,o=V.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(z,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function rt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),pe===!0&&Me.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,vt(e,t,r),e.side=0,e.needsUpdate=!0,vt(e,t,r),e.side=2):vt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=je.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),me=this.localClippingEnabled,pe=Me.init(this.clippingPlanes,me),pe===!0&&Me.setGlobalState(this.clippingPlanes,t),D!==null&&Ne.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];rt(o,n,t,e),r.add(o)}else rt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=V.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}xe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let it=null;function at(e){it&&it(e)}function ot(){ct.stop()}function st(){ct.start()}let ct=new rc;ct.setAnimationLoop(at),typeof self<`u`&&ct.setContext(self),this.setAnimationLoop=function(e){it=e,He.setAnimationLoop(e),e===null?ct.stop():ct.start()},He.addEventListener(`sessionstart`,ot),He.addEventListener(`sessionend`,st),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){W(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=He.enabled===!0&&He.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),He.enabled===!0&&He.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(He.cameraAutoUpdate===!0&&He.updateCamera(t),t=He.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=je.get(e,C.length),x.init(t),x.state.textureUnits=H.getTextureUnits(),C.push(x),he.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?fe.setFromArrayCamera(t):de.setFromProjectionMatrix(he,dn,t.reversedDepth),me=this.localClippingEnabled,pe=Me.init(this.clippingPlanes,me),b=Ae.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,He.enabled===!0&&He.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&lt(e,t,-1/0,T.sortObjects)}lt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(oe,se),ve=He.enabled===!1||He.isPresenting===!1||He.hasDepthSensing()===!1,ve&&Pe.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),pe===!0&&Me.beginShadows();let i=x.state.shadowsArray;if(Ne.render(i,e,t),pe===!0&&Me.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];mt(n,r,e,a)}ve&&Pe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];dt(b,e,n,n.viewport)}}else r.length>0&&mt(n,r,e,t),ve&&Pe.render(e),dt(b,e,t)}N!==null&&M===0&&(H.updateMultisampleRenderTarget(N),H.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),ze.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],H.setTextureUnits(x.state.textureUnits),pe===!0&&Me.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function lt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?fe:de;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&_e.setFromMatrixPosition(e.matrixWorld).applyMatrix4(he);let i=De.update(e),a=e.material;a.visible&&b.push(e,i,a,n,_e.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?fe:de;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=De.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),_e.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),_e.copy(e.boundingSphere.center)),_e.applyMatrix4(e.matrixWorld).applyMatrix4(he)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,_e.z,s,t)}}else a.visible&&b.push(e,i,a,n,_e.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)lt(i[e],t,n,r)}function dt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),pe===!0&&Me.setGlobalState(T.clippingPlanes,n),r&&B.viewport(I.copy(r)),i.length>0&&ht(i,t,n),a.length>0&&ht(a,t,n),o.length>0&&ht(o,t,n),B.buffers.depth.setTest(!0),B.buffers.depth.setMask(!0),B.buffers.color.setMask(!0),B.setPolygonOffset(!1)}function mt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=xe.has(`EXT_color_buffer_half_float`)||xe.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new hr(1,1,{generateMipmaps:!0,type:e?Qe:Ge,minFilter:We,samples:Math.max(4,Se.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Y.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ne),re=T.getClearAlpha(),re<1&&T.setClearColor(16777215,.5),T.clear(),ve&&Pe.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),pe===!0&&Me.setGlobalState(T.clippingPlanes,r),ht(e,n,r),H.updateMultisampleRenderTarget(a),H.updateRenderTargetMipmap(a),xe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,gt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(H.updateMultisampleRenderTarget(a),H.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ne,re),d!==void 0&&(r.viewport=d),T.toneMapping=u}function ht(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&gt(o,t,n,s,l,c)}}function gt(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function _t(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function vt(e,t,n){t.isScene!==!0&&(t=R);let r=V.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Oe.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Oe.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=we.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ye),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return xt(e,s),d}else s.uniforms=Oe.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Oe.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Me.uniform),xt(e,s),r.needsLights=wt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=_t(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function yt(e,t,n,r,i){let a=V.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=vt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function bt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Jl.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function xt(e,t){let n=V.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function St(e,t,n,r,i){t.isScene!==!0&&(t=R),H.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Y.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=we.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=V.get(r),b=x.state.lights;if(pe===!0&&(me===!0||e!==F)){let t=e===F&&r.id===P;Me.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Me.numPlanes||v.numIntersection!==Me.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===_t(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?yt(r,t,i,s,h):vt(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(B.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){B.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(z,`projectionMatrix`,e.projectionMatrix),A.setValue(z,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(z,ge.setFromMatrixPosition(e.matrixWorld)),Se.logarithmicDepthBuffer&&A.setValue(z,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(z,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(z,`sunShadowMap`,b.state.sunShadowMap,H),b.state.directionalShadowMap.length>0&&A.setValue(z,`directionalShadowMap`,b.state.directionalShadowMap,H),b.state.spotShadowMap.length>0&&A.setValue(z,`spotShadowMap`,b.state.spotShadowMap,H),b.state.pointShadowMap.length>0&&A.setValue(z,`pointShadowMap`,b.state.pointShadowMap,H)),i.isSkinnedMesh){A.setOptional(z,i,`bindMatrix`),A.setOptional(z,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(z,`boneTexture`,e.boneTexture,H))}i.isBatchedMesh&&(A.setOptional(z,i,`batchingTexture`),A.setValue(z,`batchingTexture`,i._matricesTexture,H),A.setOptional(z,i,`batchingIdTexture`),A.setValue(z,`batchingIdTexture`,i._indirectTexture,H),A.setOptional(z,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(z,`batchingColorTexture`,i._colorsTexture,H));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Fe.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(z,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=dd()),O){if(A.setValue(z,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&Ct(j,k),a&&r.fog===!0&&ke.refreshFogUniforms(j,a),ke.refreshMaterialUniforms(j,r,L,ae,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Jl.upload(z,bt(v),j,H)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Jl.upload(z,bt(v),j,H),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(z,`center`,i.center),A.setValue(z,`modelViewMatrix`,i.modelViewMatrix),A.setValue(z,`normalMatrix`,i.normalMatrix),A.setValue(z,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Be.update(n,w),Be.bind(n,w)}}return w}function Ct(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function wt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=V.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),V.get(e.texture).__webglTexture=t,V.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=V.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=V.get(e);if(o.__useDefaultFramebuffer!==void 0){B.bindFramebuffer(z.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,B.viewport(I),B.scissor(ee),B.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)H.setupRenderTarget(e);else if(o.__hasExternalTextures)H.rebindTextures(e,V.get(e.texture).__webglTexture,V.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&V.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);H.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=V.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&H.useMultisampledRTT(e)===!1?V.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(ce).multiplyScalar(L).floor(),ee.copy(le).multiplyScalar(L).floor(),te=ue;if(n!==0&&(r=O),B.bindFramebuffer(z.FRAMEBUFFER,r)&&B.drawBuffers(e,r),B.viewport(I),B.scissor(ee),B.setScissorTest(te),i){let r=V.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=V.get(e.textures[t]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=V.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,t.__webglTexture,n)}P=-1};function Tt(e){let t=V.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Se.textureFormatReadable(e.format),t.__typeReadable=Se.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){W(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=V.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){B.bindFramebuffer(z.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let u=Tt(o);if(u.__formatReadable===!1){W(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){W(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&z.readPixels(t,n,r,i,Re.convert(c),Re.convert(l),a)}finally{let e=N===null?null:V.get(N).__webglFramebuffer;B.bindFramebuffer(z.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=V.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){B.bindFramebuffer(z.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let d=Tt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,f),z.bufferData(z.PIXEL_PACK_BUFFER,a.byteLength,z.STREAM_READ),z.readPixels(t,n,r,i,Re.convert(l),Re.convert(u),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);let p=N===null?null:V.get(N).__webglFramebuffer;B.bindFramebuffer(z.FRAMEBUFFER,p);let m=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await bn(z,m,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,f),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,a),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(f),z.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;H.setTexture2D(e,0),z.copyTexSubImage2D(z.TEXTURE_2D,n,0,0,o,s,i,a),B.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Re.convert(t.format),_=Re.convert(t.type),v;t.isData3DTexture?(H.setTexture3D(t,0),v=z.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(H.setTexture2DArray(t,0),v=z.TEXTURE_2D_ARRAY):(H.setTexture2D(t,0),v=z.TEXTURE_2D),B.activeTexture(z.TEXTURE0),B.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,t.flipY),B.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),B.pixelStorei(z.UNPACK_ALIGNMENT,t.unpackAlignment);let y=B.getParameter(z.UNPACK_ROW_LENGTH),b=B.getParameter(z.UNPACK_IMAGE_HEIGHT),x=B.getParameter(z.UNPACK_SKIP_PIXELS),S=B.getParameter(z.UNPACK_SKIP_ROWS),C=B.getParameter(z.UNPACK_SKIP_IMAGES);B.pixelStorei(z.UNPACK_ROW_LENGTH,h.width),B.pixelStorei(z.UNPACK_IMAGE_HEIGHT,h.height),B.pixelStorei(z.UNPACK_SKIP_PIXELS,l),B.pixelStorei(z.UNPACK_SKIP_ROWS,u),B.pixelStorei(z.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=V.get(e),r=V.get(t),h=V.get(n.__renderTarget),g=V.get(r.__renderTarget);B.bindFramebuffer(z.READ_FRAMEBUFFER,h.__webglFramebuffer),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,V.get(e).__webglTexture,i,d+n),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,V.get(t).__webglTexture,a,m+n)),z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.DEPTH_BUFFER_BIT,z.NEAREST);B.bindFramebuffer(z.READ_FRAMEBUFFER,null),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||V.has(e)){let n=V.get(e),r=V.get(t);B.bindFramebuffer(z.READ_FRAMEBUFFER,k),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,n.__webglTexture,i),T?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,r.__webglTexture,a),i===0?T?z.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):z.copyTexSubImage2D(v,a,f,p,l,u,o,s):z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.COLOR_BUFFER_BIT,z.NEAREST);B.bindFramebuffer(z.READ_FRAMEBUFFER,null),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?z.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h);B.pixelStorei(z.UNPACK_ROW_LENGTH,y),B.pixelStorei(z.UNPACK_IMAGE_HEIGHT,b),B.pixelStorei(z.UNPACK_SKIP_PIXELS,x),B.pixelStorei(z.UNPACK_SKIP_ROWS,S),B.pixelStorei(z.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&z.generateMipmap(v),B.unbindTexture()},this.initRenderTarget=function(e){V.get(e).__webglFramebuffer===void 0&&H.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?H.setTextureCube(e,0):e.isData3DTexture?H.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?H.setTexture2DArray(e,0):H.setTexture2D(e,0),B.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,B.reset(),ze.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return dn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Y._getDrawingBufferColorSpace(e),t.unpackColorSpace=Y._getUnpackColorSpace()}},pd=new Set,md=!1;function hd(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length;pd.size&&pd.clear();let a=gd(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s=0,c=0,l=0;if(r&&(a=wd(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return vd(a,o,s,c,l),o}function gd(e,t,n,r,i){let a=null;if(i===lf(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=of(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=of(i/r|0,e[i],e[i+1],a);return a&&Qd(a,a.next)&&(sf(a),a=a.next),a}function _d(e,t=e){let n=t===e,r=e,i;do i=!1,r!==r.next&&(pd.size===0||!pd.has(r))&&(Qd(r,r.next)||Zd(r.prev,r,r.next)===0)?((n||r===t)&&(t=r.prev),md=!0,sf(r),r=r.prev,i=!0):(n||r!==t)&&(r=r.next,i=!n);while(i||r!==t);return t}function vd(e,t,n,r,i){i&&Wd(e,n,r,i);let a=e,o=!1;for(;e.prev!==e.next;){let s=e.prev,c=e.next;if(Zd(s,e,c)<0&&(i?bd(e,n,r,i):yd(e)))t.push(s.i,e.i,c.i),sf(e),e=c,a=c;else if(e=c,e===a){if(md=!1,e=_d(e),md){a=e;continue}if(!o){e=xd(e,t),a=e,o=!0;continue}Sd(e,t,n,r,i);break}}}function yd(e){let t=e.prev,n=e,r=e.next,i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&(i!==m.x||s!==m.y)&&Yd(i,s,a,c,o,l,m.x,m.y)&&Zd(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function bd(e,t,n,r){let i=e.prev,a=e,o=e.next,s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=qd(p,m,t,n,r),v=qd(h,g,t,n,r),y=e.prevZ;for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==o&&(s!==y.x||u!==y.y)&&Yd(s,u,c,d,l,f,y.x,y.y)&&Zd(y.prev,y,y.next)>=0)return!1;y=y.prevZ}let b=e.nextZ;for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==o&&(s!==b.x||u!==b.y)&&Yd(s,u,c,d,l,f,b.x,b.y)&&Zd(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function xd(e,t){let n=e,r=!1;do{let i=n.prev,a=n.next.next;$d(i,n,n.next,a,!1)&&nf(i,a)&&nf(a,i)&&(t.push(i.i,n.i,a.i),sf(n),sf(n.next),n=e=a,r=!0),n=n.next}while(n!==e);return r?_d(n):n}function Sd(e,t,n,r,i){let a=e;do{let e=a.next.next;for(;e!==a.prev;){if(a.i!==e.i&&Xd(a,e)){let o=af(a,e);a=_d(a,a.next),o=_d(o,o.next),vd(a,t,n,r,i),vd(o,t,n,r,i);return}e=e.next}a=a.next}while(a!==e)}var Cd=!1;function wd(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=gd(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&pd.add(o),i.push(Jd(o))}i.sort(Td),Md(e.length/r,t.length),Nd(n,n),Cd=!0;for(let e=0;e<i.length;e++)n=Ed(i[e],n);return Cd=!1,_d(n)}function Td(e,t){return e.x-t.x||e.y-t.y||(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)}function Ed(e,t){let n=Ld(e,t);if(!n)return t;let r=af(n,e),i=r.next;return Nd(n,i.next),_d(r,r.next),_d(n,n.next)}var Dd=16,Od=new Float64Array,kd=0,Ad=[],jd=[];function Md(e,t){let n=Math.ceil((e+2*t)/Dd)+t+2;Od.length<n*4&&(Od=new Float64Array(n*4)),kd=0}function Nd(e,t){let n=e;do{let e=kd++;Ad[e]=n;let r=n.x,i=n.y,a=n.x,o=n.y,s=0;do{let t=n.next;n.z=e,t.x<r&&(r=t.x),t.x>a&&(a=t.x),t.y<i&&(i=t.y),t.y>o&&(o=t.y),n=t}while(++s<Dd&&n!==t);jd[e]=n;let c=e*4;Od[c]=r,Od[c+1]=i,Od[c+2]=a,Od[c+3]=o}while(n!==t)}function Pd(e,t){let n=e.z*4;t.x<Od[n]&&(Od[n]=t.x),t.y<Od[n+1]&&(Od[n+1]=t.y),t.x>Od[n+2]&&(Od[n+2]=t.x),t.y>Od[n+3]&&(Od[n+3]=t.y)}function Fd(e){let t=jd[e];for(;t.prev.next!==t;)t=t.next;return jd[e]=t,t}function Id(e){let t=Ad[e];for(;t.prev.next!==t;)t=t.next;return Ad[e]=t,t}function Ld(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Qd(e,n))return n;for(let t=0,s=0;t<kd;t++,s+=4){if(i<Od[s+1]||i>Od[s+3]||Od[s]>r||Od[s+2]<=a)continue;let c=Fd(t);n=Id(t);do{if(n.prev.next===n){if(Qd(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}}n=n.next}while(n!==c)}if(!o)return null;let s=o.x,c=o.y,l=Math.min(i,c),u=Math.max(i,c),d=1/0;for(let t=0,f=0;t<kd;t++,f+=4){if(Od[f+2]<s||Od[f]>r||Od[f+3]<l||Od[f+1]>u)continue;let p=Fd(t);n=Id(t);do{if(n.prev.next===n&&r>=n.x&&n.x>=s&&r!==n.x&&Yd(i<c?r:a,i,s,c,i<c?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);(nf(n,e)||n.y===i&&n.next.y===i&&n.next.x>r)&&(t<d||t===d&&(n.x>o.x||n.x===o.x&&Rd(o,n)))&&(o=n,d=t)}n=n.next}while(n!==p)}return o}function Rd(e,t){return Zd(e.prev,e,t.prev)<0&&Zd(t.next,e,e.next)<0}var zd=[],Bd=[],Vd=new Uint32Array,Hd=new Uint32Array,Ud=new Uint32Array(256);function Wd(e,t,n,r){let i=e,a=0;do i.z=qd(i.x,i.y,t,n,r),zd[a++]=i,i=i.next;while(i!==e);Gd(a);let o=null;for(let e=0;e<a;e++){let t=zd[e];t.prevZ=o,o&&(o.nextZ=t),o=t}o.nextZ=null,zd.fill(null,0,a),Bd.fill(null,0,a)}function Gd(e){if(e<=32)for(let t=1;t<e;t++){let e=zd[t],n=e.z,r=t-1;for(;r>=0&&zd[r].z>n;)zd[r+1]=zd[r],r--;zd[r+1]=e}else{Vd.length<e&&(Vd=new Uint32Array(e),Hd=new Uint32Array(e),Bd=Array(e));for(let t=0;t<e;t++)Vd[t]=zd[t].z;Kd(e,zd,Vd,Bd,Hd,0),Kd(e,Bd,Hd,zd,Vd,8),Kd(e,zd,Vd,Bd,Hd,16),Kd(e,Bd,Hd,zd,Vd,24)}}function Kd(e,t,n,r,i,a){Ud.fill(0);for(let t=0;t<e;t++)Ud[n[t]>>>a&255]++;let o=0;for(let e=0;e<256;e++){let t=Ud[e];Ud[e]=o,o+=t}for(let o=0;o<e;o++){let e=n[o],s=Ud[e>>>a&255]++;r[s]=t[o],i[s]=e}}function qd(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function Jd(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Yd(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Xd(e,t){let n=Qd(e,t)&&Zd(e.prev,e,e.next)>0&&Zd(t.prev,t,t.next)>0;return e.next.i!==t.i&&(n||nf(e,t)&&nf(t,e)&&(Zd(e.prev,e,t.prev)!==0||Zd(e,t.prev,t)!==0))&&!tf(e,t)&&(n||rf(e,t))}function Zd(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Qd(e,t){return e.x===t.x&&e.y===t.y}function $d(e,t,n,r,i=!0){let a=Zd(e,t,n),o=Zd(e,t,r),s=Zd(n,r,e),c=Zd(n,r,t);return(a>0&&o<0||a<0&&o>0)&&(s>0&&c<0||s<0&&c>0)?!0:i?!!(a===0&&ef(e,n,t)||o===0&&ef(e,r,t)||s===0&&ef(n,e,r)||c===0&&ef(n,t,r)):!1}function ef(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function tf(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=e;do{let s=o.next;if(o.x>r&&s.x>r||o.x<n&&s.x<n||o.y>a&&s.y>a||o.y<i&&s.y<i)o=s;else{if(o.i!==e.i&&s.i!==e.i&&o.i!==t.i&&s.i!==t.i&&$d(o,s,e,t))return!0;o=s}}while(o!==e);return!1}function nf(e,t){return Zd(e.prev,e,e.next)<0?Zd(e,t,e.next)>=0&&Zd(e,e.prev,t)>=0:Zd(e,t,e.prev)<0||Zd(e,e.next,t)<0}function rf(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do{let e=n.next;n.y>a!=e.y>a&&i<(e.x-n.x)*(a-n.y)/(e.y-n.y)+n.x&&(r=!r),n=e}while(n!==e);return r}function af(e,t){let n=cf(e.i,e.x,e.y),r=cf(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function of(e,t,n,r){let i=cf(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function sf(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ),Cd&&Pd(e.prev,e.next)}function cf(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null}}function lf(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var uf=900,df=70,ff=.1,pf=.24,mf=`3da-homes`;function hf(e){let t=0;for(let n=0,r=e.length-1;n<e.length;r=n++)t+=(e[r][0]+e[n][0])*(e[r][1]-e[n][1]);return Math.abs(t)/2}function gf(e){let t=0,n=0;for(let r of e)t+=r[0],n+=r[1];return[t/e.length,n/e.length]}function _f(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return(t>>>0)%1e3/1e3}function vf(e){let t=e<1e3?10:e<1e4?100:1e3;return Math.max(t,Math.round(e/t)*t)}var yf=class{half;cell;n;cells;constructor(e,t){this.half=e,this.cell=t,this.n=Math.ceil(2*e/t),this.cells=new Float32Array(this.n*this.n)}index(e,t){let n=Math.floor((e+this.half)/this.cell),r=Math.floor((t+this.half)/this.cell);return n<0||r<0||n>=this.n||r>=this.n?-1:r*this.n+n}add(e,t,n=1){let r=this.index(e,t);r>=0&&(this.cells[r]+=n)}addLine(e,t,n=1){for(let r=1;r<e.length;r++){let[i,a]=e[r-1],[o,s]=e[r],c=Math.max(1,Math.ceil(Math.hypot(o-i,s-a)/t));for(let e=0;e<c;e++)this.add(i+(o-i)*e/c,a+(s-a)*e/c,n)}}sums=null;around(e,t,n){let r=this.n;if(!this.sums){let e=new Float64Array((r+1)*(r+1));for(let t=0;t<r;t++){let n=0;for(let i=0;i<r;i++)n+=this.cells[t*r+i],e[(t+1)*(r+1)+i+1]=e[t*(r+1)+i+1]+n}this.sums=e}let i=e=>Math.max(0,Math.min(r,e)),a=i(Math.floor((e-n+this.half)/this.cell)),o=i(Math.floor((e+n+this.half)/this.cell)+1),s=i(Math.floor((t-n+this.half)/this.cell)),c=i(Math.floor((t+n+this.half)/this.cell)+1),l=this.sums,u=r+1;return l[c*u+o]-l[s*u+o]-l[c*u+a]+l[s*u+a]}},bf=class{cells=new Map;constructor(e){for(let t of e)for(let e=1;e<t.pts.length;e++){let[n,r]=t.pts[e-1],[i,a]=t.pts[e],o=[n,r,i,a,t.name];for(let e=Math.floor(Math.min(n,i)/60);e<=Math.floor(Math.max(n,i)/60);e++)for(let t=Math.floor(Math.min(r,a)/60);t<=Math.floor(Math.max(r,a)/60);t++){let n=`${e},${t}`,r=this.cells.get(n);r?r.push(o):this.cells.set(n,[o])}}}nearest(e,t){let n=60,r=``,i=Math.floor(e/60),a=Math.floor(t/60);for(let o=i-1;o<=i+1;o++)for(let i=a-1;i<=a+1;i++)for(let[a,s,c,l,u]of this.cells.get(`${o},${i}`)??[]){let i=c-a,o=l-s,d=Math.max(0,Math.min(1,((e-a)*i+(t-s)*o)/(i*i+o*o||1))),f=Math.hypot(a+i*d-e,s+o*d-t);f<n&&(n=f,r=u)}return r}};function xf(e,t,n){let r=!1,i=1/0;for(let a=0,o=e.length-1;a<e.length;o=a++){let[s,c]=e[o],[l,u]=e[a];c>n!=u>n&&t<(l-s)*(n-c)/(u-c)+s&&(r=!r);let d=l-s,f=u-c,p=Math.max(0,Math.min(1,((t-s)*d+(n-c)*f)/(d*d+f*f||1)));i=Math.min(i,Math.hypot(s+d*p-t,c+f*p-n))}return r?0:i}function Sf(e){return Math.max(1,Math.round(e/3.5))}function Cf(e,t){return e<35?null:t>=3&&e>=80?{kind:`flats`,units:Math.min(400,Math.max(2,Math.round(e*t*.8/df)))}:e<=300?{kind:`house`,units:1}:null}function wf(e,t){let{half:n}=t,r=new yf(n,25),i=new yf(n,25);for(let t of e){let e=hf(t.poly.outer),[n,a]=gf(t.poly.outer);r.add(n,a,e),e>1500&&Sf(t.height)<=2&&i.add(n,a,e)}let a=new yf(n,25),o=new yf(n,25);for(let e of t.areas){let t=e.kind===`water`?o:e.kind===`green`||e.kind===`forest`?a:null;if(t)for(let n of e.polys)t.addLine([...n.outer,n.outer[0]],15)}let s=new yf(n,25);for(let e of t.lines){let t=e.kind===`motorway`?3:e.kind===`primary`?1.5:e.kind===`rail`?2:0;t&&s.addLine(e.pts,10,t)}let c=new yf(n,50);for(let[e,n]of t.sights)c.add(e,n);let l=[];for(let u of e){let e=hf(u.poly.outer)-u.poly.holes.reduce((e,t)=>e+hf(t),0),d=Sf(u.height),f=Cf(e,d);if(!f||u.height>25&&u.height/Math.sqrt(e)>1.9)continue;let[p,m]=gf(u.poly.outer);if(Math.abs(p)>n-10||Math.abs(m)>n-10||t.keepClear.some(([e,t])=>Math.hypot(e-p,t-m)<40||Math.hypot(e-p,t-m)<200&&xf(u.poly.outer,e,t)<20))continue;let h=r.around(p,m,200)/16e4,g=2.2*Math.min(h,.6)+(a.around(p,m,120)>0?.35:0)+(o.around(p,m,150)>0?.45:0)+Math.min(c.around(p,m,500),3)*.2-(s.around(p,m,30)>0?.45:0)-Math.min(i.around(p,m,200)/16e4,.3)*2+_f(u.id||`${Math.round(p)},${Math.round(m)}`)*.15;l.push({id:u.id??``,x:p,y:m,poly:u.poly,...f,floors:d,price:0,whole:0,street:``,worth:g})}if(l.filter(e=>e.kind===`flats`).length<10)for(let e of l){let t=hf(e.poly.outer)*e.floors;e.kind===`house`&&t>=160&&Object.assign(e,{kind:`flats`,units:Math.max(2,Math.round(t*.8/df)),inHouse:!0})}let u=[...l].sort((e,t)=>e.worth-t.worth);u.forEach((e,t)=>{let n=uf*(.75*4**(u.length>1?t/(u.length-1):.5))*(.92+_f(`${e.id}p`)*.16);e.kind===`flats`?(e.price=vf(n),e.whole=vf(n*e.units)):e.price=e.whole=vf(n*Math.max(1,hf(e.poly.outer)*e.floors/df)*1.2)});let d=new bf(t.streets);for(let e of l)e.street=d.nearest(e.x,e.y);return l.map(({worth:e,...t})=>t)}function Tf(e,t){return t===`flat`||e.homes.length>=(t===`house`?3:6)}function Ef(t){let n=t===`house`?3:6;return e.opensAfter(n,t===`house`)}var Df=[{name:`white`,hex:`#f2efe8`},{name:`cream`,hex:`#efe2bd`},{name:`yellow`,hex:`#e8c35a`},{name:`terracotta`,hex:`#c9714a`},{name:`red`,hex:`#a8423a`},{name:`green`,hex:`#8fae86`},{name:`blue`,hex:`#7ea3c4`},{name:`grey`,hex:`#8a8f96`}];function Of(e){let t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,`0`)}-${String(t.getDate()).padStart(2,`0`)}`}var kf={flat:`f`,house:`h`,building:`b`},Af=864e5;function jf(e){let t=[],n=[],r=(e,t)=>{let n=e.indexOf(t);return n>=0?n:e.push(t)-1},i={v:2,d:e.paidDay,refund:e.refund,s:t,p:n,h:e.homes.map(e=>[e.id,Math.round(e.lat*1e5)/1e5,Math.round(e.lon*1e5)/1e5,kf[e.kind],e.paid,r(t,e.street),r(n,e.place),Math.floor(e.at/Af),...e.colour?[e.colour]:[]]),r:2,o:e.homes.flatMap((e,t)=>e.old?[t]:[])};return JSON.stringify(i)}function Mf(e,t=Date.now()){let n=(e,t)=>{if(!e||typeof e!=`object`)return null;let n=e;return typeof n.id!=`string`||![`flat`,`house`,`building`].includes(n.kind??``)||typeof n.lat!=`number`||!Number.isFinite(n.lat)||Math.abs(n.lat)>90||typeof n.lon!=`number`||!Number.isFinite(n.lon)||Math.abs(n.lon)>180||typeof n.paid!=`number`||!Number.isSafeInteger(n.paid)||n.paid<0||typeof n.at!=`number`||!Number.isFinite(n.at)||!Number.isFinite(new Date(n.at).getTime())?null:{id:n.id,lat:n.lat,lon:n.lon,kind:n.kind,paid:n.paid,rent:If(n.paid,t),...t?{old:!0}:{},street:typeof n.street==`string`?n.street:``,place:typeof n.place==`string`?n.place:``,at:n.at,...typeof n.colour==`string`&&/^#[0-9a-f]{6}$/i.test(n.colour)?{colour:n.colour}:{}}};try{let r=JSON.parse(e??``);if(r&&r.v===2&&Array.isArray(r.h)){let e={b:`building`,h:`house`,f:`flat`},i=r.r===2?new Set(Array.isArray(r.o)?r.o:[]):null;return{v:1,homes:r.h.flatMap((t,a)=>{if(!Array.isArray(t))return[];let[o,s,c,l,u,d,f,p,m]=t,h=n({id:o,lat:s,lon:c,kind:e[l],paid:u,colour:m,street:Array.isArray(r.s)?r.s[d]:``,place:Array.isArray(r.p)?r.p[f]:``,at:typeof p==`number`?p*Af:NaN},!i||i.has(a));return h?[h]:[]}),...r.refund&&Number.isSafeInteger(r.refund)&&r.refund>0?{refund:r.refund}:{},paidDay:typeof r.d==`string`?r.d:Of(t)}}if(r&&r.v===1&&Array.isArray(r.homes))return{v:1,homes:r.homes.flatMap(e=>{let t=n(e,!0);return t?[t]:[]}),paidDay:typeof r.paidDay==`string`?r.paidDay:Of(Number.isFinite(r.paidUntil)?r.paidUntil:t)}}catch{}return{v:1,homes:[],paidDay:Of(t)}}function Nf(){try{return Mf(localStorage.getItem(mf))}catch{return Mf(null)}}function Pf(e){try{localStorage.setItem(mf,jf(e))}catch{}}function Ff(e,t){let n=3+Math.min(10,Math.max(1,t));return e>0?n/(e+n):1}function If(e,t=!1){return Math.max(1,Math.round(e*(t?pf:ff)))}function Lf(e,t,n,r){let i,a=!1;for(let o of e){let e=o.x-n,s=o.y-r;if(Math.abs(e)>=5||Math.abs(s)>=5)continue;let c=!!t&&o.id===t,l=Math.hypot(e,s);l>=(c?5:4)||(!i||c&&!i.same||c===i.same&&l<i.distance?(i={lot:o,distance:l,same:c},a=!1):c===i.same&&l===i.distance&&(a=!0))}return a?void 0:i}function Rf(e,t,n){let r=new Map,i=new Map;for(let a of e.homes){let e=Lf(t,a.id,...n(a.lon,a.lat));if(!e)continue;let{lot:o,distance:s,same:c}=e,l=s+(c?0:5),u=i.get(o)??1/0;l<u?(i.set(o,l),r.set(o,a)):l===u&&r.delete(o)}return r}function zf(e,t,n){let r=e[0],i=1/0;for(let a=0,o=e.length-1;a<e.length;o=a++){let[s,c]=e[o],[l,u]=e[a],d=l-s,f=u-c,p=Math.max(0,Math.min(1,((t-s)*d+(n-c)*f)/(d*d+f*f||1))),m=s+d*p,h=c+f*p,g=Math.hypot(m-t,h-n);g<i&&(i=g,r=[m,h])}return r}var Bf=.5;function Vf(e,t,n){let[r,i]=t,[a,o]=zf(e,r,i),s=Math.hypot(a-r,o-i),c=[r,i];for(let e=Bf;e<s;e+=Bf){let t=r+(a-r)*e/s,l=i+(o-i)*e/s;if(!n(t,l))break;c=[t,l]}return c}var Hf=[{water:`#82CCD5`,green:`#C2CEA2`,built:`#EFE7D9`,accent:`#D17465`,background:`#FAF6EE`,roads:`#7F7A71`},{water:`#748FA3`,green:`#A4C2B8`,built:`#BCCAD4`,accent:`#516C8C`,background:`#F0F6FA`,roads:`#536B7D`},{water:`#4C9BC1`,green:`#80BB8A`,built:`#E3E9DE`,accent:`#A05DB0`,background:`#F2FAF1`,roads:`#647B79`}],Uf={value:0},Wf=[`water`,`green`,`built`,`accent`,`background`,`roads`],Gf=Wf.map(()=>({value:new X})),Kf=Object.fromEntries([[`uEnviro`,Uf],...Wf.map((e,t)=>[`es_`+e,Gf[t]])]),qf=`uniform float uEnviro;
`+Wf.map(e=>`uniform vec3 es_`+e+`;`).join(`
`)+`
`,Jf={ground:`
    vec3 surface = diffuseColor.rgb;
    float lawn = smoothstep(.01,.06,surface.g-surface.r)*smoothstep(.03,.13,surface.g-surface.b);
    float lake = smoothstep(.025,.1,surface.b-surface.r);
    vec3 paint = mix(mix(es_background,es_green,lawn),es_water,lake);
    diffuseColor.rgb = mix(surface,paint,.69);
  `,roof:`
    vec3 surface = diffuseColor.rgb;
    float warm = smoothstep(.065,.24,surface.r-surface.b);
    float lightness = dot(surface,vec3(.21,.72,.07));
    vec3 paint = mix(es_built,es_accent,warm)*(.47+.65*lightness);
    diffuseColor.rgb = mix(surface,paint,.65);
  `,paving:`diffuseColor.rgb = mix(diffuseColor.rgb,es_built,.64);`,asphalt:`diffuseColor.rgb = mix(diffuseColor.rgb,es_roads*.66,.82);`,water:`diffuseColor.rgb = mix(diffuseColor.rgb,es_water*(.62+diffuseColor.g*.64),.8);`,leaf:`diffuseColor.rgb = mix(diffuseColor.rgb,es_green*(.13+diffuseColor.g*.55),.58);`},[Yf,Xf,Zf]=Hf.map(e=>Wf.map(t=>new X(e[t])));function Qf(e,t,n){Uf.value=+!!n,n&&Gf.forEach(({value:n},r)=>n.copy(Yf[r]).lerp(Zf[r],e).lerp(Xf[r],1-t))}var $f=Math.PI/180;function ep(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function tp(e,t,n){let r=n.getUTCFullYear(),i=(Date.UTC(r,n.getUTCMonth(),n.getUTCDate())-Date.UTC(r,0,0))/864e5,a=23.44*$f*Math.sin(2*Math.PI*(i-81)/365),o=(t-12)*15*$f,s=e*$f,c=Math.cos(s)*Math.sin(a)-Math.sin(s)*Math.cos(a)*Math.cos(o),l=-Math.cos(a)*Math.sin(o),u=Math.sin(s)*Math.sin(a)+Math.cos(s)*Math.cos(a)*Math.cos(o),d=Math.asin(Math.max(-1,Math.min(1,u)))/$f;return{north:c,east:l,elevation:d,day:ep(-6,5,d),high:ep(8,27,d)}}var np={value:0},rp={value:0},ip=new X,ap=new q;function op(e,t,n,r,i,a,o=new Date){if(i===null){Qf(0,0,!1),np.value=rp.value=0,e.color.set(`#ffe3bd`),e.intensity=2.7,t.color.set(`#dceaff`),t.groundColor.set(`#c8b29a`),t.intensity=1.4,n.set(`#d8d2c2`);return}let{north:s,east:c,elevation:l,day:u,high:d}=tp(r,i,o),f=1-ep(-5,3,l);if(Qf(d,u,a<2),np.value=a<2?1.8*f:0,rp.value=a===0?1.48*f:0,e.color.set(`#ffad65`).lerp(ip.set(`#fff0d6`),d).lerp(ip.set(`#9ebaff`),1-u),e.intensity=.36+u*(1.9+.44*d),t.intensity=.66+.74*u+(a>0?.87:.59)*f,t.color.set(`#99b1e0`).lerp(ip.set(`#dceaff`),u),t.groundColor.set(`#99899f`).lerp(ip.set(`#c8b29a`),u),n.set(`#192845`).lerp(ip.set(`#ffc390`),u).lerp(ip.set(`#badcef`),d),!(a>=2))return ap.set(c,Math.max(.43,Math.sin(l*$f)),-s||1e-5).setLength(525)}var sp=new Set,cp=0;function lp(e){return e.center.set(.5,.5),e.rotation=cp,sp.add(e),e}function up(e){let t=e-Math.PI/2;if(!(Math.abs(t-cp)<1e-4)){cp=t;for(let e of sp)e.rotation=t}}function dp(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new qi;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=fp(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=fp(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function fp(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Z(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var pp=3.2,mp={value:1};function hp(e,t){return t?0:Math.max(0,Math.min(1,(260-e)/140))}function gp(e,t){mp.value=hp(e,t)}var _p;function vp(){if(_p)return _p;let e=new Uint8Array(65536),t=13427;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+1013904223,e[n]=t>>>24;return _p=new ba(e,128,128),_p.wrapS=_p.wrapT=Ie,_p.magFilter=He,_p.minFilter=We,_p.generateMipmaps=!0,_p.needsUpdate=!0,_p}var yp={ground:`
    float patchTone = grain(p * .21) + .5 * grain(p * .84);
    tint = vec3(.84,.90,.84) + vec3(.23,.19,.14) * patchTone + .073 * grain(p * 8.);

    // Reuse the two ground samples above for vegetation.
    // Undo showRelief's visual exaggeration before classifying the slope.
    vec3 n = normalize(vSurfaceNormal * vec3(1.,${pp},1.));
    float grade = length(n.xz);
    float hill = smoothstep(.052,.31,grade);
    float facing = dot(n.xz,vec2(.65,.76)) / max(.06,grade);
    vec3 base = diffuseColor.rgb;
    float green = smoothstep(.012,.065,base.g-base.r) * smoothstep(.03,.13,base.g-base.b);
    vec3 meadow = mix(vec3(.51,.77,.68),vec3(.89,.99,.69),smoothstep(-.4,.4,patchTone));
    tint *= mix(vec3(1.),meadow,green);
    vec3 side = mix(vec3(.50,.73,.85),vec3(1.23,1.08,.82),.5+.5*facing);
    tint *= mix(vec3(1.),side,hill);
  `,asphalt:`
    tint = vec3(1.13,1.10,1.05) * (.98 + .145 * grain(p * 8.) + .12 * grain(p * .25));
  `,paving:`
    vec2 slab = p / vec2(1.25, 1.);
    vec2 joints = smoothstep(vec2(.38), vec2(.5), abs(fract(slab) - .5));
    float fade = 1. - smoothstep(.16, .45, max(fwidth(slab.x), fwidth(slab.y)));
    tint = vec3(.90,.95,1.) * (1. - .15 * max(joints.x, joints.y) * fade
      + .08 * cellTone(slab) * fade + .06 * grain(p * 8.));
  `,leaf:`
    float flecks = grain(p * 6.) + .54 * grain(p * 14.);
    tint = vec3(.92,1.,1.04) * (.88 + .21 * vSurface.y + .45 * flecks);
  `,water:`
    float ripples = grain(p * vec2(.65,4.) + grain(p * .4));
    tint = vec3(.86,1.04,1.) * (.98 + .24 * ripples + .12 * grain(p * .17));
  `,roof:`
    if (vSurfaceNormal.y > .52) {
      // Modelled roofs supply their own slope. Painted ridges supply the
      // direction on distant flat copies. Plain flat roofs keep a matte finish.
      bool pitched = length(vSurfaceNormal.xz) > .02;
      vec2 axis = pitched ? normalize(vSurfaceNormal.xz) : vRidge.xy;
      if (length(axis) > .5) {
        vec2 tile = vec2(dot(p, vec2(-axis.y,axis.x)) / .31, dot(p,axis) / .39);
        float fade = 1. - smoothstep(.25,.68,max(fwidth(tile.x),fwidth(tile.y)));
        tile.x += .5 * mod(floor(tile.y),2.);
        float rows = sin(tile.y * 6.283) * .12 + cos(tile.x * 6.283) * .075;
        tint = vec3(.98 + fade * (rows + .13 * cellTone(tile)) + .09 * grain(p * .44));
        float d = dot(p-vRidge.zw,axis);
        vec2 face = pitched ? axis : axis*sign(d);
        float sun = dot(face,vec2(.65,.76));
        float clay = smoothstep(.02,.18,diffuseColor.r-diffuseColor.b);
        tint *= mix(vec3(.73,.85,.96),vec3(1.05,.72,.56),clay);
        tint *= 1. + .24*sun;
        if (!pitched) tint *= 1. + .26*(1.-smoothstep(.06,.32,abs(d)));
      } else {
        tint = vec3(.93 + .18 * grain(p * .4) + .09 * grain(p * 8.));
        vec2 sheet = p / vec2(3.2,5.6);
        float joint = max(abs(fract(sheet.x)-.5),abs(fract(sheet.y)-.5));
        float fade = 1.-smoothstep(.06,.20,max(fwidth(sheet.x),fwidth(sheet.y)));
        tint *= vec3(.82,.91,.98)*(1. + fade*(.13*cellTone(sheet)-.24*smoothstep(.454,.5,joint)));
      }
    } else {
      tint = vec3(1.09,1.01,.92);
    }
  `};function bp(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();e.customProgramCacheKey=()=>r+`-surface-`+t,e.onBeforeCompile=(r,i)=>{n.call(e,r,i),Object.assign(r.uniforms,Kf),r.uniforms.uSurfaceAmount=mp,r.uniforms.uGrain={value:vp()};let a=`varying vec3 vSurface;
`+(t===`roof`||t===`ground`?`varying vec3 vSurfaceNormal;
`:``);r.vertexShader=a+r.vertexShader.replace(`#include <begin_vertex>`,`
      #include <begin_vertex>
      vSurface = ${t===`paving`?`vec3(uv.x,0.,uv.y)`:`position`};
      ${t===`roof`||t===`ground`?`vSurfaceNormal = normal;`:``}
    `),r.fragmentShader=qf+a+`
      uniform sampler2D uGrain;
      uniform float uSurfaceAmount;
      float grain(vec2 coord) { return texture2D(uGrain, coord / 128.).r - .5; }
      float cellTone(vec2 coord) { return texture2DLodEXT(uGrain, (floor(coord)+.5)/128., 0.).g - .5; }
    `+r.fragmentShader.replace(`#include <color_fragment>`,`
      #include <color_fragment>
      if (uEnviro > .5) { ${Jf[t]} }
      if (uSurfaceAmount > 0.) {
        vec2 p = vSurface.xz;
        vec3 tint = vec3(1.);
        ${yp[t]}
        diffuseColor.rgb *= mix(vec3(1.), tint, uSurfaceAmount);
      }
    `),(t===`asphalt`||t===`paving`)&&(r.uniforms.uStreetDusk=rp,r.vertexShader=`varying vec2 streetXZ;
`+r.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
streetXZ = position.xz;`),r.fragmentShader=`varying vec2 streetXZ; uniform float uStreetDusk;
`+r.fragmentShader.replace(`#include <emissivemap_fragment>`,`
        #include <emissivemap_fragment>
        if (uStreetDusk > 0.) {
          vec2 block = fract(streetXZ / 19.) - .5;
          float pool = max(0.,1. - 4. * dot(block,block));
          totalEmissiveRadiance += vec3(.14,.074,.026) * uStreetDusk * (.09 + pool*pool);
        }
      `))}}var xp={ground:`#ebe6dc`,farmland:`#e5e0cd`,green:`#cbd7b6`,forest:`#b4c69c`,sand:`#ede0c0`,plaza:`#f5f2eb`,water:`#a9c5d6`,roadFill:`#fbfaf6`,roadCasing:`#998c76`,path:`#f6f2ea`,rail:`#8e877b`},Sp={farmland:`#eef1f2`,green:`#e8eef1`,forest:`#dbe4e6`},Cp=[`farmland`,`green`,`forest`,`sand`,`plaza`,`lawn`,`water`],wp=new Set([`grass`,`meadow`,`grassland`,`flowerbed`,`village_green`]),Tp=e=>e.kind===`green`&&e.cls&&wp.has(e.cls)?`lawn`:e.kind,Ep={farmland:`green`,green:`green`,lawn:`green`,forest:`green`,sand:`green`,plaza:`roads`,water:`water`},Dp={path:0,service:1,minor:2,tertiary:3,secondary:4,primary:5,motorway:6,rail:7,stream:-1,canal:-1,river:-1},Op=class{px;canvas;texture;seaLayer=null;painters=[];cut=null;snow=!1;constructor(e){this.px=e,this.canvas=document.createElement(`canvas`),this.canvas.width=e,this.canvas.height=e,this.texture=new Wa(this.canvas),this.texture.colorSpace=an,this.texture.minFilter=We,this.texture.generateMipmaps=!0,this.draw(null,1e3,{roads:!0,water:!0,green:!0})}setSea(e){if(!e){this.seaLayer=null;return}let t=document.createElement(`canvas`);t.width=e.px,t.height=e.px;let n=t.getContext(`2d`),r=n.createImageData(e.px,e.px),[i,a,o]=kp(xp.water);for(let t=0;t<e.data.length;t++)e.data[t]&&(r.data[t*4]=i,r.data[t*4+1]=a,r.data[t*4+2]=o,r.data[t*4+3]=255);n.putImageData(r,0,0),this.seaLayer=t}draw(e,t,n){let r=this.canvas.getContext(`2d`),i=this.px,a=i/t,o=t/2;if(r.save(),r.fillStyle=xp.ground,r.fillRect(0,0,i,i),!e){this.paintData(r,t),r.restore(),this.texture.needsUpdate=!0;return}this.seaLayer&&n.water&&(r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`,r.drawImage(this.seaLayer,0,0,i,i)),r.setTransform(a,0,0,-a,o*a,o*a),r.lineJoin=`round`,r.lineCap=`round`;let s=new Map;for(let t of e.areas){let e=Tp(t),n=s.get(e);n?n.push(t):s.set(e,[t])}for(let e of Cp){if(!n[Ep[e]])continue;let t=s.get(e);if(!t)continue;let i=e===`lawn`?`green`:e;r.fillStyle=(this.snow?Sp[i]:void 0)??xp[i],r.beginPath();for(let e of t)for(let t of e.polys){Ap(r,t.outer);for(let e of t.holes)Ap(r,e)}r.fill(`nonzero`)}let c=.8/a;if(n.water){r.strokeStyle=xp.water;for(let t of e.lines)Dp[t.kind]>=0||jp(r,t,Math.max(t.widthM,c))}if(n.roads){let t=e.lines.filter(e=>Dp[e.kind]>=0&&e.kind!==`rail`).sort((e,t)=>Dp[e.kind]-Dp[t.kind]);r.strokeStyle=xp.path;for(let e of t)e.kind===`path`&&jp(r,e,Math.max(e.widthM,c));let n=t.filter(e=>e.kind!==`path`),i=Math.max(4,3/a);r.strokeStyle=xp.roadCasing;for(let e of n)jp(r,e,Math.max(e.widthM,c)+i);r.strokeStyle=xp.roadFill;for(let e of n)jp(r,e,Math.max(e.widthM,c));r.strokeStyle=xp.rail;for(let t of e.lines)t.kind===`rail`&&jp(r,t,Math.max(t.widthM*.6,c))}if(this.cut?.length&&n.water){r.globalCompositeOperation=`destination-out`,r.fillStyle=`#000`,r.beginPath();for(let e of this.cut)for(let t of[e.outer,...e.holes])Ap(r,t);r.fill(`nonzero`),r.globalCompositeOperation=`source-over`}this.paintData(r,t),r.restore(),this.texture.needsUpdate=!0}paintData(e,t){if(!this.painters.length)return;let n=this.px/t,r=t/2;e.save(),e.setTransform(n,0,0,-n,r*n,r*n);for(let n of this.painters)n(e,t);e.restore()}dispose(){this.texture.dispose()}};function kp(e){let t=Number.parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]}function Ap(e,t){if(!(t.length<3)){e.moveTo(t[0][0],t[0][1]);for(let n=1;n<t.length;n++)e.lineTo(t[n][0],t[n][1]);e.closePath()}}function jp(e,t,n){e.lineWidth=n,e.beginPath(),e.moveTo(t.pts[0][0],t.pts[0][1]);for(let n=1;n<t.pts.length;n++)e.lineTo(t.pts[n][0],t.pts[n][1]);e.stroke()}var Mp=s(((e,t,n)=>{(function(n,r){typeof e==`object`&&t!==void 0?t.exports=r():typeof define==`function`&&define.amd?define(r):(n=typeof globalThis<`u`?globalThis:n||self,n.polygonClipping=r())})(n,(function(){function e(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(o){if(r)throw TypeError(`Generator is already executing.`);for(;n;)try{if(r=1,i&&(a=o[0]&2?i.return:o[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,o[1])).done)return a;switch(i=0,a&&(o=[o[0]&2,a.value]),o[0]){case 0:case 1:a=o;break;case 4:return n.label++,{value:o[1],done:!1};case 5:n.label++,i=o[1],o=[0];continue;case 7:o=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(o[0]===6||o[0]===2)){n=0;continue}if(o[0]===3&&(!a||o[1]>a[0]&&o[1]<a[3])){n.label=o[1];break}if(o[0]===6&&n.label<a[1]){n.label=a[1],a=o;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(o);break}a[2]&&n.ops.pop(),n.trys.pop();continue}o=t.call(e,n)}catch(e){o=[6,e],i=0}finally{r=a=0}if(o[0]&5)throw o[1];return{value:o[0]?o[1]:void 0,done:!0}}}var t=function(){function e(e,t){this.next=null,this.key=e,this.data=t,this.left=null,this.right=null}return e}();function n(e,t){return e>t?1:e<t?-1:0}function r(e,n,r){for(var i=new t(null,null),a=i,o=i;;){var s=r(e,n.key);if(s<0){if(n.left===null)break;if(r(e,n.left.key)<0){var c=n.left;if(n.left=c.right,c.right=n,n=c,n.left===null)break}o.left=n,o=n,n=n.left}else if(s>0){if(n.right===null)break;if(r(e,n.right.key)>0){var c=n.right;if(n.right=c.left,c.left=n,n=c,n.right===null)break}a.right=n,a=n,n=n.right}else break}return a.right=n.left,o.left=n.right,n.left=i.right,n.right=i.left,n}function i(e,n,i,a){var o=new t(e,n);if(i===null)return o.left=o.right=null,o;i=r(e,i,a);var s=a(e,i.key);return s<0?(o.left=i.left,o.right=i,i.left=null):s>=0&&(o.right=i.right,o.left=i,i.right=null),o}function a(e,t,n){var i=null,a=null;if(t){t=r(e,t,n);var o=n(t.key,e);o===0?(i=t.left,a=t.right):o<0?(a=t.right,t.right=null,i=t):(i=t.left,t.left=null,a=t)}return{left:i,right:a}}function o(e,t,n){return t===null?e:(e===null||(t=r(e.key,t,n),t.left=e),t)}function s(e,t,n,r,i){if(e){r(``+t+(n?`└── `:`├── `)+i(e)+`
`);var a=t+(n?`    `:`│   `);e.left&&s(e.left,a,!1,r,i),e.right&&s(e.right,a,!0,r,i)}}var c=function(){function c(e){e===void 0&&(e=n),this._root=null,this._size=0,this._comparator=e}return c.prototype.insert=function(e,t){return this._size++,this._root=i(e,t,this._root,this._comparator)},c.prototype.add=function(e,n){var i=new t(e,n);this._root===null&&(i.left=i.right=null,this._size++,this._root=i);var a=this._comparator,o=r(e,this._root,a),s=a(e,o.key);return s===0?this._root=o:(s<0?(i.left=o.left,i.right=o,o.left=null):s>0&&(i.right=o.right,i.left=o,o.right=null),this._size++,this._root=i),this._root},c.prototype.remove=function(e){this._root=this._remove(e,this._root,this._comparator)},c.prototype._remove=function(e,t,n){var i;return t===null?null:(t=r(e,t,n),n(e,t.key)===0?(t.left===null?i=t.right:(i=r(e,t.left,n),i.right=t.right),this._size--,i):t)},c.prototype.pop=function(){var e=this._root;if(e){for(;e.left;)e=e.left;return this._root=r(e.key,this._root,this._comparator),this._root=this._remove(e.key,this._root,this._comparator),{key:e.key,data:e.data}}return null},c.prototype.findStatic=function(e){for(var t=this._root,n=this._comparator;t;){var r=n(e,t.key);if(r===0)return t;t=r<0?t.left:t.right}return null},c.prototype.find=function(e){return this._root&&(this._root=r(e,this._root,this._comparator),this._comparator(e,this._root.key)!==0)?null:this._root},c.prototype.contains=function(e){for(var t=this._root,n=this._comparator;t;){var r=n(e,t.key);if(r===0)return!0;t=r<0?t.left:t.right}return!1},c.prototype.forEach=function(e,t){for(var n=this._root,r=[],i=!1;!i;)n===null?r.length===0?i=!0:(n=r.pop(),e.call(t,n),n=n.right):(r.push(n),n=n.left);return this},c.prototype.range=function(e,t,n,r){for(var i=[],a=this._comparator,o=this._root,s;i.length!==0||o;)if(o)i.push(o),o=o.left;else{if(o=i.pop(),s=a(o.key,t),s>0)break;if(a(o.key,e)>=0&&n.call(r,o))return this;o=o.right}return this},c.prototype.keys=function(){var e=[];return this.forEach(function(t){var n=t.key;return e.push(n)}),e},c.prototype.values=function(){var e=[];return this.forEach(function(t){var n=t.data;return e.push(n)}),e},c.prototype.min=function(){return this._root?this.minNode(this._root).key:null},c.prototype.max=function(){return this._root?this.maxNode(this._root).key:null},c.prototype.minNode=function(e){if(e===void 0&&(e=this._root),e)for(;e.left;)e=e.left;return e},c.prototype.maxNode=function(e){if(e===void 0&&(e=this._root),e)for(;e.right;)e=e.right;return e},c.prototype.at=function(e){for(var t=this._root,n=!1,r=0,i=[];!n;)if(t)i.push(t),t=t.left;else if(i.length>0){if(t=i.pop(),r===e)return t;r++,t=t.right}else n=!0;return null},c.prototype.next=function(e){var t=this._root,n=null;if(e.right){for(n=e.right;n.left;)n=n.left;return n}for(var r=this._comparator;t;){var i=r(e.key,t.key);if(i===0)break;i<0?(n=t,t=t.left):t=t.right}return n},c.prototype.prev=function(e){var t=this._root,n=null;if(e.left!==null){for(n=e.left;n.right;)n=n.right;return n}for(var r=this._comparator;t;){var i=r(e.key,t.key);if(i===0)break;i<0?t=t.left:(n=t,t=t.right)}return n},c.prototype.clear=function(){return this._root=null,this._size=0,this},c.prototype.toList=function(){return d(this._root)},c.prototype.load=function(e,t,n){t===void 0&&(t=[]),n===void 0&&(n=!1);var r=e.length,i=this._comparator;if(n&&m(e,t,0,r-1,i),this._root===null)this._root=l(e,t,0,r),this._size=r;else{var a=p(this.toList(),u(e,t),i);r=this._size+r,this._root=f({head:a},0,r)}return this},c.prototype.isEmpty=function(){return this._root===null},Object.defineProperty(c.prototype,"size",{get:function(){return this._size},enumerable:!0,configurable:!0}),Object.defineProperty(c.prototype,"root",{get:function(){return this._root},enumerable:!0,configurable:!0}),c.prototype.toString=function(e){e===void 0&&(e=function(e){return String(e.key)});var t=[];return s(this._root,``,!0,function(e){return t.push(e)},e),t.join(``)},c.prototype.update=function(e,t,n){var r=this._comparator,s=a(e,this._root,r),c=s.left,l=s.right;r(e,t)<0?l=i(t,n,l,r):c=i(t,n,c,r),this._root=o(c,l,r)},c.prototype.split=function(e){return a(e,this._root,this._comparator)},c.prototype[Symbol.iterator]=function(){var t,n,r;return e(this,function(e){switch(e.label){case 0:t=this._root,n=[],r=!1,e.label=1;case 1:return r?[3,6]:t===null?[3,2]:(n.push(t),t=t.left,[3,5]);case 2:return n.length===0?[3,4]:(t=n.pop(),[4,t]);case 3:return e.sent(),t=t.right,[3,5];case 4:r=!0,e.label=5;case 5:return[3,1];case 6:return[2]}})},c}();function l(e,n,r,i){var a=i-r;if(a>0){var o=r+Math.floor(a/2),s=e[o],c=n[o],u=new t(s,c);return u.left=l(e,n,r,o),u.right=l(e,n,o+1,i),u}return null}function u(e,n){for(var r=new t(null,null),i=r,a=0;a<e.length;a++)i=i.next=new t(e[a],n[a]);return i.next=null,r.next}function d(e){for(var n=e,r=[],i=!1,a=new t(null,null),o=a;!i;)n?(r.push(n),n=n.left):r.length>0?(n=o=o.next=r.pop(),n=n.right):i=!0;return o.next=null,a.next}function f(e,t,n){var r=n-t;if(r>0){var i=t+Math.floor(r/2),a=f(e,t,i),o=e.head;return o.left=a,e.head=e.head.next,o.right=f(e,i+1,n),o}return null}function p(e,n,r){for(var i=new t(null,null),a=i,o=e,s=n;o!==null&&s!==null;)r(o.key,s.key)<0?(a.next=o,o=o.next):(a.next=s,s=s.next),a=a.next;return o===null?s!==null&&(a.next=s):a.next=o,i.next}function m(e,t,n,r,i){if(!(n>=r)){for(var a=e[n+r>>1],o=n-1,s=r+1;;){do o++;while(i(e[o],a)<0);do s--;while(i(e[s],a)>0);if(o>=s)break;var c=e[o];e[o]=e[s],e[s]=c,c=t[o],t[o]=t[s],t[s]=c}m(e,t,n,s,i),m(e,t,s+1,r,i)}}let h=(e,t)=>e.ll.x<=t.x&&t.x<=e.ur.x&&e.ll.y<=t.y&&t.y<=e.ur.y,g=(e,t)=>{if(t.ur.x<e.ll.x||e.ur.x<t.ll.x||t.ur.y<e.ll.y||e.ur.y<t.ll.y)return null;let n=e.ll.x<t.ll.x?t.ll.x:e.ll.x,r=e.ur.x<t.ur.x?e.ur.x:t.ur.x,i=e.ll.y<t.ll.y?t.ll.y:e.ll.y,a=e.ur.y<t.ur.y?e.ur.y:t.ur.y;return{ll:{x:n,y:i},ur:{x:r,y:a}}},_=2**-52;_===void 0&&(_=2**-52);let v=_*_,y=(e,t)=>{if(-_<e&&e<_&&-_<t&&t<_)return 0;let n=e-t;return n*n<v*e*t?0:e<t?-1:1};class b{constructor(){this.reset()}reset(){this.xRounder=new x,this.yRounder=new x}round(e,t){return{x:this.xRounder.round(e),y:this.yRounder.round(t)}}}class x{constructor(){this.tree=new c,this.round(0)}round(e){let t=this.tree.add(e),n=this.tree.prev(t);if(n!==null&&y(t.key,n.key)===0)return this.tree.remove(e),n.key;let r=this.tree.next(t);return r!==null&&y(t.key,r.key)===0?(this.tree.remove(e),r.key):e}}let S=new b,C=134217729;function w(e,t,n,r,i){let a,o,s,c,l=t[0],u=r[0],d=0,f=0;u>l==u>-l?(a=l,l=t[++d]):(a=u,u=r[++f]);let p=0;if(d<e&&f<n)for(u>l==u>-l?(o=l+a,s=a-(o-l),l=t[++d]):(o=u+a,s=a-(o-u),u=r[++f]),a=o,s!==0&&(i[p++]=s);d<e&&f<n;)u>l==u>-l?(o=a+l,c=o-a,s=a-(o-c)+(l-c),l=t[++d]):(o=a+u,c=o-a,s=a-(o-c)+(u-c),u=r[++f]),a=o,s!==0&&(i[p++]=s);for(;d<e;)o=a+l,c=o-a,s=a-(o-c)+(l-c),l=t[++d],a=o,s!==0&&(i[p++]=s);for(;f<n;)o=a+u,c=o-a,s=a-(o-c)+(u-c),u=r[++f],a=o,s!==0&&(i[p++]=s);return(a!==0||p===0)&&(i[p++]=a),p}function T(e,t){let n=t[0];for(let r=1;r<e;r++)n+=t[r];return n}function E(e){return new Float64Array(e)}let D=E(4),O=E(8),k=E(12),A=E(16),j=E(4);function M(e,t,n,r,i,a,o){let s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,E,M,N=e-i,P=n-i,F=t-a,I=r-a;b=N*I,f=C*N,p=f-(f-N),m=N-p,f=C*I,h=f-(f-I),g=I-h,x=m*g-(b-p*h-m*h-p*g),S=F*P,f=C*F,p=f-(f-F),m=F-p,f=C*P,h=f-(f-P),g=P-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,D[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,D[1]=y-(_+d)+(d-S),M=v+_,d=M-v,D[2]=v-(M-d)+(_-d),D[3]=M;let ee=T(4,D),te=22204460492503146e-32*o;if(ee>=te||-ee>=te||(d=e-N,s=e-(N+d)+(d-i),d=n-P,l=n-(P+d)+(d-i),d=t-F,c=t-(F+d)+(d-a),d=r-I,u=r-(I+d)+(d-a),s===0&&c===0&&l===0&&u===0)||(te=11093356479670487e-47*o+33306690738754706e-32*Math.abs(ee),ee+=N*u+I*s-(F*l+P*c),ee>=te||-ee>=te))return ee;b=s*I,f=C*s,p=f-(f-s),m=s-p,f=C*I,h=f-(f-I),g=I-h,x=m*g-(b-p*h-m*h-p*g),S=c*P,f=C*c,p=f-(f-c),m=c-p,f=C*P,h=f-(f-P),g=P-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,j[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,j[1]=y-(_+d)+(d-S),M=v+_,d=M-v,j[2]=v-(M-d)+(_-d),j[3]=M;let ne=w(4,D,4,j,O);b=N*u,f=C*N,p=f-(f-N),m=N-p,f=C*u,h=f-(f-u),g=u-h,x=m*g-(b-p*h-m*h-p*g),S=F*l,f=C*F,p=f-(f-F),m=F-p,f=C*l,h=f-(f-l),g=l-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,j[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,j[1]=y-(_+d)+(d-S),M=v+_,d=M-v,j[2]=v-(M-d)+(_-d),j[3]=M;let re=w(ne,O,4,j,k);b=s*u,f=C*s,p=f-(f-s),m=s-p,f=C*u,h=f-(f-u),g=u-h,x=m*g-(b-p*h-m*h-p*g),S=c*l,f=C*c,p=f-(f-c),m=c-p,f=C*l,h=f-(f-l),g=l-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,j[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,j[1]=y-(_+d)+(d-S),M=v+_,d=M-v,j[2]=v-(M-d)+(_-d),j[3]=M;let ie=w(re,k,4,j,A);return A[ie-1]}function N(e,t,n,r,i,a){let o=(t-a)*(n-i),s=(e-i)*(r-a),c=o-s,l=Math.abs(o+s);return Math.abs(c)>=33306690738754716e-32*l?c:-M(e,t,n,r,i,a,l)}let P=(e,t)=>e.x*t.y-e.y*t.x,F=(e,t)=>e.x*t.x+e.y*t.y,I=(e,t,n)=>{let r=N(e.x,e.y,t.x,t.y,n.x,n.y);return r>0?-1:+(r<0)},ee=e=>Math.sqrt(F(e,e)),te=(e,t,n)=>{let r={x:t.x-e.x,y:t.y-e.y},i={x:n.x-e.x,y:n.y-e.y};return P(i,r)/ee(i)/ee(r)},ne=(e,t,n)=>{let r={x:t.x-e.x,y:t.y-e.y},i={x:n.x-e.x,y:n.y-e.y};return F(i,r)/ee(i)/ee(r)},re=(e,t,n)=>t.y===0?null:{x:e.x+t.x/t.y*(n-e.y),y:n},ie=(e,t,n)=>t.x===0?null:{x:n,y:e.y+t.y/t.x*(n-e.x)},ae=(e,t,n,r)=>{if(t.x===0)return ie(n,r,e.x);if(r.x===0)return ie(e,t,n.x);if(t.y===0)return re(n,r,e.y);if(r.y===0)return re(e,t,n.y);let i=P(t,r);if(i==0)return null;let a={x:n.x-e.x,y:n.y-e.y},o=P(a,t)/i,s=P(a,r)/i,c=e.x+s*t.x,l=n.x+o*r.x,u=e.y+s*t.y,d=n.y+o*r.y;return{x:(c+l)/2,y:(u+d)/2}};class L{static compare(e,t){let n=L.comparePoints(e.point,t.point);return n===0?(e.point!==t.point&&e.link(t),e.isLeft===t.isLeft?se.compare(e.segment,t.segment):e.isLeft?1:-1):n}static comparePoints(e,t){return e.x<t.x?-1:e.x>t.x?1:e.y<t.y?-1:+(e.y>t.y)}constructor(e,t){e.events===void 0?e.events=[this]:e.events.push(this),this.point=e,this.isLeft=t}link(e){if(e.point===this.point)throw Error(`Tried to link already linked events`);let t=e.point.events;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.point.events.push(n),n.point=this.point}this.checkForConsuming()}checkForConsuming(){let e=this.point.events.length;for(let t=0;t<e;t++){let n=this.point.events[t];if(n.segment.consumedBy===void 0)for(let r=t+1;r<e;r++){let e=this.point.events[r];e.consumedBy===void 0&&n.otherSE.point.events===e.otherSE.point.events&&n.segment.consume(e.segment)}}}getAvailableLinkedEvents(){let e=[];for(let t=0,n=this.point.events.length;t<n;t++){let n=this.point.events[t];n!==this&&!n.segment.ringOut&&n.segment.isInResult()&&e.push(n)}return e}getLeftmostComparator(e){let t=new Map,n=n=>{let r=n.otherSE;t.set(n,{sine:te(this.point,e.point,r.point),cosine:ne(this.point,e.point,r.point)})};return(e,r)=>{t.has(e)||n(e),t.has(r)||n(r);let{sine:i,cosine:a}=t.get(e),{sine:o,cosine:s}=t.get(r);return i>=0&&o>=0?a<s?1:a>s?-1:0:i<0&&o<0?a<s?-1:+(a>s):o<i?-1:+(o>i)}}}let oe=0;class se{static compare(e,t){let n=e.leftSE.point.x,r=t.leftSE.point.x,i=e.rightSE.point.x,a=t.rightSE.point.x;if(a<n)return 1;if(i<r)return-1;let o=e.leftSE.point.y,s=t.leftSE.point.y,c=e.rightSE.point.y,l=t.rightSE.point.y;if(n<r){if(s<o&&s<c)return 1;if(s>o&&s>c)return-1;let n=e.comparePoint(t.leftSE.point);if(n<0)return 1;if(n>0)return-1;let r=t.comparePoint(e.rightSE.point);return r===0?-1:r}if(n>r){if(o<s&&o<l)return-1;if(o>s&&o>l)return 1;let n=t.comparePoint(e.leftSE.point);if(n!==0)return n;let r=e.comparePoint(t.rightSE.point);return r<0?1:r>0?-1:1}if(o<s)return-1;if(o>s)return 1;if(i<a){let n=t.comparePoint(e.rightSE.point);if(n!==0)return n}if(i>a){let n=e.comparePoint(t.rightSE.point);if(n<0)return 1;if(n>0)return-1}if(i!==a){let e=c-o,t=i-n,u=l-s,d=a-r;if(e>t&&u<d)return 1;if(e<t&&u>d)return-1}return i>a?1:i<a||c<l?-1:c>l?1:e.id<t.id?-1:+(e.id>t.id)}constructor(e,t,n,r){this.id=++oe,this.leftSE=e,e.segment=this,e.otherSE=t,this.rightSE=t,t.segment=this,t.otherSE=e,this.rings=n,this.windings=r}static fromRing(e,t,n){let r,i,a,o=L.comparePoints(e,t);if(o<0)r=e,i=t,a=1;else if(o>0)r=t,i=e,a=-1;else throw Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);let s=new L(r,!0),c=new L(i,!1);return new se(s,c,[n],[a])}replaceRightSE(e){this.rightSE=e,this.rightSE.segment=this,this.rightSE.otherSE=this.leftSE,this.leftSE.otherSE=this.rightSE}bbox(){let e=this.leftSE.point.y,t=this.rightSE.point.y;return{ll:{x:this.leftSE.point.x,y:e<t?e:t},ur:{x:this.rightSE.point.x,y:e>t?e:t}}}vector(){return{x:this.rightSE.point.x-this.leftSE.point.x,y:this.rightSE.point.y-this.leftSE.point.y}}isAnEndpoint(e){return e.x===this.leftSE.point.x&&e.y===this.leftSE.point.y||e.x===this.rightSE.point.x&&e.y===this.rightSE.point.y}comparePoint(e){if(this.isAnEndpoint(e))return 0;let t=this.leftSE.point,n=this.rightSE.point,r=this.vector();if(t.x===n.x)return e.x===t.x?0:e.x<t.x?1:-1;let i=(e.y-t.y)/r.y,a=t.x+i*r.x;if(e.x===a)return 0;let o=(e.x-t.x)/r.x,s=t.y+o*r.y;return e.y===s?0:e.y<s?-1:1}getIntersection(e){let t=this.bbox(),n=e.bbox(),r=g(t,n);if(r===null)return null;let i=this.leftSE.point,a=this.rightSE.point,o=e.leftSE.point,s=e.rightSE.point,c=h(t,o)&&this.comparePoint(o)===0,l=h(n,i)&&e.comparePoint(i)===0,u=h(t,s)&&this.comparePoint(s)===0,d=h(n,a)&&e.comparePoint(a)===0;if(l&&c)return d&&!u?a:!d&&u?s:null;if(l)return u&&i.x===s.x&&i.y===s.y?null:i;if(c)return d&&a.x===o.x&&a.y===o.y?null:o;if(d&&u)return null;if(d)return a;if(u)return s;let f=ae(i,this.vector(),o,e.vector());return f===null||!h(r,f)?null:S.round(f.x,f.y)}split(e){let t=[],n=e.events!==void 0,r=new L(e,!0),i=new L(e,!1),a=this.rightSE;this.replaceRightSE(i),t.push(i),t.push(r);let o=new se(r,a,this.rings.slice(),this.windings.slice());return L.comparePoints(o.leftSE.point,o.rightSE.point)>0&&o.swapEvents(),L.comparePoints(this.leftSE.point,this.rightSE.point)>0&&this.swapEvents(),n&&(r.checkForConsuming(),i.checkForConsuming()),t}swapEvents(){let e=this.rightSE;this.rightSE=this.leftSE,this.leftSE=e,this.leftSE.isLeft=!0,this.rightSE.isLeft=!1;for(let e=0,t=this.windings.length;e<t;e++)this.windings[e]*=-1}consume(e){let t=this,n=e;for(;t.consumedBy;)t=t.consumedBy;for(;n.consumedBy;)n=n.consumedBy;let r=se.compare(t,n);if(r!==0){if(r>0){let e=t;t=n,n=e}if(t.prev===n){let e=t;t=n,n=e}for(let e=0,r=n.rings.length;e<r;e++){let r=n.rings[e],i=n.windings[e],a=t.rings.indexOf(r);a===-1?(t.rings.push(r),t.windings.push(i)):t.windings[a]+=i}n.rings=null,n.windings=null,n.consumedBy=t,n.leftSE.consumedBy=t.leftSE,n.rightSE.consumedBy=t.rightSE}}prevInResult(){return this._prevInResult===void 0&&(this._prevInResult=this.prev?this.prev.isInResult()?this.prev:this.prev.prevInResult():null),this._prevInResult}beforeState(){if(this._beforeState!==void 0)return this._beforeState;if(!this.prev)this._beforeState={rings:[],windings:[],multiPolys:[]};else{let e=this.prev.consumedBy||this.prev;this._beforeState=e.afterState()}return this._beforeState}afterState(){if(this._afterState!==void 0)return this._afterState;let e=this.beforeState();this._afterState={rings:e.rings.slice(0),windings:e.windings.slice(0),multiPolys:[]};let t=this._afterState.rings,n=this._afterState.windings,r=this._afterState.multiPolys;for(let e=0,r=this.rings.length;e<r;e++){let r=this.rings[e],i=this.windings[e],a=t.indexOf(r);a===-1?(t.push(r),n.push(i)):n[a]+=i}let i=[],a=[];for(let e=0,r=t.length;e<r;e++){if(n[e]===0)continue;let r=t[e],o=r.poly;if(a.indexOf(o)===-1){if(r.isExterior)i.push(o);else{a.indexOf(o)===-1&&a.push(o);let e=i.indexOf(r.poly);e!==-1&&i.splice(e,1)}}}for(let e=0,t=i.length;e<t;e++){let t=i[e].multiPoly;r.indexOf(t)===-1&&r.push(t)}return this._afterState}isInResult(){if(this.consumedBy)return!1;if(this._isInResult!==void 0)return this._isInResult;let e=this.beforeState().multiPolys,t=this.afterState().multiPolys;switch(R.type){case`union`:{let n=e.length===0,r=t.length===0;this._isInResult=n!==r;break}case`intersection`:{let n,r;e.length<t.length?(n=e.length,r=t.length):(n=t.length,r=e.length),this._isInResult=r===R.numMultiPolys&&n<r;break}case`xor`:{let n=Math.abs(e.length-t.length);this._isInResult=n%2==1;break}case`difference`:{let n=e=>e.length===1&&e[0].isSubject;this._isInResult=n(e)!==n(t);break}default:throw Error(`Unrecognized operation type found ${R.type}`)}return this._isInResult}}class ce{constructor(e,t,n){if(!Array.isArray(e)||e.length===0||(this.poly=t,this.isExterior=n,this.segments=[],typeof e[0][0]!=`number`||typeof e[0][1]!=`number`))throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);let r=S.round(e[0][0],e[0][1]);this.bbox={ll:{x:r.x,y:r.y},ur:{x:r.x,y:r.y}};let i=r;for(let t=1,n=e.length;t<n;t++){if(typeof e[t][0]!=`number`||typeof e[t][1]!=`number`)throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);let n=S.round(e[t][0],e[t][1]);(n.x!==i.x||n.y!==i.y)&&(this.segments.push(se.fromRing(i,n,this)),n.x<this.bbox.ll.x&&(this.bbox.ll.x=n.x),n.y<this.bbox.ll.y&&(this.bbox.ll.y=n.y),n.x>this.bbox.ur.x&&(this.bbox.ur.x=n.x),n.y>this.bbox.ur.y&&(this.bbox.ur.y=n.y),i=n)}(r.x!==i.x||r.y!==i.y)&&this.segments.push(se.fromRing(i,r,this))}getSweepEvents(){let e=[];for(let t=0,n=this.segments.length;t<n;t++){let n=this.segments[t];e.push(n.leftSE),e.push(n.rightSE)}return e}}class le{constructor(e,t){if(!Array.isArray(e))throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);this.exteriorRing=new ce(e[0],this,!0),this.bbox={ll:{x:this.exteriorRing.bbox.ll.x,y:this.exteriorRing.bbox.ll.y},ur:{x:this.exteriorRing.bbox.ur.x,y:this.exteriorRing.bbox.ur.y}},this.interiorRings=[];for(let t=1,n=e.length;t<n;t++){let n=new ce(e[t],this,!1);n.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=n.bbox.ll.x),n.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=n.bbox.ll.y),n.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=n.bbox.ur.x),n.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=n.bbox.ur.y),this.interiorRings.push(n)}this.multiPoly=t}getSweepEvents(){let e=this.exteriorRing.getSweepEvents();for(let t=0,n=this.interiorRings.length;t<n;t++){let n=this.interiorRings[t].getSweepEvents();for(let t=0,r=n.length;t<r;t++)e.push(n[t])}return e}}class ue{constructor(e,t){if(!Array.isArray(e))throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);try{typeof e[0][0][0]==`number`&&(e=[e])}catch{}this.polys=[],this.bbox={ll:{x:1/0,y:1/0},ur:{x:-1/0,y:-1/0}};for(let t=0,n=e.length;t<n;t++){let n=new le(e[t],this);n.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=n.bbox.ll.x),n.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=n.bbox.ll.y),n.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=n.bbox.ur.x),n.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=n.bbox.ur.y),this.polys.push(n)}this.isSubject=t}getSweepEvents(){let e=[];for(let t=0,n=this.polys.length;t<n;t++){let n=this.polys[t].getSweepEvents();for(let t=0,r=n.length;t<r;t++)e.push(n[t])}return e}}class de{static factory(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];if(!r.isInResult()||r.ringOut)continue;let i=null,a=r.leftSE,o=r.rightSE,s=[a],c=a.point,l=[];for(;i=a,a=o,s.push(a),a.point!==c;)for(;;){let e=a.getAvailableLinkedEvents();if(e.length===0){let e=s[0].point,t=s[s.length-1].point;throw Error(`Unable to complete output ring starting at [${e.x}, ${e.y}]. Last matching segment found ends at [${t.x}, ${t.y}].`)}if(e.length===1){o=e[0].otherSE;break}let n=null;for(let e=0,t=l.length;e<t;e++)if(l[e].point===a.point){n=e;break}if(n!==null){let e=l.splice(n)[0],r=s.splice(e.index);r.unshift(r[0].otherSE),t.push(new de(r.reverse()));continue}l.push({index:s.length,point:a.point});let r=a.getLeftmostComparator(i);o=e.sort(r)[0].otherSE;break}t.push(new de(s))}return t}constructor(e){this.events=e;for(let t=0,n=e.length;t<n;t++)e[t].segment.ringOut=this;this.poly=null}getGeom(){let e=this.events[0].point,t=[e];for(let n=1,r=this.events.length-1;n<r;n++){let r=this.events[n].point,i=this.events[n+1].point;I(r,e,i)!==0&&(t.push(r),e=r)}if(t.length===1)return null;let n=t[0],r=t[1];I(n,e,r)===0&&t.shift(),t.push(t[0]);let i=this.isExteriorRing()?1:-1,a=this.isExteriorRing()?0:t.length-1,o=this.isExteriorRing()?t.length:-1,s=[];for(let e=a;e!=o;e+=i)s.push([t[e].x,t[e].y]);return s}isExteriorRing(){if(this._isExteriorRing===void 0){let e=this.enclosingRing();this._isExteriorRing=!e||!e.isExteriorRing()}return this._isExteriorRing}enclosingRing(){return this._enclosingRing===void 0&&(this._enclosingRing=this._calcEnclosingRing()),this._enclosingRing}_calcEnclosingRing(){let e=this.events[0];for(let t=1,n=this.events.length;t<n;t++){let n=this.events[t];L.compare(e,n)>0&&(e=n)}let t=e.segment.prevInResult(),n=t?t.prevInResult():null;for(;;){if(!t)return null;if(!n)return t.ringOut;if(n.ringOut!==t.ringOut)return n.ringOut.enclosingRing()===t.ringOut?t.ringOut.enclosingRing():t.ringOut;t=n.prevInResult(),n=t?t.prevInResult():null}}}class fe{constructor(e){this.exteriorRing=e,e.poly=this,this.interiorRings=[]}addInterior(e){this.interiorRings.push(e),e.poly=this}getGeom(){let e=[this.exteriorRing.getGeom()];if(e[0]===null)return null;for(let t=0,n=this.interiorRings.length;t<n;t++){let n=this.interiorRings[t].getGeom();n!==null&&e.push(n)}return e}}class pe{constructor(e){this.rings=e,this.polys=this._composePolys(e)}getGeom(){let e=[];for(let t=0,n=this.polys.length;t<n;t++){let n=this.polys[t].getGeom();n!==null&&e.push(n)}return e}_composePolys(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];if(!r.poly){if(r.isExteriorRing())t.push(new fe(r));else{let e=r.enclosingRing();e.poly||t.push(new fe(e)),e.poly.addInterior(r)}}}return t}}class me{constructor(e){let t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:se.compare;this.queue=e,this.tree=new c(t),this.segments=[]}process(e){let t=e.segment,n=[];if(e.consumedBy)return e.isLeft?this.queue.remove(e.otherSE):this.tree.remove(t),n;let r=e.isLeft?this.tree.add(t):this.tree.find(t);if(!r)throw Error(`Unable to find segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] in SweepLine tree.`);let i=r,a=r,o,s;for(;o===void 0;)i=this.tree.prev(i),i===null?o=null:i.key.consumedBy===void 0&&(o=i.key);for(;s===void 0;)a=this.tree.next(a),a===null?s=null:a.key.consumedBy===void 0&&(s=a.key);if(e.isLeft){let r=null;if(o){let e=o.getIntersection(t);if(e!==null&&(t.isAnEndpoint(e)||(r=e),!o.isAnEndpoint(e))){let t=this._splitSafely(o,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}}let i=null;if(s){let e=s.getIntersection(t);if(e!==null&&(t.isAnEndpoint(e)||(i=e),!s.isAnEndpoint(e))){let t=this._splitSafely(s,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}}if(r!==null||i!==null){let e=null;e=r===null?i:i===null||L.comparePoints(r,i)<=0?r:i,this.queue.remove(t.rightSE),n.push(t.rightSE);let a=t.split(e);for(let e=0,t=a.length;e<t;e++)n.push(a[e])}n.length>0?(this.tree.remove(t),n.push(e)):(this.segments.push(t),t.prev=o)}else{if(o&&s){let e=o.getIntersection(s);if(e!==null){if(!o.isAnEndpoint(e)){let t=this._splitSafely(o,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}if(!s.isAnEndpoint(e)){let t=this._splitSafely(s,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}}}this.tree.remove(t)}return n}_splitSafely(e,t){this.tree.remove(e);let n=e.rightSE;this.queue.remove(n);let r=e.split(t);return r.push(n),e.consumedBy===void 0&&this.tree.add(e),r}}let he=typeof process<`u`&&{}.POLYGON_CLIPPING_MAX_QUEUE_SIZE||1e6,ge=typeof process<`u`&&{}.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS||1e6;class _e{run(e,t,n){R.type=e,S.reset();let r=[new ue(t,!0)];for(let e=0,t=n.length;e<t;e++)r.push(new ue(n[e],!1));if(R.numMultiPolys=r.length,R.type===`difference`){let e=r[0],t=1;for(;t<r.length;)g(r[t].bbox,e.bbox)===null?r.splice(t,1):t++}if(R.type===`intersection`)for(let e=0,t=r.length;e<t;e++){let t=r[e];for(let n=e+1,i=r.length;n<i;n++)if(g(t.bbox,r[n].bbox)===null)return[]}let i=new c(L.compare);for(let e=0,t=r.length;e<t;e++){let t=r[e].getSweepEvents();for(let e=0,n=t.length;e<n;e++)if(i.insert(t[e]),i.size>he)throw Error(`Infinite loop when putting segment endpoints in a priority queue (queue size too big).`)}let a=new me(i),o=i.size,s=i.pop();for(;s;){let e=s.key;if(i.size===o){let t=e.segment;throw Error(`Unable to pop() ${e.isLeft?`left`:`right`} SweepEvent [${e.point.x}, ${e.point.y}] from segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] from queue.`)}if(i.size>he)throw Error(`Infinite loop when passing sweep line over endpoints (queue size too big).`);if(a.segments.length>ge)throw Error(`Infinite loop when passing sweep line over endpoints (too many sweep line segments).`);let t=a.process(e);for(let e=0,n=t.length;e<n;e++){let n=t[e];n.consumedBy===void 0&&i.insert(n)}o=i.size,s=i.pop()}S.reset();let l=de.factory(a.segments);return new pe(l).getGeom()}}let R=new _e;return{union:function(e){var t=[...arguments].slice(1);return R.run(`union`,e,t)},intersection:function(e){var t=[...arguments].slice(1);return R.run(`intersection`,e,t)},xor:function(e){var t=[...arguments].slice(1);return R.run(`xor`,e,t)},difference:function(e){var t=[...arguments].slice(1);return R.run(`difference`,e,t)}}}))}));function Np(e){let t=0;for(let n=0,r=e.length,i=r-1;n<r;i=n++)t+=e[i][0]*e[n][1]-e[n][0]*e[i][1];return t/2}function Pp(e,t){return Np(e)>0===t?e:e.slice().reverse()}function Fp(e){let t=[];for(let n of e){let e=t[t.length-1];e&&e[0]===n[0]&&e[1]===n[1]||t.push(n)}if(t.length>1){let e=t[0],n=t[t.length-1];e[0]===n[0]&&e[1]===n[1]&&t.pop()}return t}function Ip(e,t,n,r,i){let a=e,o=[[e=>e[0]>=t,(e,n)=>Lp(e,n,t)],[e=>e[0]<=r,(e,t)=>Lp(e,t,r)],[e=>e[1]>=n,(e,t)=>Rp(e,t,n)],[e=>e[1]<=i,(e,t)=>Rp(e,t,i)]];for(let[e,t]of o){if(a.length===0)break;let n=a;a=[];let r=n[n.length-1],i=e(r);for(let o of n){let n=e(o);n?(i||a.push(t(r,o)),a.push(o)):i&&a.push(t(r,o)),r=o,i=n}}return Fp(a)}function Lp(e,t,n){let r=(n-e[0])/(t[0]-e[0]);return[n,e[1]+r*(t[1]-e[1])]}function Rp(e,t,n){let r=(n-e[1])/(t[1]-e[1]);return[e[0]+r*(t[0]-e[0]),n]}function zp(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let[a,o]of e)a<t&&(t=a),o<n&&(n=o),a>r&&(r=a),o>i&&(i=o);return[t,n,r,i]}function Bp(e,t){let[n,r]=e,i=!1;for(let e=0,a=t.length,o=a-1;e<a;o=e++){let[a,s]=t[e],[c,l]=t[o];s>r!=l>r&&n<(c-a)*(r-s)/(l-s)+a&&(i=!i)}return i}function Vp(e){let t=0,n=0,r=0;for(let i=0,a=e.length,o=a-1;i<a;o=i++){let a=e[o][0]*e[i][1]-e[i][0]*e[o][1];t+=a,n+=(e[o][0]+e[i][0])*a,r+=(e[o][1]+e[i][1])*a}if(Math.abs(t)<1e-9){let t=0,n=0;for(let[r,i]of e)t+=r,n+=i;return[t/e.length,n/e.length]}return[n/(3*t),r/(3*t)]}function Hp(e,t,n,r,i,a=.5){let o=Ip(e.outer,t,n,r,i);if(o.length<3||Math.abs(Np(o))<a)return null;let s=e.holes.map(e=>Ip(e,t,n,r,i)).filter(e=>e.length>=3&&Math.abs(Np(e))>=a);return{outer:Pp(o,!0),holes:s.map(e=>Pp(e,!1))}}function Up(e,t=.005){let n=e.slice(),r=!0;for(;r&&n.length>=3;){r=!1;for(let e=0;e<n.length&&n.length>=3;e++){let i=n[(e-1+n.length)%n.length],a=n[e],o=n[(e+1)%n.length],s=a[0]===o[0]&&a[1]===o[1]||Math.hypot(o[0]-a[0],o[1]-a[1])<t,c=(a[1]-i[1])*(o[0]-a[0])-(a[0]-i[0])*(o[1]-a[1]),l=c===0,u=(a[0]-i[0])*(o[0]-a[0])+(a[1]-i[1])*(o[1]-a[1])<0&&Math.abs(c)<.017*Math.hypot(a[0]-i[0],a[1]-i[1])*Math.hypot(o[0]-a[0],o[1]-a[1]);(s||l||u)&&(n.splice(e,1),r=!0,e--)}}return n}var Wp=l(Mp(),1);function Gp(e,t,n,r,i,a=.5){let[o,s,c,l]=zp(e.outer);if(c<=t||o>=r||l<=n||s>=i)return[];if(o>=t&&c<=r&&s>=n&&l<=i)return Math.abs(Np(e.outer))>=a?[e]:[];let u=[[t,n],[r,n],[r,i],[t,i]];try{return Yp(Wp.default.intersection(Jp(e),[qp(u)]),a)}catch{let o=Hp(e,t,n,r,i,a);return o?[o]:[]}}function Kp(e){if(e.length<2)return e;try{let[t,...n]=e.map(Jp);return Yp(Wp.default.union(t,...n),0)}catch{return e}}var qp=e=>[...e,e[0]],Jp=e=>[qp(e.outer),...e.holes.map(qp)];function Yp(e,t){let n=[];for(let[r,...i]of e){let e=r.slice(0,-1);e.length<3||Math.abs(Np(e))<t||n.push({outer:Pp(e,!0),holes:i.map(e=>Pp(e.slice(0,-1),!1)).filter(e=>e.length>=3)})}return n}function Xp(e,t,n){let r=t/2;return[(e[0]+r)/t*n,(r-e[1])/t*n]}function Zp(e,t,n,r){let i=0,a=1,o=t[0]-e[0],s=t[1]-e[1],c=[[-o,e[0]-n],[o,r-e[0]],[-s,e[1]-n],[s,r-e[1]]];for(let[e,t]of c)if(e===0){if(t<0)return null}else{let n=t/e;if(e<0?i=Math.max(i,n):a=Math.min(a,n),i>a)return null}return[[e[0]+i*o,e[1]+i*s],[e[0]+a*o,e[1]+a*s]]}function Qp(e,t,n,r){let i=Math.floor(n[0]),a=Math.floor(n[1]),o=Math.floor(r[0]),s=Math.floor(r[1]),c=Math.abs(o-i),l=-Math.abs(s-a),u=i<o?1:-1,d=a<s?1:-1,f=c+l;for(;i>=0&&a>=0&&i<t&&a<t&&(e[a*t+i]=1),i!==o||a!==s;){let e=2*f;e>=l&&(f+=l,i+=u),e<=c&&(f+=c,a+=d)}}function $p(e,t,n=1024){if(!e.length)return null;let r=new Uint8Array(n*n),i=[],a=n+2;for(let o of e)for(let e=0;e+1<o.length;e++){let s=Zp(Xp(o[e],t,n),Xp(o[e+1],t,n),-2,a);if(!s)continue;Qp(r,n,s[0],s[1]);let c=s[1][0]-s[0][0],l=s[1][1]-s[0][1],u=Math.hypot(c,l);if(u<1e-6)continue;let d=Math.max(1,Math.floor(u/6));for(let e=0;e<d;e++){let t=(e+.5)/d,r=s[0][0]+c*t+-l/u*2.5,a=s[0][1]+l*t+c/u*2.5,o=Math.floor(r),f=Math.floor(a);o>=0&&f>=0&&o<n&&f<n&&i.push(f*n+o)}}if(!i.length)return null;let o=new Uint8Array(n*n),s=new Int32Array(n*n),c=0;for(let e of i)if(!(r[e]||o[e]))for(o[e]=1,s[c++]=e;c;){let e=s[--c],t=e%n,i=(e-t)/n;t>0&&!r[e-1]&&!o[e-1]&&(o[e-1]=1,s[c++]=e-1),t<n-1&&!r[e+1]&&!o[e+1]&&(o[e+1]=1,s[c++]=e+1),i>0&&!r[e-n]&&!o[e-n]&&(o[e-n]=1,s[c++]=e-n),i<n-1&&!r[e+n]&&!o[e+n]&&(o[e+n]=1,s[c++]=e+n)}for(let e=0;e<o.length;e++){if(!r[e]||o[e])continue;let t=e%n;(t>0&&o[e-1]===1||t<n-1&&o[e+1]===1||e>=n&&o[e-n]===1||e+n<o.length&&o[e+n]===1)&&(o[e]=2)}for(let e=0;e<o.length;e++)o[e]===2&&(o[e]=1);return{px:n,sizeM:t,data:o}}function em(e,t,n){let[r,i]=Xp([t,n],e.sizeM,e.px),a=Math.min(e.px-1,Math.max(0,Math.floor(r))),o=Math.min(e.px-1,Math.max(0,Math.floor(i)));return e.data[o*e.px+a]===1}function tm(e){let t=0;for(let n=0;n<e.data.length;n++)t+=e.data[n];return t/e.data.length}function nm(e,t,n=1024){if(!e.length)return null;let r=(typeof OffscreenCanvas<`u`?new OffscreenCanvas(n,n):Object.assign(document.createElement(`canvas`),{width:n,height:n})).getContext(`2d`,{willReadFrequently:!0});if(!r)return null;let i=n/t,a=t/2;r.setTransform(i,0,0,-i,a*i,a*i),r.fillStyle=`#000`,r.beginPath();for(let t of e)for(let e of[t.outer,...t.holes])e.forEach(([e,t],n)=>n?r.lineTo(e,t):r.moveTo(e,t)),r.closePath();r.fill(`nonzero`);let o=r.getImageData(0,0,n,n).data,s=new Uint8Array(n*n),c=!1;for(let e=0;e<s.length;e++)o[e*4+3]>127&&(s[e]=1,c=!0);return c?{px:n,sizeM:t,data:s}:null}var rm=1.4,im=.45,am=1.5,om=1.1,sm=4,cm=new Set([`lake`,`pond`,`reservoir`,`basin`,`wastewater`,`lagoon`,`oxbow`]),lm=class{polys;boxes;constructor(e){this.polys=e,this.boxes=e.map(e=>zp(e.outer))}has(e,t){for(let n=0;n<this.polys.length;n++){let r=this.boxes[n];if(e<r[0]||e>r[2]||t<r[1]||t>r[3])continue;let i=this.polys[n];if(Bp([e,t],i.outer)&&!i.holes.some(n=>Bp([e,t],n)))return!0}return!1}};function um(e,t,n=!1){let r=[],i=e.length,a=n?i:i-1;for(let n=0;n<a;n++){let a=e[n],o=e[(n+1)%i],s=Math.max(1,Math.ceil(Math.hypot(o[0]-a[0],o[1]-a[1])/t));for(let e=0;e<s;e++)r.push([a[0]+(o[0]-a[0])*e/s,a[1]+(o[1]-a[1])*e/s])}return n||r.push(e[i-1]),r}function dm(e){let t=[e[0]];for(let n=1;n+1<e.length;n++){let r=t[t.length-1],i=e[n+1],a=e[n],o=Math.hypot(i[0]-r[0],i[1]-r[1])||1;Math.abs((i[0]-r[0])*(a[1]-r[1])-(i[1]-r[1])*(a[0]-r[0]))/o>.3&&t.push(a)}return t.push(e[e.length-1]),t}function fm(e,t){let n=t/2,r=ym(e,!1);return[qp([...e.map((e,t)=>[e[0]+r[t][0]*n,e[1]+r[t][1]*n]),...e.map((e,t)=>[e[0]-r[t][0]*n,e[1]-r[t][1]*n]).reverse()])]}var pm=e=>e.map(e=>e.map(([e,t])=>[Math.round(e*100)/100,Math.round(t*100)/100]));function mm(e){if(!e.length)return[];let t=e.map(pm);try{let[e,...n]=t;return Wp.default.union(e,...n)}catch{let e=[];for(let n of t)try{e=e.length?Wp.default.union(e,n):Wp.default.union(n)}catch{}return e}}function hm(e,t,n,r){let i=n.map(Jp),a=[],o=[...n];for(let t of e)if(t.kind===`water`)for(let e of t.polys)e.outer.length<3||((t.cls&&cm.has(t.cls)?a:i).push(Jp(e)),o.push(e));let s=new lm(o);for(let e of t){if(e.kind!==`river`&&e.kind!==`canal`)continue;let t=um(e.pts,3),n=[],r=()=>{n.length>=2&&i.push(fm(dm(n),e.widthM)),n=[]};for(let e=0;e<t.length;e++)s.has(t[e][0],t[e][1])?n.length&&(n.push(t[e]),r()):(!n.length&&e>0&&n.push(t[e-1]),n.push(t[e]));r()}let c=[qp([[-r,-r],[r,-r],[r,r],[-r,r]])];try{let e=i.length?Wp.default.intersection(mm(i),c):[],t=a.length?Wp.default.intersection(mm(a),c):[];return t.length&&e.length&&(t=Wp.default.difference(t,e)),[...Yp(e,4).map(e=>({poly:e,quay:!0})),...Yp(t,4).map(e=>({poly:e,quay:!1}))]}catch{return o.map(e=>({poly:e,quay:!0}))}}function gm(e){let t=new lm(e.map(e=>e.poly));return(e,n)=>t.has(e,n)}function _m(e,t,n){let{n:r,sizeM:i,elev:a}=e,o=i/(r-1),s=i/2,c=document.createElement(`canvas`);c.width=r,c.height=r;let l=c.getContext(`2d`,{willReadFrequently:!0});l.setTransform(1/o,0,0,1/o,s/o+.5,s/o+.5),l.fillStyle=`#fff`,l.beginPath();for(let e of t)for(let t of[e.poly.outer,...e.poly.holes])vm(l,t);l.fill(`nonzero`);let u=l.getImageData(0,0,r,r).data,d=n.length?nm(n,i,1024):null,f=new Uint8Array(r*r).fill(1),p=0;for(let e=0;e<r;e++)for(let t=0;t<r;t++)u[(e*r+t)*4+3]<128||d&&em(d,-s+t*o,-s+e*o)||(f[e*r+t]=0,p++);let m=p;for(;p>0;){let e=[];for(let t=0;t<r;t++)for(let n=0;n<r;n++){let i=t*r+n;if(f[i])continue;let o=0,s=0;for(let e=-1;e<=1;e++)for(let i=-1;i<=1;i++){let c=n+i,l=t+e;!i&&!e||c<0||l<0||c>=r||l>=r||!f[l*r+c]||(o+=a[l*r+c],s++)}s&&e.push([i,o/s])}if(!e.length)break;for(let[t,n]of e)a[t]=n,f[t]=1;p-=e.length}return m}function vm(e,t){if(!(t.length<3)){e.moveTo(t[0][0],t[0][1]);for(let n=1;n<t.length;n++)e.lineTo(t[n][0],t[n][1]);e.closePath()}}function ym(e,t){let n=e.length;return e.map((r,i)=>{let a=t?e[(i-1+n)%n]:e[Math.max(0,i-1)],o=t?e[(i+1)%n]:e[Math.min(n-1,i+1)],s=[r[0]-a[0],r[1]-a[1]],c=[o[0]-r[0],o[1]-r[1]],l=Math.hypot(s[0],s[1]),u=Math.hypot(c[0],c[1]),d=l>1e-6?[-s[1]/l,s[0]/l]:[0,0],f=u>1e-6?[-c[1]/u,c[0]/u]:[0,0];if(l<=1e-6)return f;if(u<=1e-6)return d;let p=d[0]+f[0],m=d[1]+f[1],h=Math.hypot(p,m);if(h<1e-6)return d;p/=h,m/=h;let g=Math.min(2,1/Math.max(.5,p*d[0]+m*d[1]));return[p*g,m*g]})}var bm=class{pos=[];col=[];tri(e,t,n,r,i=r,a=r){this.pos.push(e[0],e[1],-e[2],t[0],t[1],-t[2],n[0],n[1],-n[2]);for(let e of[r,i,a])this.col.push(e.r,e.g,e.b)}wall(e,t,n,r,i,a,o,s,c){let l=[e[0],n,e[1]],u=[t[0],r,t[1]],d=[t[0],a,t[1]],f=[e[0],i,e[1]],p=t[0]-e[0];(t[1]-e[1])*o[0]-p*o[1]>=0?(this.tri(l,f,d,s,c,c),this.tri(l,d,u,s,c,s)):(this.tri(l,u,d,s,s,c),this.tri(l,d,f,s,c,c))}top(e,t,n,r,i,a,o){let s=[e[0],i,e[1]],c=[t[0],a,t[1]],l=[r[0],a,r[1]],u=[n[0],i,n[1]];this.tri(s,c,l,o),this.tri(s,l,u,o)}mesh(e){if(!this.pos.length)return null;let t=new qi;return t.setAttribute(`position`,new Z(new Float32Array(this.pos),3)),t.setAttribute(`color`,new Z(new Float32Array(this.col),3)),t.computeVertexNormals(),new _a(t,e)}},xm=new X(`#c9c1b1`),Sm=new X(`#5f5a50`),Cm=new X(`#8e8566`),wm=new X(`#5c5844`),Tm=`#5d9dc8`;function Em(e,t,n,r,i,a=!1,o=!1,s=!1){if(!e.length)return null;let c=gm(e),l=new Kr,{n:u,sizeM:d}=t,f=d/(u-1),p=d/2,m=t=>{let n=document.createElement(`canvas`);n.width=u-1,n.height=u-1;let r=n.getContext(`2d`,{willReadFrequently:!0});r.setTransform(1/f,0,0,1/f,p/f,p/f),r.fillStyle=`#fff`,r.beginPath();for(let n of e)if(n.quay===t)for(let e of[n.poly.outer,...n.poly.holes])vm(r,e);r.fill(`nonzero`);let i=r.getImageData(0,0,u-1,u-1).data,a=new Uint8Array((u-1)*(u-1));for(let e=0;e<u-1;e++)for(let t=0;t<u-1;t++)if(i[(e*(u-1)+t)*4+3])for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++){let i=t+r,o=e+n;i>=0&&o>=0&&i<u-1&&o<u-1&&(a[o*(u-1)+i]=1)}return a},h=m(!0),g=m(!1),_=new Float32Array(u*u),v=new Int32Array(u*u).fill(-1),y=[],b=[];for(let[e,t]of[[g,im],[h,rm]])for(let n=0;n<u-1;n++)for(let r=0;r<u-1;r++)if(e[n*(u-1)+r])for(let e of[n*u+r,n*u+r+1,(n+1)*u+r,(n+1)*u+r+1])_[e]=Math.max(_[e],t);let x=(e,t)=>{let r=t*u+e;if(v[r]<0){let i=-p+e*f,a=-p+t*f;v[r]=y.length/3,y.push(i,n(i,a)-_[r],-a)}return v[r]};for(let e=0;e<u-1;e++)for(let t=0;t<u-1;t++){if(!h[e*(u-1)+t]&&!g[e*(u-1)+t])continue;let n=x(t,e),r=x(t+1,e),i=x(t,e+1),a=x(t+1,e+1);b.push(n,r,i,r,a,i)}let S=new qi;S.setAttribute(`position`,new Z(new Float32Array(y),3)),S.setIndex(b);let C=new Float32Array(y.length);for(let e=1;e<C.length;e+=3)C[e]=1;if(S.setAttribute(`normal`,new Z(C,3)),a){let e=new Uint8Array(y.length),t=new X(`#4480a9`),n=new X(`#72acb2`),r=new X,i=new X(`#719e78`),a=new X(`#548f98`),s=new X(`#275f93`),c=Math.max(1,Math.round(54/f));for(let l=0;l<v.length;l++){if(v[l]<0)continue;let d=l%u,f=Math.floor(l/u),p=v[l]*3,m=0;d>=3&&!_[l-3]&&m++,d<u-3&&!_[l+3]&&m++,f>=3&&!_[l-3*u]&&m++,f<u-3&&!_[l+3*u]&&m++;let h=Math.sin(d*1.7+f*.8)*Math.sin(f*2.7-d*.4);if(r.copy(t).lerp(n,Math.min(1,.15+m*.38+h*.09)),o){let e=Im(_,u,d,f,c);r.lerp(_[l]===Math.fround(1.4)?a:i,.66*(1-e)),r.lerp(s,.6*e*(1-m/4))}e[p]=r.r*255,e[p+1]=r.g*255,e[p+2]=r.b*255,C[p]=.055*h,C[p+2]=.025*h}S.setAttribute(`color`,new Z(e,3,!0))}let w=new _a(S,new $o({color:a?16777215:Tm,vertexColors:a,roughness:.42,metalness:.05}));a&&s&&bp(w.material,`water`),w.receiveShadow=!0,w.renderOrder=-1,l.add(w);let T=new bm,E=new qm,D=new qm,O=new qm,k=r-.6;for(let t of e){let e=t.quay?rm:im,r=t.quay?am:om,[a,o]=t.quay?[xm,Sm]:[Cm,wm];for(let s of[t.poly.outer,...t.poly.holes]){let l=um(s,sm,!0),u=l.length;if(u<3)continue;let d=ym(l,!0),f=[],p=[];for(let e=0;e<u;e++){let t=l[e],n=l[(e+1)%u],r=(t[0]+n[0])/2,a=(t[1]+n[1])/2,o=Math.abs(t[0])>k&&Math.abs(n[0])>k&&Math.sign(t[0])===Math.sign(n[0])||Math.abs(t[1])>k&&Math.abs(n[1])>k&&Math.sign(t[1])===Math.sign(n[1]),s=Math.hypot(n[0]-t[0],n[1]-t[1])||1,d=r+(n[1]-t[1])/s*1.2,m=a-(n[0]-t[0])/s*1.2,h=!o&&!c(d,m);f.push(h),p.push(h&&!i(r,a))}let m=r/2-.05;for(let t=0;t<u;t++){if(!f[t])continue;let r=(t+1)%u,i=l[t],s=l[r],c=[i[0]+d[t][0]*m,i[1]+d[t][1]*m],p=[s[0]+d[r][0]*m,s[1]+d[r][1]*m],h=n(i[0],i[1]),g=n(s[0],s[1]),_=Math.hypot(s[0]-i[0],s[1]-i[1])||1;T.wall(c,p,h+.08,g+.08,h-e-.6,g-e-.6,[-(s[1]-i[1])/_,(s[0]-i[0])/_],a,o)}let h=(e,t)=>{let n=e.indexOf(!1),r=[];for(let i=0;i<u;i++){let a=(Math.max(0,n)+i)%u;e[a]?(r.length||r.push(a),r.push((a+1)%u)):(r.length>=2&&t(r),r=[])}r.length>=2&&t(r)},g=t.quay?D:O;h(p,e=>g.add(e.map(e=>l[e]),r,.08,n));let _=(t,r)=>n(t,r)-e,v=(e,t)=>e.map(e=>[l[e][0]+d[e][0]*t,l[e][1]+d[e][1]*t]);t.quay&&h(f,e=>{E.add(v(e,m+.7),1.4,.04,_)})}}let A=new $o({vertexColors:!0,roughness:.9,metalness:0}),j=T.mesh(A);return j&&(j.renderOrder=-1,j.castShadow=!0,j.receiveShadow=!0,l.add(j)),l.add(E.mesh(`#4f87aa`,-1)),l.add(D.mesh(`#b4afa5`,0),O.mesh(`#8f8a69`,0)),l}var Dm=new X(`#d8d2c5`),Om=new X(`#a59d8e`),km=new X(`#6f695f`),Am=new X(`#8f887b`);function jm(e){return e.train?13:e.tram?6:e.kind===`path`?Math.max(e.w,2.4)+1.2:e.w+5}function Mm(e,t,n){let r=new bm;for(let i of e.lines){if(!i.bridge)continue;let e=um(i.pts,sm),a=e.length;if(a<2)continue;let o=Nm(e,n);if(!o.some(Boolean))continue;let s=jm(i)/2,c=ym(e,!1),l=i.train?.7:.95,u=i.kind===`path`?.3:.55;for(let n=0;n+1<a;n++){if(!o[n])continue;let i=e[n],d=e[n+1],f=t(i[0],i[1]),p=t(d[0],d[1]);for(let e of[1,-1]){let t=[c[n],c[n+1]].map(t=>[t[0]*e,t[1]*e]),a=[i[0]+t[0][0]*s,i[1]+t[0][1]*s],o=[d[0]+t[1][0]*s,d[1]+t[1][1]*s],m=[i[0]+t[0][0]*(s-u),i[1]+t[0][1]*(s-u)],h=[d[0]+t[1][0]*(s-u),d[1]+t[1][1]*(s-u)],g=Math.hypot(d[0]-i[0],d[1]-i[1])||1,_=[-(d[1]-i[1])/g*e,(d[0]-i[0])/g*e],v=[-_[0],-_[1]];r.wall(a,o,f+l,p+l,f-1.1,p-1.1,_,Om,km),r.wall(m,h,f+l,p+l,f+.05,p+.05,v,Om,Om),e===1?r.top(m,h,a,o,f+l,p+l,Dm):r.top(a,o,m,h,f+l,p+l,Dm)}for(let[e,f,p]of[[n,i,-1],[n+1,d,1]]){if(!(p<0?n===0||!o[n-1]:n+1===a-1||!o[n+1]))continue;let m=t(f[0],f[1]),h=Math.hypot(d[0]-i[0],d[1]-i[1])||1,g=[(d[0]-i[0])/h*p,(d[1]-i[1])/h*p];for(let t of[1,-1]){let n=[c[e][0]*t,c[e][1]*t],i=[f[0]+n[0]*s,f[1]+n[1]*s],a=[f[0]+n[0]*(s-u),f[1]+n[1]*(s-u)];r.wall(i,a,m+l,m+l,m+.05,m+.05,g,Om,Om)}}}let d=[],f=n=>{if(n.length<6)return;let o=n.length*sm,c=Math.max(1,Math.round(o/30)-1);for(let o=1;o<=c;o++){let l=n[Math.floor(o*n.length/(c+1))],u=e[l],d=e[Math.min(a-1,l+1)],f=Math.hypot(d[0]-u[0],d[1]-u[1])||1,p=[(d[0]-u[0])/f,(d[1]-u[1])/f],m=[-p[1],p[0]],h=t(u[0],u[1]),g=Math.max(1,s-1.2),_=i.kind===`path`?.4:.9,v=(e,t)=>[u[0]+m[0]*e+p[0]*t,u[1]+m[1]*e+p[1]*t],y=[v(g,-_),v(g,_),v(-g,_),v(-g,-_)];for(let e=0;e<4;e++){let t=y[e],n=y[(e+1)%4],i=(t[0]+n[0])/2-u[0],a=(t[1]+n[1])/2-u[1];r.wall(t,n,h-1,h-1,h-7,h-7,[i,a],Am,km)}}};for(let t=0;t+1<a;t++){let r=[(e[t][0]+e[t+1][0])/2,(e[t][1]+e[t+1][1])/2];n(r[0],r[1])?d.push(t):(f(d),d=[])}f(d)}let i=r.mesh(new $o({vertexColors:!0,roughness:.85,metalness:0}));return i?(i.castShadow=!0,i.receiveShadow=!0,i):null}function Nm(e,t){let n=e.length,r=[];for(let i=0;i+1<n;i++)r.push(t((e[i][0]+e[i+1][0])/2,(e[i][1]+e[i+1][1])/2));return r.map((e,t)=>e||!!r[t-1]||!!r[t+1])}function Pm(e,t){let n=um(e,sm),r=Nm(n,t),i=[],a=[];for(let e=0;e<r.length;e++)r[e]?(a.length||a.push(n[e]),a.push(n[e+1])):a.length&&(i.push(a),a=[]);return a.length&&i.push(a),i}function Fm(e){let t=e.lines.filter(e=>e.bridge),n=t.map(e=>{let t=jm(e)/2,[n,r,i,a]=zp(e.pts);return[n-t,r-t,i+t,a+t]});return(e,r)=>{for(let i=0;i<t.length;i++){let a=n[i];if(e<a[0]||e>a[2]||r<a[1]||r>a[3])continue;let o=t[i],s=jm(o)/2-.4;for(let t=0;t+1<o.pts.length;t++){let[n,i]=o.pts[t],[a,c]=o.pts[t+1],l=a-n,u=c-i,d=Math.max(0,Math.min(1,((e-n)*l+(r-i)*u)/(l*l+u*u||1)));if(Math.hypot(n+l*d-e,i+u*d-r)<=s)return!0}}return!1}}function Im(e,t,n,r,i){let a=r*t+n,o=0,s=0;for(let c=i;c>0&&(n>=c&&n+c<t&&(s++,e[a-c]&&e[a+c]&&o++),r>=c&&r+c<t&&(s++,e[a-c*t]&&e[a+c*t]&&o++),!(c<=3));c=Math.floor(c/2));return s?o/s:.5}var Lm=.82,Rm=class{net;any;portals=[];constructor(e){this.net=e,e.lines.forEach((t,n)=>{if(t.tunnel&&t.drive)for(let r of[0,1]){if(!t.portal[r])continue;let i=r?t.len-t.mouth[1]:t.mouth[0],[a,o]=e.point(n,i),[s,c]=e.heading({line:n,s:i,dir:r?-1:1});this.portals.push({x:a,y:o,hx:s,hy:c,half:zm(t.w),bore:t.bore})}}),this.any=this.portals.length>0}step(e){if(!this.any){e.under=!1;return}let t=-1;if(e.under){let n=this.net.nearest(e.x,e.y,25,`drive`,!1,!0);n&&(t=this.net.lines[n.line].bore)}let n=null,r=14;for(let i of this.portals){if(t>=0&&i.bore!==t)continue;let a=Math.abs(i.x-e.x)+Math.abs(i.y-e.y);a<r&&(r=a,n=i)}if(n){let t=(e.x-n.x)*n.hx+(e.y-n.y)*n.hy,r=(e.x-n.x)*n.hy-(e.y-n.y)*n.hx,i=Math.max(.6,n.half-e.r);if(!e.under){let a=Math.hypot(e.vx,e.vy);t>-4&&t<12&&Math.abs(r)<=i+.5&&a>.3&&e.vx*n.hx+e.vy*n.hy>Lm*a&&(e.under=!0);return}if(t<0){if(t<-5||Math.abs(r)>i+1){e.under=!1;return}Math.abs(r)>i&&Bm(e,Math.sign(r)*n.hy,-Math.sign(r)*n.hx,Math.abs(r)-i);return}}if(!e.under)return;let i=this.net.nearest(e.x,e.y,25,`drive`,!1,!0);if(!i){e.under=!1;return}let a=Math.max(.6,zm(this.net.lines[i.line].w)-e.r);i.d>a&&Bm(e,(e.x-i.x)/i.d,(e.y-i.y)/i.d,i.d-a)}};function zm(e){return Math.max(e/2,3)+.6}function Bm(e,t,n,r){e.x-=t*r,e.y-=n*r;let i=e.vx*t+e.vy*n;i>0&&(e.vx-=1.15*i*t,e.vy-=1.15*i*n,e.hit(i))}function Vm(e){let t=e.getAttribute(`normal`);if(!t)return;let n=t.array;for(let e=0;e<n.length;e+=3){let t=n[e]*pp,r=n[e+2]*pp,i=Math.hypot(t,n[e+1],r)||1;n[e]=t/i,n[e+1]/=i,n[e+2]=r/i}t.needsUpdate=!0}var Hm=5,Um=5;function Wm(e,t){let n=new Float32Array(e.length);for(let r=0;r<t.length;r+=3){let i=t[r]*3,a=t[r+1]*3,o=t[r+2]*3,s=e[a]-e[i],c=e[a+1]-e[i+1],l=e[a+2]-e[i+2],u=e[o]-e[i],d=e[o+1]-e[i+1],f=e[o+2]-e[i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;m<0&&(p=-p,m=-m,h=-h),n[i]+=p,n[i+1]+=m,n[i+2]+=h,n[a]+=p,n[a+1]+=m,n[a+2]+=h,n[o]+=p,n[o+1]+=m,n[o+2]+=h}for(let e=0;e<n.length;e+=3){let t=Math.hypot(n[e],n[e+1],n[e+2])||1;n[e]*=pp,n[e+2]*=pp,n[e+1]=Math.max(n[e+1],t*.05);let r=Math.hypot(n[e],n[e+1],n[e+2]);r>0?(n[e]/=r,n[e+1]/=r,n[e+2]/=r):n[e+1]=1}return n}function Gm(e,t=.3){e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${t.toFixed(2)}, 0.0));
gl_Position.z = nearer.z / nearer.w * gl_Position.w;`)},e.customProgramCacheKey=()=>`over-ground-${t}`}function Km(e){e.traverse(e=>{e.renderOrder=10})}var qm=class{paving;constructor(e=!1){e&&(this.paving=[])}pos=[];idx=[];add(e,t,n,r){let i=[e[0]];for(let t=1;t<e.length;t++){let n=e[t-1],r=e[t],a=Math.max(1,Math.ceil(Math.hypot(r[0]-n[0],r[1]-n[1])/Hm));for(let e=1;e<=a;e++)i.push([n[0]+(r[0]-n[0])*e/a,n[1]+(r[1]-n[1])*e/a])}let a=t/2,o=Math.max(1,Math.ceil(t/Um)),s=0,c=this.pos.length/3;for(let e=0;e<i.length;e++){let t=i[Math.max(0,e-1)],l=i[Math.min(i.length-1,e+1)],u=i[e],d=-(u[1]-t[1]),f=u[0]-t[0],p=-(l[1]-u[1]),m=l[0]-u[0],h=Math.hypot(d,f),g=Math.hypot(p,m);s+=h,h>1e-6&&(d/=h,f/=h),g>1e-6&&(p/=g,m/=g),h<=1e-6&&([d,f]=[p,m]),g<=1e-6&&([p,m]=[d,f]);let _=d+p,v=f+m,y=Math.hypot(_,v);y<1e-6?[_,v]=[d,f]:(_/=y,v/=y);let b=Math.min(1.8,1/Math.max(.2,_*d+v*f));for(let e=0;e<=o;e++){let t=1-2*e/o,i=u[0]+_*a*b*t,c=u[1]+v*a*b*t;this.pos.push(i,r(i,c)+n,-c),this.paving?.push(s,a*(1-t))}if(e>0){let t=o+1;for(let n=0;n<o;n++){let r=c+e*t+n;this.idx.push(r-t,r-t+1,r,r-t+1,r+1,r)}}}}disc(e,t,n,r,i){let a=this.pos.length/3;this.pos.push(e,i(e,t)+r,-t),this.paving?.push(e,t);for(let a=0;a<10;a++){let o=a/10*Math.PI*2,s=e+Math.cos(o)*n,c=t+Math.sin(o)*n;this.pos.push(s,i(s,c)+r,-c),this.paving?.push(s,c)}for(let e=0;e<10;e++)this.idx.push(a,a+1+e,a+1+(e+1)%10)}geometry(){let e=new qi;return e.setAttribute(`position`,new Z(Float32Array.from(this.pos),3)),e.setIndex(new Z(Uint32Array.from(this.idx),1)),e}mesh(e,t){let n=this.geometry();this.paving&&n.setAttribute(`uv`,new Z(Float32Array.from(this.paving),2)),n.setAttribute(`normal`,new Z(Wm(this.pos,this.idx),3));let r=new $o({color:e,roughness:.95,metalness:0,side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,depthWrite:!1});Gm(r);let i=new _a(n,r);return i.renderOrder=t,i.receiveShadow=!0,i}};function Jm(e,t){let n=0;for(;n<e.pts.length-2&&e.cum[n+1]<t;)n++;let r=(t-e.cum[n])/Math.max(1e-6,e.cum[n+1]-e.cum[n]);return[e.pts[n][0]+(e.pts[n+1][0]-e.pts[n][0])*r,e.pts[n][1]+(e.pts[n+1][1]-e.pts[n][1])*r]}function Ym(e,t){let n=0,r=0;for(let i=0;i+1<e.pts.length;i++)n++,t((e.pts[i][0]+e.pts[i+1][0])/2,(e.pts[i][1]+e.pts[i+1][1])/2)&&r++;return n>0&&r/n>.5}function Xm(e,t,n){let r=[],i=t=>{let n=0;for(;n<e.pts.length-2&&e.cum[n+1]<t;)n++;let r=(t-e.cum[n])/Math.max(1e-6,e.cum[n+1]-e.cum[n]);return[e.pts[n][0]+(e.pts[n+1][0]-e.pts[n][0])*r,e.pts[n][1]+(e.pts[n+1][1]-e.pts[n][1])*r]};for(let a=n/2;a+t<e.len;a+=t+n)r.push([i(a),i(a+t)]);return r}function Zm(e,t){return e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(e.length-1,r+1)],o=Math.hypot(a[0]-i[0],a[1]-i[1])||1;return[n[0]-(a[1]-i[1])/o*t,n[1]+(a[0]-i[0])/o*t]})}async function Qm(e,t,n,r=()=>!1,i=()=>!1,a=!1){let o=new qm(a),s=new qm,c=new qm,l=new qm,u=new qm,d=new qm,f=new qm,p=new qm,m=new qm,h=new qm,g=new qm,_=new qm,v=eh.map(()=>new qm),y=[],b=[],x=[],S=[],C=new qm,w=new qm,T=e.lines.reduce((e,t)=>e+(t.train?t.len:0),0)>2e4?1.9:.8;for(let n of e.lines)if(n.tunnel){if(!n.drive)continue;let e=Math.max(n.w/2,3)+.6,[r,i]=[n.portal[0]?n.mouth[0]:0,n.portal[1]?n.mouth[1]:0];for(let a of[0,1]){if(r>0||i>0){let e=[],[c,l]=a?[n.len-i,n.len]:[0,r];if(l-c>.5){for(let t=0;t<=4;t++)e.push(Jm(n,c+(l-c)*t/4));o.add(e,n.w+4,.07,t),s.add(e,n.w,.12,t)}}if(!n.portal[a])continue;let c=a?n.len-i:r,l=Math.min(9,n.len-r-i);if(l<1)continue;let u=Math.min($m,l*.6),d=e=>Jm(n,a?c-e:c+e),f=[];for(let e=0;e<=4;e++)f.push(d((u+.6)*e/4));s.add(f,n.w,.12,t);for(let e=0;e<eh.length;e++)v[e].add([d(u*e/eh.length),d(e===eh.length-1?u+.6:u*(e+1)/eh.length)],n.w+.4,.14+e*.005,t);let[p,m]=f[0],[h,g]=d(u),_=Math.hypot(h-p,g-m)||1,[y,b]=[(h-p)/_,(g-m)/_];S.push({x:h,y:g,hx:y,hy:b,half:e,wall:u})}}else{if(n.bridge&&!n.tram&&!n.train)for(let e of Pm(n.pts,i))m.add(e,jm(n),.03,t);if(n.tram||n.train){let e=n.train?.78:.72;if(n.bridge&&m.add(n.pts,n.train?13:6,.02,t),n.train){d.add(n.pts,3.6,.04,t);for(let e of Xm(n,.34,T))f.add(e,2.7,.06,t)}else p.add(n.pts,2,.14,t);u.add(Zm(n.pts,e),.22,.18,t),u.add(Zm(n.pts,-e),.22,.18,t)}else if(n.steps){h.add(n.pts,3,.05,t);for(let e of Xm(n,.3,.55))g.add(e,3,.07,t)}else if(n.kind===`path`&&!n.bridge&&Ym(n,r)){C.add(n.pts,2.4,.06,t);for(let e of Xm(n,.07,.9))w.add(e,2.4,.08,t)}else if(n.kind===`path`)c.add(n.pts,n.w,.05,t);else{o.add(n.pts,n.w+4,.07,t),s.add(n.pts,n.w,.12,t);for(let r of[0,1]){if(n.ends[r].some(t=>e.lines[t.line].drive))continue;let[i,a]=n.pts[r?n.pts.length-1:0];o.disc(i,a,n.w/2+2,.07,t),s.disc(i,a,n.w/2,.12,t)}if(n.traffic&&n.w>=7.5)for(let e of Xm(n,3,6))l.add(e,.28,.17,t);if(n.traffic)for(let e=11;e+6<n.len;e+=22){let r=Jm(n,e),i=Jm(n,e+6),a=t(i[0],i[1])-t(r[0],r[1]);if(Math.abs(a)<.6)continue;let[o,s]=a>0?[r,i]:[i,r],c=(s[0]-o[0])/6,l=(s[1]-o[1])/6,u=(r[0]+i[0])/2,d=(r[1]+i[1])/2,f=Math.min(1.5,n.w/2-.7),p=[u+c*.9,d+l*.9];for(let e of[-1,1])_.add([[u-c*.9-l*f*e,d-l*.9+c*f*e],p],.34,.17,t)}}}for(let e of th(S)){let n=nh(e,t);y.push(...n.concrete),b.push(...n.earth),x.push(...n.dark)}await n();let E=new Kr,D=o.mesh(xp.roadCasing,4),O=s.mesh(xp.roadFill,5);a&&(bp(D.material,`paving`),bp(O.material,`asphalt`)),E.add(m.mesh(`#9a958b`,1),h.mesh(`#d8d0c0`,1),g.mesh(`#8f8676`,2),_.mesh(`#c9c3b4`,6),d.mesh(`#a39a8b`,1),f.mesh(`#6f6355`,2),c.mesh(xp.path,3),C.mesh(`#b08a5e`,3),w.mesh(`#7d5f3e`,4),D,O,l.mesh(`#e9e6dc`,6),p.mesh(`#3a3e45`,7),u.mesh(`#c3c8d0`,8),...v.map((e,t)=>e.mesh(eh[t],6)));for(let[e,t]of[[y,`#d9d3c7`],[b,xp.forest],[x,`#121417`]]){if(!e.length)continue;let n=new _a(dp(e),new $o({color:t,roughness:.9,metalness:0}));for(let t of e)t.dispose();n.castShadow=t!==`#121417`,n.receiveShadow=!0,E.add(n)}return E}var $m=4.5,eh=[`#5a5f66`,`#3c4047`,`#25282d`,`#141619`];function th(e){let t=e.map((e,t)=>t),n=e=>t[e]===e?e:t[e]=n(t[e]);for(let r=0;r<e.length;r++)for(let i=r+1;i<e.length;i++){let[a,o]=[e[r],e[i]];if(a.hx*o.hx+a.hy*o.hy<.6)continue;let[s,c]=[o.x-a.x,o.y-a.y];Math.abs(s*a.hx+c*a.hy)>12||Math.abs(s*-a.hy+c*a.hx)>a.half+o.half+3||(t[n(r)]=n(i))}let r=new Map;e.forEach((e,t)=>r.set(n(t),[...r.get(n(t))??[],e]));let i=[];for(let e of r.values()){if(e.length===1){i.push(e[0]);continue}let[t,n]=e.reduce(([e,t],n)=>[e+n.hx,t+n.hy],[0,0]),r=Math.hypot(t,n)||1;[t,n]=[t/r,n/r];let[a,o]=[-n,t],[s,c]=[e[0].x,e[0].y],l=e.map(e=>(e.x-s)*t+(e.y-c)*n),u=e.map(e=>(e.x-s)*a+(e.y-c)*o),d=Math.min(...l),f=Math.min(...e.map((e,t)=>u[t]-e.half)),p=Math.max(...e.map((e,t)=>u[t]+e.half)),m=(f+p)/2;i.push({x:s+t*d+a*m,y:c+n*d+o*m,hx:t,hy:n,half:(p-f)/2,wall:Math.min(...e.map(e=>e.wall))})}let a=(e,t)=>{let[n,r]=[t.x-e.x,t.y-e.y],i=n*e.hx+r*e.hy;return i>-1&&i<13&&Math.abs(n*-e.hy+r*e.hx)<e.half+2};return i.sort((e,t)=>t.half-e.half),i.filter((e,t)=>!i.slice(0,t).some(t=>a(t,e)))}function nh({x:e,y:t,hx:n,hy:r,half:i,wall:a},o){let s=-r,c=n,l=o(e,t),u=l;for(let a of[-1,0,1])for(let l of[-8,-4,0,4,10])u=Math.min(u,o(e+s*(i+2)*a+n*l,t+c*(i+2)*a+r*l));u-=2;let d=Math.atan2(r,n),f=(i,a,o,l,f,p,m=u)=>{let h=new Ja(o,f-m,l);if(p){let e=h.attributes.position,t=(f+m)/2;for(let n=0;n<e.count;n++)Math.sign(e.getX(n))===p.end&&e.getY(n)>0&&e.setY(n,p.top-t);h.computeVertexNormals()}return h.rotateY(d),h.translate(e+n*i+s*a,(f+m)/2,-(t+r*i+c*a)),h},p=l+5,m=l+3.6,h=.9,g=1.4,_=i*2,v=[f(h/2,0,h,_,p,void 0,m),...[-1,1].map(e=>f(h/2,e*(i+g/2),h,g,p)),...a>1?[-1,1].map(e=>f(-a/2,e*(i+.35),a,.7,p-.4,{end:-1,top:l+.6})):[]],y=[f(1.5,0,1.2,_,m,void 0,l+.05)];return{concrete:v,earth:[f(6.9,0,12,_+g*2+1,p-.2,{end:1,top:l-.3})],dark:y}}function rh(e,t,n){let r=new qm;for(let i of t){let t=e.lines[i],a=Math.max(t.w/2,3)+.6,[o,s]=[t.portal[0]?t.mouth[0]:0,t.portal[1]?t.mouth[1]:0];for(let e=o+1.25;e+3<t.len-s;e+=5.5)for(let i of[-1,1])r.add(Zm([Jm(t,e),Jm(t,e+3)],a*i),.5,.1,n)}return r.mesh(`#3b4048`,9)}function ih(e){for(let t of e.children)t.geometry.dispose(),t.material.dispose()}var ah=Math.PI/180;function oh(e){let t=e.lat*ah,n=111132.92-559.82*Math.cos(2*t)+1.175*Math.cos(4*t),r=111412.84*Math.cos(t)-93.5*Math.cos(3*t);return{center:e,mPerDegLat:n,mPerDegLon:r,toLocal(t,i){return[(t-e.lon)*r,(i-e.lat)*n]},toLngLat(t,i){return{lon:e.lon+t/r,lat:e.lat+i/n}}}}function sh(e,t,n){let r=2**n,i=(e+180)/360*r,a=t*ah;return[i,(1-Math.log(Math.tan(a)+1/Math.cos(a))/Math.PI)/2*r]}function ch(e,t){return 156543.03392*Math.cos(e*ah)/2**t}var lh=[137,80,78,71,13,10,26,10];async function uh(e){if(e.length<33||lh.some((t,n)=>e[n]!==t))throw Error(`not a PNG`);let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=0,r=0,i=0,a=[],o=0;for(let s=8;s+8<=e.length;){let c=t.getUint32(s),l=String.fromCharCode(e[s+4],e[s+5],e[s+6],e[s+7]),u=e.subarray(s+8,s+8+c);if(l===`IHDR`){n=t.getUint32(s+8),r=t.getUint32(s+12);let[e,a,,,o]=u.subarray(8,13);if(e!==8||o!==0||a!==0&&a!==2&&a!==6)throw Error(`unsupported PNG (depth ${e}, colour type ${a}, interlace ${o})`);i=a===0?1:a===2?3:4}else if(l===`IDAT`)a.push(u),o+=u.length;else if(l===`IEND`)break;s+=12+c}if(!n||!r||!i||!o)throw Error(`incomplete PNG`);let s=new Uint8Array(o),c=0;for(let e of a)s.set(e,c),c+=e.length;let l=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream(`deflate`))).arrayBuffer()),u=n*i;if(l.length<r*(u+1))throw Error(`truncated PNG data`);let d=new Uint8Array(r*u);for(let e=0;e<r;e++){let t=l[e*(u+1)],n=e*(u+1)+1,r=e*u,a=r-u;for(let o=0;o<u;o++){let s=l[n+o],c=o>=i?d[r+o-i]:0,u=e>0?d[a+o]:0,f=e>0&&o>=i?d[a+o-i]:0,p;switch(t){case 0:p=s;break;case 1:p=s+c;break;case 2:p=s+u;break;case 3:p=s+(c+u>>1);break;case 4:{let e=Math.abs(u-f),t=Math.abs(c-f),n=Math.abs(c+u-2*f);p=s+(e<=t&&e<=n?c:t<=n?u:f);break}default:throw Error(`bad PNG filter ${t}`)}d[r+o]=p&255}}return{width:n,height:r,channels:i,data:d}}var dh=`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`,fh=256,ph=14,mh=9;function hh(e,t,n){return e*256+t+n/256-32768}function gh(e,t,n){let r=t/(n-1),i=Math.ceil(Math.log2(156543.03392*Math.cos(e*Math.PI/180)/r));return Math.max(mh,Math.min(ph,i))}function _h(e,t,n){let r=e.sizeM/2,i=e.sizeM/(e.n-1),a=(t+r)/i,o=(n+r)/i;a=Math.max(0,Math.min(e.n-1.000001,a)),o=Math.max(0,Math.min(e.n-1.000001,o));let s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=e.n,f=e.elev[c*d+s],p=e.elev[c*d+s+1],m=e.elev[(c+1)*d+s],h=e.elev[(c+1)*d+s+1];return(f*(1-l)+p*l)*(1-u)+(m*(1-l)+h*l)*u}function vh(e,t,n){let r=new Uint8Array(e.length),i=[],a=[],o=[],s=0;for(let c=0;c<e.length;c++){if(r[c]||!(e[c]<-40))continue;a.length=0,o.length=0;let l=!1;for(i.push(c),r[c]=1;i.length;){let s=i.pop();a.push(s);let c=s%t,u=(s-c)/t;(c===0||u===0||c===t-1||u===n-1)&&(l=!0);for(let a=-1;a<=1;a++)for(let s=-1;s<=1;s++){let l=c+s,d=u+a;if(!s&&!a||l<0||d<0||l>=t||d>=n)continue;let f=d*t+l;e[f]<-40?r[f]||(r[f]=1,i.push(f)):o.push(e[f])}}if(l||a.length>4096||!o.length)continue;o.sort((e,t)=>e-t);let u=o[o.length>>1];if(!(u<-20)){for(let t of a)e[t]=u;s+=a.length}}return s}function yh(e,t,n,r){let i=oh(t),a=e.cols*fh,o=e.rows*fh,s=new Float32Array(r*r),c=n/2,l=n/(r-1),u=1/0,d=-1/0;for(let t=0;t<r;t++){let n=-c+t*l;for(let f=0;f<r;f++){let p=-c+f*l,m=i.toLngLat(p,n),[h,g]=sh(m.lon,m.lat,e.z),_=(h-e.tx0)*fh-.5,v=(g-e.ty0)*fh-.5;_=Math.max(0,Math.min(a-1.000001,_)),v=Math.max(0,Math.min(o-1.000001,v));let y=Math.floor(_),b=Math.floor(v),x=_-y,S=v-b,C=e.data,w=C[b*a+y],T=C[b*a+y+1],E=C[(b+1)*a+y],D=C[(b+1)*a+y+1],O=(w*(1-x)+T*x)*(1-S)+(E*(1-x)+D*x)*S;O<-30&&(O=-30),s[t*r+f]=O,O<u&&(u=O),O>d&&(d=O)}}return{n:r,sizeM:n,elev:s,min:u,max:d,zoom:e.z}}async function bh(e){if(typeof DecompressionStream<`u`)try{let t=await uh(new Uint8Array(await e.arrayBuffer()));if(t.width===fh&&t.height===fh)return xh(t.data,t.channels)}catch(e){console.warn(`terrain tile: falling back to canvas decoding`,e)}let t=await createImageBitmap(e,{premultiplyAlpha:`none`,colorSpaceConversion:`none`}),n=(typeof OffscreenCanvas<`u`?new OffscreenCanvas(fh,fh):Object.assign(document.createElement(`canvas`),{width:fh,height:fh})).getContext(`2d`,{willReadFrequently:!0});if(!n)throw Error(`2D canvas unavailable`);return n.drawImage(t,0,0),t.close?.(),xh(n.getImageData(0,0,fh,fh).data,4)}function xh(e,t){let n=new Float32Array(fh*fh);for(let r=0,i=0;r<n.length;r++,i+=t)n[r]=hh(e[i],e[i+1],e[i+2]);return n}async function Sh(e,t,n,r){let i=2**e,a=(t%i+i)%i,o=dh.replace(`{z}`,String(e)).replace(`{x}`,String(a)).replace(`{y}`,String(n)),s;for(let t=0;t<2;t++)try{let t=await g(o,{signal:r,mode:`cors`});if(!t.ok)throw Error(`terrain tile ${e}/${a}/${n}: HTTP ${t.status}`);return await bh(await t.blob())}catch(e){if(r?.aborted)throw e;s=e}throw s}async function Ch(e,t,n,r){let i=gh(e.lat,t,n),a=oh(e),o=ch(e.lat,i)*2,s=t/2+o,c=a.toLngLat(-s,s),l=a.toLngLat(s,-s),[u,d]=sh(c.lon,c.lat,i),[f,p]=sh(l.lon,l.lat,i),m=Math.floor(u),h=Math.floor(d),g=Math.floor(f)-m+1,_=Math.floor(p)-h+1,v=g*fh,y=new Float32Array(v*_*fh),b=[];for(let e=0;e<_;e++)for(let t=0;t<g;t++)b.push(Sh(i,m+t,h+e,r).then(n=>{for(let r=0;r<fh;r++)y.set(n.subarray(r*fh,(r+1)*fh),(e*fh+r)*v+t*fh)}));return await Promise.all(b),vh(y,v,_*fh),yh({z:i,tx0:m,ty0:h,cols:g,rows:_,data:y},e,t,n)}function wh(e){return e<=60?5:e<=250?10:20}function Th(e,t){this.x=e,this.y=t}Th.prototype={clone(){return new Th(this.x,this.y)},add(e){return this.clone()._add(e)},sub(e){return this.clone()._sub(e)},multByPoint(e){return this.clone()._multByPoint(e)},divByPoint(e){return this.clone()._divByPoint(e)},mult(e){return this.clone()._mult(e)},div(e){return this.clone()._div(e)},rotate(e){return this.clone()._rotate(e)},rotateAround(e,t){return this.clone()._rotateAround(e,t)},matMult(e){return this.clone()._matMult(e)},unit(){return this.clone()._unit()},perp(){return this.clone()._perp()},round(){return this.clone()._round()},mag(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals(e){return this.x===e.x&&this.y===e.y},dist(e){return Math.sqrt(this.distSqr(e))},distSqr(e){let t=e.x-this.x,n=e.y-this.y;return t*t+n*n},angle(){return Math.atan2(this.y,this.x)},angleTo(e){return Math.atan2(this.y-e.y,this.x-e.x)},angleWith(e){return this.angleWithSep(e.x,e.y)},angleWithSep(e,t){return Math.atan2(this.x*t-this.y*e,this.x*e+this.y*t)},_matMult(e){let t=e[0]*this.x+e[1]*this.y,n=e[2]*this.x+e[3]*this.y;return this.x=t,this.y=n,this},_add(e){return this.x+=e.x,this.y+=e.y,this},_sub(e){return this.x-=e.x,this.y-=e.y,this},_mult(e){return this.x*=e,this.y*=e,this},_div(e){return this.x/=e,this.y/=e,this},_multByPoint(e){return this.x*=e.x,this.y*=e.y,this},_divByPoint(e){return this.x/=e.x,this.y/=e.y,this},_unit(){return this._div(this.mag()),this},_perp(){let e=this.y;return this.y=this.x,this.x=-e,this},_rotate(e){let t=Math.cos(e),n=Math.sin(e),r=t*this.x-n*this.y,i=n*this.x+t*this.y;return this.x=r,this.y=i,this},_rotateAround(e,t){let n=Math.cos(e),r=Math.sin(e),i=t.x+n*(this.x-t.x)-r*(this.y-t.y),a=t.y+r*(this.x-t.x)+n*(this.y-t.y);return this.x=i,this.y=a,this},_round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},constructor:Th},Th.convert=function(e){if(e instanceof Th)return e;if(Array.isArray(e))return new Th(+e[0],+e[1]);if(e.x!==void 0&&e.y!==void 0)return new Th(+e.x,+e.y);throw Error(`Expected [x, y] or {x, y} point format`)};var Eh=class{constructor(e,t,n,r,i){this.properties={},this.extent=n,this.type=0,this.id=void 0,this._pbf=e,this._geometry=-1,this._keys=r,this._values=i,e.readFields(Dh,this,t)}loadGeometry(){let e=this._pbf;e.pos=this._geometry;let t=e.readVarint()+e.pos,n=[],r,i=1,a=0,o=0,s=0;for(;e.pos<t;){if(a<=0){let t=e.readVarint();i=t&7,a=t>>3}if(a--,i===1||i===2)o+=e.readSVarint(),s+=e.readSVarint(),i===1&&(r&&n.push(r),r=[]),r&&r.push(new Th(o,s));else if(i===7)r&&r.push(r[0].clone());else throw Error(`unknown command ${i}`)}return r&&n.push(r),n}bbox(){let e=this._pbf;e.pos=this._geometry;let t=e.readVarint()+e.pos,n=1,r=0,i=0,a=0,o=1/0,s=-1/0,c=1/0,l=-1/0;for(;e.pos<t;){if(r<=0){let t=e.readVarint();n=t&7,r=t>>3}if(r--,n===1||n===2)i+=e.readSVarint(),a+=e.readSVarint(),i<o&&(o=i),i>s&&(s=i),a<c&&(c=a),a>l&&(l=a);else if(n!==7)throw Error(`unknown command ${n}`)}return[o,c,s,l]}toGeoJSON(e,t,n){let r=this.extent*2**n,i=this.extent*e,a=this.extent*t,o=this.loadGeometry();function s(e){return[(e.x+i)*360/r-180,360/Math.PI*Math.atan(Math.exp((1-(e.y+a)*2/r)*Math.PI))-90]}function c(e){return e.map(s)}let l;if(this.type===1){let e=[];for(let t of o)e.push(t[0]);let t=c(e);l=e.length===1?{type:`Point`,coordinates:t[0]}:{type:`MultiPoint`,coordinates:t}}else if(this.type===2){let e=o.map(c);l=e.length===1?{type:`LineString`,coordinates:e[0]}:{type:`MultiLineString`,coordinates:e}}else if(this.type===3){let e=kh(o),t=[];for(let n of e)t.push(n.map(c));l=t.length===1?{type:`Polygon`,coordinates:t[0]}:{type:`MultiPolygon`,coordinates:t}}else throw Error(`unknown feature type`);let u={type:`Feature`,geometry:l,properties:this.properties};return this.id!=null&&(u.id=this.id),u}};Eh.types=[`Unknown`,`Point`,`LineString`,`Polygon`];function Dh(e,t,n){e===1?t.id=n.readVarint():e===2?Oh(n,t):e===3?t.type=n.readVarint():e===4&&(t._geometry=n.pos)}function Oh(e,t){let n=e.readVarint()+e.pos;for(;e.pos<n;){let n=t._keys[e.readVarint()],r=t._values[e.readVarint()];t.properties[n]=r}}function kh(e){let t=e.length;if(t<=1)return[e];let n=[],r,i;for(let a=0;a<t;a++){let t=Ah(e[a]);t!==0&&(i===void 0&&(i=t<0),i===t<0?(r&&n.push(r),r=[e[a]]):r&&r.push(e[a]))}return r&&n.push(r),n}function Ah(e){let t=0;for(let n=0,r=e.length,i=r-1,a,o;n<r;i=n++)a=e[n],o=e[i],t+=(o.x-a.x)*(a.y+o.y);return t}var jh=class{constructor(e,t){this.version=1,this.name=``,this.extent=4096,this.length=0,this._pbf=e,this._keys=[],this._values=[],this._features=[],e.readFields(Mh,this,t),this.length=this._features.length}feature(e){if(e<0||e>=this._features.length)throw Error(`feature index out of bounds`);this._pbf.pos=this._features[e];let t=this._pbf.readVarint()+this._pbf.pos;return new Eh(this._pbf,t,this.extent,this._keys,this._values)}};function Mh(e,t,n){e===15?t.version=n.readVarint():e===1?t.name=n.readString():e===5?t.extent=n.readVarint():e===2?t._features.push(n.pos):e===3?t._keys.push(n.readString()):e===4&&t._values.push(Nh(n))}function Nh(e){let t=null,n=e.readVarint()+e.pos;for(;e.pos<n;){let n=e.readVarint()>>3;t=n===1?e.readString():n===2?e.readFloat():n===3?e.readDouble():n===4?e.readVarint64():n===5?e.readVarint():n===6?e.readSVarint():n===7?e.readBoolean():null}return t}var Ph=class{constructor(e,t){this.layers=e.readFields(Fh,{},t)}};function Fh(e,t,n){if(e===3){let e=new jh(n,n.readVarint()+n.pos);e.length&&(t[e.name]=e)}}var Ih=4294967296,Lh=1/Ih,Rh=12,zh=typeof TextDecoder>`u`?null:new TextDecoder(`utf-8`),Bh=0,Vh=1,Hh=2,Uh=5,Wh=class{constructor(e=new Uint8Array(16)){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer),this.pos=0,this.type=0,this.length=this.buf.length}readFields(e,t,n=this.length){for(;this.pos<n;){let n=this.readVarint(),r=n>>3,i=this.pos;this.type=n&7,e(r,t,this),this.pos===i&&this.skip(n)}return t}readMessage(e,t){return this.readFields(e,t,this.readVarint()+this.pos)}readFixed32(){let e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){let e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*Ih;return this.pos+=8,e}readSFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*Ih;return this.pos+=8,e}readFloat(){let e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){let e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){let t=this.buf,n,r;return r=t[this.pos++],n=r&127,r<128||(r=t[this.pos++],n|=(r&127)<<7,r<128)||(r=t[this.pos++],n|=(r&127)<<14,r<128)||(r=t[this.pos++],n|=(r&127)<<21,r<128)?n:(r=t[this.pos],n|=(r&15)<<28,Gh(n,e,this))}readVarint64(){return this.readVarint(!0)}readSVarint(){let e=this.readVarint();return e%2==1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){let e=this.readVarint()+this.pos,t=this.pos;return this.pos=e,e-t>=Rh&&zh?zh.decode(this.buf.subarray(t,e)):og(this.buf,t,e)}readBytes(){let e=this.readVarint()+this.pos,t=this.buf.subarray(this.pos,e);return this.pos=e,t}readPackedVarint(e=[],t){let n=this.readPackedEnd();for(;this.pos<n;)e.push(this.readVarint(t));return e}readPackedSVarint(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFloat());return e}readPackedDouble(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===Hh?this.readVarint()+this.pos:this.pos+1}skip(e){let t=e&7;if(t===Bh)for(;this.buf[this.pos++]>127;);else if(t===Hh)this.pos=this.readVarint()+this.pos;else if(t===Uh)this.pos+=4;else if(t===Vh)this.pos+=8;else throw Error(`Unimplemented type: ${t}`)}writeTag(e,t){this.writeVarint(e<<3|t)}realloc(e){let t=this.length||16;for(;t<this.pos+e;)t*=2;if(t!==this.length){let e=new Uint8Array(t);e.set(this.buf),this.buf=e,this.dataView=new DataView(e.buffer),this.length=t}}finish(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)}writeFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeSFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*Lh),!0),this.pos+=8}writeSFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*Lh),!0),this.pos+=8}writeVarint(e){e=+e||0,e>268435455||e<0?qh(e,this):(this.realloc(4),this.buf[this.pos++]=e&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=e>>>7&127))))}writeSVarint(e){this.writeVarint(e<0?-e*2-1:e*2)}writeBoolean(e){this.writeVarint(+e)}writeString(e){e=String(e),this.realloc(e.length*4),this.pos++;let t=this.pos;this.pos=sg(this.buf,e,this.pos);let n=this.pos-t;n>=128&&Xh(t,n,this),this.pos=t-1,this.writeVarint(n),this.pos+=n}writeFloat(e){this.realloc(4),this.dataView.setFloat32(this.pos,e,!0),this.pos+=4}writeDouble(e){this.realloc(8),this.dataView.setFloat64(this.pos,e,!0),this.pos+=8}writeBytes(e){let t=e.length;this.writeVarint(t),this.realloc(t);for(let n=0;n<t;n++)this.buf[this.pos++]=e[n]}writeRawMessage(e,t){this.pos++;let n=this.pos;e(t,this);let r=this.pos-n;r>=128&&Xh(n,r,this),this.pos=n-1,this.writeVarint(r),this.pos+=r}writeMessage(e,t,n){this.writeTag(e,Hh),this.writeRawMessage(t,n)}writePackedVarint(e,t){t.length&&this.writeMessage(e,Zh,t)}writePackedSVarint(e,t){t.length&&this.writeMessage(e,Qh,t)}writePackedBoolean(e,t){t.length&&this.writeMessage(e,tg,t)}writePackedFloat(e,t){t.length&&this.writeMessage(e,$h,t)}writePackedDouble(e,t){t.length&&this.writeMessage(e,eg,t)}writePackedFixed32(e,t){t.length&&this.writeMessage(e,ng,t)}writePackedSFixed32(e,t){t.length&&this.writeMessage(e,rg,t)}writePackedFixed64(e,t){t.length&&this.writeMessage(e,ig,t)}writePackedSFixed64(e,t){t.length&&this.writeMessage(e,ag,t)}writeBytesField(e,t){this.writeTag(e,Hh),this.writeBytes(t)}writeFixed32Field(e,t){this.writeTag(e,Uh),this.writeFixed32(t)}writeSFixed32Field(e,t){this.writeTag(e,Uh),this.writeSFixed32(t)}writeFixed64Field(e,t){this.writeTag(e,Vh),this.writeFixed64(t)}writeSFixed64Field(e,t){this.writeTag(e,Vh),this.writeSFixed64(t)}writeVarintField(e,t){this.writeTag(e,Bh),this.writeVarint(t)}writeSVarintField(e,t){this.writeTag(e,Bh),this.writeSVarint(t)}writeStringField(e,t){this.writeTag(e,Hh),this.writeString(t)}writeFloatField(e,t){this.writeTag(e,Uh),this.writeFloat(t)}writeDoubleField(e,t){this.writeTag(e,Vh),this.writeDouble(t)}writeBooleanField(e,t){this.writeVarintField(e,+t)}};function Gh(e,t,n){let r=n.buf,i,a;if(a=r[n.pos++],i=(a&112)>>4,a<128||(a=r[n.pos++],i|=(a&127)<<3,a<128)||(a=r[n.pos++],i|=(a&127)<<10,a<128)||(a=r[n.pos++],i|=(a&127)<<17,a<128)||(a=r[n.pos++],i|=(a&127)<<24,a<128)||(a=r[n.pos++],i|=(a&1)<<31,a<128))return Kh(e,i,t);throw Error(`Expected varint not more than 10 bytes`)}function Kh(e,t,n){return n?t*4294967296+(e>>>0):(t>>>0)*4294967296+(e>>>0)}function qh(e,t){let n,r;if(e>=0?(n=e%4294967296|0,r=e/4294967296|0):(n=~(-e%4294967296),r=~(-e/4294967296),n^4294967295?n=n+1|0:(n=0,r=r+1|0)),e>=0x10000000000000000||e<-0x10000000000000000)throw Error(`Given varint doesn't fit into 10 bytes`);t.realloc(10),Jh(n,r,t),Yh(r,t)}function Jh(e,t,n){n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos]=e&127}function Yh(e,t){let n=(e&7)<<4;t.buf[t.pos++]|=n|((e>>>=3)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127)))))}function Xh(e,t,n){let r=t<=16383?1:t<=2097151?2:t<=268435455?3:Math.floor(Math.log(t)/(Math.LN2*7));n.realloc(r);for(let t=n.pos-1;t>=e;t--)n.buf[t+r]=n.buf[t]}function Zh(e,t){for(let n=0;n<e.length;n++)t.writeVarint(e[n])}function Qh(e,t){for(let n=0;n<e.length;n++)t.writeSVarint(e[n])}function $h(e,t){for(let n=0;n<e.length;n++)t.writeFloat(e[n])}function eg(e,t){for(let n=0;n<e.length;n++)t.writeDouble(e[n])}function tg(e,t){for(let n=0;n<e.length;n++)t.writeBoolean(e[n])}function ng(e,t){for(let n=0;n<e.length;n++)t.writeFixed32(e[n])}function rg(e,t){for(let n=0;n<e.length;n++)t.writeSFixed32(e[n])}function ig(e,t){for(let n=0;n<e.length;n++)t.writeFixed64(e[n])}function ag(e,t){for(let n=0;n<e.length;n++)t.writeSFixed64(e[n])}function og(e,t,n){let r=``,i=t;for(;i<n;){let t=e[i],a=null,o=t>239?4:t>223?3:t>191?2:1;if(i+o>n)break;let s,c,l;o===1?t<128&&(a=t):o===2?(s=e[i+1],(s&192)==128&&(a=(t&31)<<6|s&63,a<=127&&(a=null))):o===3?(s=e[i+1],c=e[i+2],(s&192)==128&&(c&192)==128&&(a=(t&15)<<12|(s&63)<<6|c&63,(a<=2047||a>=55296&&a<=57343)&&(a=null))):o===4&&(s=e[i+1],c=e[i+2],l=e[i+3],(s&192)==128&&(c&192)==128&&(l&192)==128&&(a=(t&15)<<18|(s&63)<<12|(c&63)<<6|l&63,(a<=65535||a>=1114112)&&(a=null))),a===null?(a=65533,o=1):a>65535&&(a-=65536,r+=String.fromCharCode(a>>>10&1023|55296),a=56320|a&1023),r+=String.fromCharCode(a),i+=o}return r}function sg(e,t,n){for(let r=0,i,a;r<t.length;r++){if(i=t.charCodeAt(r),i>55295&&i<57344){if(a){if(i<56320){e[n++]=239,e[n++]=191,e[n++]=189,a=i;continue}i=a-55296<<10|i-56320|65536,a=null}else{i>56319||r+1===t.length?(e[n++]=239,e[n++]=191,e[n++]=189):a=i;continue}}else a&&=(e[n++]=239,e[n++]=191,e[n++]=189,null);i<128?e[n++]=i:(i<2048?e[n++]=i>>6|192:(i<65536?e[n++]=i>>12|224:(e[n++]=i>>18|240,e[n++]=i>>12&63|128),e[n++]=i>>6&63|128),e[n++]=i&63|128)}return n}function cg(e,t){if(!t)return{at:(e,t)=>[e,t],area:1};let[n,r,i]=t.split(`/`).map(Number),a=2**n,o=(r+.5)/a*360-180,s=Math.atan(Math.sinh(Math.PI*(1-2*(i+.5)/a)))*180/Math.PI,c=oh({lat:s,lon:o}),l=c.mPerDegLon/e.mPerDegLon,u=c.mPerDegLat/e.mPerDegLat,d=(e.center.lon-o)*c.mPerDegLon,f=(e.center.lat-s)*c.mPerDegLat;return{at:(e,t)=>[d+e*l,f+t*u],area:l*u}}var lg=`your-place`,ug=`kv`,dg=6048e5,fg=null;function pg(){return fg||(fg=new Promise(e=>{try{if(typeof indexedDB>`u`)return e(null);let t=indexedDB.open(lg,1);t.onupgradeneeded=()=>t.result.createObjectStore(ug),t.onsuccess=()=>e(t.result),t.onerror=()=>e(null),t.onblocked=()=>e(null)}catch{e(null)}}),fg)}async function mg(e,t=dg){let n=await pg();return n?new Promise(r=>{try{let i=n.transaction(ug,`readonly`).objectStore(ug).get(e);i.onsuccess=()=>{let e=i.result;r(e&&Date.now()-e.t<t?e.v:null)},i.onerror=()=>r(null)}catch{r(null)}}):null}async function hg(e,t){let n=await pg();n&&await new Promise(r=>{try{let i=n.transaction(ug,`readwrite`);i.objectStore(ug).put({t:Date.now(),v:t},e),i.oncomplete=()=>r(),i.onerror=()=>r(),i.onabort=()=>r()}catch{r()}})}var gg=`https://tiles.openfreemap.org/planet`,_g=null;function vg(e){return _g??=(async()=>{let t=await mg(`ofm:template`,432e5);if(t)return t;let n;try{if(n=await fetch(gg,{signal:e}),!n.ok)throw Error(`Map tiles: HTTP ${n.status}`)}catch(t){let n=await mg(`ofm:template`,1/0);if(n&&!e?.aborted)return n;throw t}let r=(await n.json()).tiles?.[0];if(!r)throw Error(`Map tiles: no tile URL`);return hg(`ofm:template`,r),r})().catch(e=>{throw _g=null,e}),_g}function yg(e,t,n,r=0){let i=oh(e),a=t/2+r,o=i.toLngLat(-a,a),s=i.toLngLat(a,-a),[c,l]=sh(o.lon,o.lat,n),[u,d]=sh(s.lon,s.lat,n),f=[];for(let e=Math.floor(l);e<=Math.floor(d);e++)for(let t=Math.floor(c);t<=Math.floor(u);t++)f.push({z:n,x:t,y:e});return f}function bg(e){return new Ph(new Wh(e instanceof Uint8Array?e:new Uint8Array(e)))}async function xg(e,t){let n=await vg(t);return Promise.all(e.map(async e=>{let r=2**e.z,i=(e.x%r+r)%r,a=n.replace(`{z}`,String(e.z)).replace(`{x}`,String(i)).replace(`{y}`,String(e.y)),o;for(let n=0;n<2;n++)try{let n=await g(a,{signal:t});if(n.status===204||n.status===404)return{...e,tile:bg(new Uint8Array)};if(!n.ok)throw Error(`Map tile ${e.z}/${e.x}/${e.y}: HTTP ${n.status}`);return{...e,tile:bg(await n.arrayBuffer())}}catch(e){if(t?.aborted)throw e;o=e}throw o}))}async function Sg(e,t,n){let r=await xg(yg(e,t,13),n),i=oh(e),a=[];for(let e of r){let t=e.tile.layers.transportation,n=Cg(e,t?.extent??4096,i);Og(t,e=>{if(e.type!==2||Ag(e.properties.brunnel)===`tunnel`)return;let t=Ng[Ag(e.properties.class)];if(t&&t[0]!==`path`&&t[0]!==`service`)for(let r of Dg(e,n))r.length>=2&&a.push({kind:t[0],pts:r})})}return a}function Cg(e,t,n){let r=2**e.z;return(i,a)=>{let o=(e.x+i/t)/r,s=(e.y+a/t)/r,c=o*360-180,l=Math.atan(Math.sinh(Math.PI*(1-2*s)))*180/Math.PI;return n.toLocal(c,l)}}function wg(e){let t=2**e.z;return`${e.z}/${(e.x%t+t)%t}/${e.y}`}function Tg(e,t){let n=Cg(e,1,t),[r,i]=n(0,0),[a,o]=n(1,1);return[r,o,a,i]}function Eg(e,t){let n=[];for(let r of kh(e.loadGeometry())){let e=r.map(e=>e.map(e=>t(e.x,e.y)));for(let t of e){let e=t[0],n=t[t.length-1];t.length>1&&e[0]===n[0]&&e[1]===n[1]&&t.pop()}let[i,...a]=e;!i||i.length<3||n.push({outer:Pp(i,!0),holes:a.filter(e=>e.length>=3).map(e=>Pp(e,!1))})}return n}function Dg(e,t){return e.loadGeometry().map(e=>e.map(e=>t(e.x,e.y)))}function Og(e,t){if(e)for(let n=0;n<e.length;n++)t(e.feature(n))}var kg=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,Ag=e=>typeof e==`string`?e:``,jg={wood:`forest`,grass:`green`,wetland:`green`,farmland:`farmland`,sand:`sand`},Mg={cemetery:`green`,pitch:`green`,playground:`green`,stadium:`green`},Ng={motorway:[`motorway`,15],trunk:[`motorway`,13],primary:[`primary`,11],secondary:[`secondary`,9.5],tertiary:[`tertiary`,8],minor:[`minor`,6],busway:[`minor`,6],service:[`service`,3.5],track:[`service`,3],raceway:[`service`,6],path:[`path`,1.8],pier:[`path`,2.4]},Pg={river:[`river`,22],canal:[`canal`,14],stream:[`stream`,3],ditch:[`stream`,1.5],drain:[`stream`,1.5]},Fg={city:`city`,town:`town`,village:`village`,hamlet:`hamlet`,suburb:`suburb`,quarter:`suburb`,neighbourhood:`suburb`};function Ig(e,t,n){let r=oh(t),i=n/2,a=[],o=[],s=[],c=[],l=i+40,u=new Map,d=[],f=[],p=[],m=[],h=new Map,g=new Map;for(let t of e){let[e,n,_,v]=Tg(t,r),y=wg(t),b=cg(r,y);d.push({key:y,box:[e,n,_,v]});let x=(t,r)=>t>=e&&t<_&&r>=n&&r<v,S=Math.max(e,-i),C=Math.max(n,-i),w=Math.min(_,i),T=Math.min(v,i),E=t.tile.layers,D=e=>E[e]?.extent??4096;if(w>S&&T>C){let e=Cg(t,D(`building`),r);Og(E.building,t=>{if(t.type!==3||t.properties.hide_3d)return;let n=Math.max(kg(t.properties.render_height,5),1),r=t.properties.render_height!=null&&kg(t.properties.render_height,5)!==5,d=Math.max(0,Math.min(kg(t.properties.render_min_height,0),n-.5)),f=/^#[0-9a-f]{6}$/i.test(Ag(t.properties.colour))?Ag(t.properties.colour):``,p=t.id==null?``:String(t.id);for(let m of Eg(t,e)){if(f){let[e,t,r,i]=zp(m.outer),a=(e+r)/2,s=(t+i)/2;x(a,s)&&o.push({x:a,y:s,colour:f,height:n,id:p||void 0,tile:y})}{let[e,t]=Vp(m.outer);if(x(e,t)){let e=Math.abs(Np(m.outer)),t=u.get(y)??{area:0,tall:0};t.area+=e,n>=12&&(t.tall+=e),u.set(y,t)}}if(d<=.5){let[e,t,n,r]=zp(m.outer);n>-l&&e<l&&r>-l&&t<l&&c.push(m)}if(r&&d<=.5){let[e,t]=Vp(m.outer);x(e,t)&&s.push({x:e,y:t,height:n,area:Math.abs(Np(m.outer))*b.area,tile:y})}for(let e of Gp(m,S,C,w,T,2)){let[t,o,s,c]=zp(e.outer),l=1e-6;if(!(S>-i&&t<=S+l||w<i&&s>=w-l||C>-i&&o<=C+l||T<i&&c>=T-l)){a.push({poly:e,height:n,minHeight:d,heightKnown:r,id:p,tile:y,whole:m});continue}let u=`${n}|${d}|${+!!r}|${p}`,f=g.get(u);f?f.push(e):g.set(u,[e])}}})}let O=(t,r)=>{let i=r.map(t=>Hp(t,e,n,_,v,1)).filter(e=>!!e);return i.length&&f.push({kind:t,polys:i}),i};{let e=Cg(t,D(`water`),r);Og(E.water,t=>{if(t.type!==3||Ag(t.properties.brunnel)===`tunnel`)return;let n=f.length,r=O(`water`,Eg(t,e));f.length>n&&(f[n].cls=Ag(t.properties.class)),Ag(t.properties.class)===`ocean`&&m.push(...r)})}{let e=Cg(t,D(`landcover`),r);Og(E.landcover,t=>{let n=jg[Ag(t.properties.class)];if(!n||t.type!==3)return;let r=f.length;O(n,Eg(t,e)),f.length>r&&(Ag(t.properties.subclass)&&(f[r].cls=Ag(t.properties.subclass)),t.properties.class===`wetland`&&(f[r].wetland=!0))})}{let e=Cg(t,D(`landuse`),r);Og(E.landuse,t=>{let n=Mg[Ag(t.properties.class)];if(!n||t.type!==3)return;let r=f.length;O(n,Eg(t,e)),f.length>r&&(f[r].cls=Ag(t.properties.class))})}{let e=Cg(t,D(`transportation`),r);Og(E.transportation,t=>{let n=Ag(t.properties.class),r=Ag(t.properties.brunnel),i=Number(t.properties.layer??0)||0,a=r===`tunnel`&&t.type===2&&i>=0&&!t.properties.indoor&&!!Ng[n],o=r===`tunnel`&&!a&&t.type===2&&!t.properties.indoor&&!!Ng[n]&&Ng[n][0]!==`path`;if(r===`tunnel`&&!a&&!o)return;if(t.type===3){if(n===`path`&&Ag(t.properties.subclass)===`pedestrian`&&O(`plaza`,Eg(t,e)),n===`pier`){let n=f.length;O(`plaza`,Eg(t,e)),f.length>n&&(f[n].cls=`pier`)}return}if(t.type!==2)return;let s=n===`rail`||n===`transit`,c=Ng[n];if(!c&&!s)return;let[l,u]=s?[`rail`,Ag(t.properties.subclass)===`tram`?1.6:3]:c,d=Number(t.properties.oneway),m=!s&&n!==`path`&&(d===1||d===-1)?d:void 0,h=s&&Ag(t.properties.subclass)===`funicular`;for(let i of Dg(t,e))i.length>=2&&p.push({kind:l,widthM:u,pts:i,bridge:r===`bridge`,steps:n===`path`&&Ag(t.properties.subclass)===`steps`,...a?{passage:a}:{},...o?{tunnel:o}:{},...m?{oneway:m}:{},...h?{funicular:h}:{}})})}{let e=Cg(t,D(`waterway`),r);Og(E.waterway,t=>{if(t.type!==2||Ag(t.properties.brunnel)===`tunnel`)return;let n=Pg[Ag(t.properties.class)];if(n)for(let r of Dg(t,e))r.length>=2&&p.push({kind:n[0],widthM:n[1],pts:r,bridge:!1})})}Lg(t,r,h)}for(let[e,t]of g){let[n,r,i,o]=e.split(`|`),[s,c,l]=[n,r,i].map(Number);for(let e of Kp(t)){let[t,n,r,i]=zp(e.outer),u=(t+r)/2,f=(n+i)/2,p=(d.find(({box:[e,t,n,r]})=>u>=e&&u<n&&f>=t&&f<r)??d[0]).key;a.push({poly:e,height:s,minHeight:c,heightKnown:l===1,id:o,tile:p,whole:e})}}return{buildings:a,colours:o,heights:s,tallShare:new Map([...u].map(([e,t])=>[e,t.area>0?t.tall/t.area:0])),outlines:c,features:{areas:f,lines:p,coastlines:[],sea:m},settlements:[...h.values()]}}function Lg(e,t,n){let r=e.tile.layers.place;if(!r)return;let i=Cg(e,r.extent,t);Og(r,e=>{let a=Fg[Ag(e.properties.class)],o=Ag(e.properties.name);if(!a||!o||e.type!==1)return;let s=e.loadGeometry()[0]?.[0];if(!s||s.x<0||s.y<0||s.x>=r.extent||s.y>=r.extent)return;let[c,l]=i(s.x,s.y),u=`${o}|${a}`,d=Math.hypot(c,l),f=n.get(u);f&&f.distanceM<=d||n.set(u,{name:o,kind:a,center:t.toLngLat(c,l),distanceM:d,bearingDeg:(Math.atan2(c,l)*180/Math.PI+360)%360})})}function Rg(){try{return!(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`noroofsquares`)}catch{return!0}}var zg=1,Bg=2**17,Vg=e=>Math.floor((e+180)/360*Bg);function Hg(e){let t=e*Math.PI/180;return Math.floor((1-Math.log(Math.tan(t)+1/Math.cos(t))/Math.PI)/2*Bg)}var Ug=e=>e/Bg*360-180,Wg=e=>Math.atan(Math.sinh(Math.PI*(1-2*e/Bg)))*180/Math.PI;function Gg(e,t){return`${Math.floor(Wg(t+.5))},${Math.floor(Ug(e+.5))}`}function Kg(e){let t=e;if(t.length<28||t[0]!==82||t[1]!==83||t[2]!==81)throw Error(`not a roof squares file`);if(t[3]!==zg)throw Error(`roof squares file of version ${t[3]}`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength);if(t[4]!==17)throw Error(`roof squares at zoom ${t[4]}`);let r=n.getInt8(5),i=n.getInt16(6,!0),a=n.getUint32(8,!0),o=n.getUint32(12,!0),s=n.getUint16(16,!0),c=n.getUint16(18,!0),l=n.getUint16(22,!0),u=n.getUint32(24,!0),d=28,f=t.subarray(d,d+l*3);d+=l*3;let p=new Uint32Array(u),m=new Uint8Array(u),h=new Uint8Array(u*8),g=0;for(let e=0;e<u;e++){let n=0,r=1;for(;;){if(d>=t.length)throw Error(`roof squares file cut short`);let e=t[d++];if(n+=(e&127)*r,e<128)break;r*=128}g+=n,p[e]=g;let i=t[d++];if(m[e]=i,i&1)for(let n=0;n<4;n++)h[e*8+n]=t[d++];if(i&2)for(let n=0;n<4;n++)h[e*8+4+n]=t[d++]}if(d!==t.length)throw Error(`roof squares file of the wrong length`);let _=e=>e<l?[f[e*3],f[e*3+1],f[e*3+2]]:[128,128,128],v=(e,t,n,r)=>n?{n:h[e*8+t],share:h[e*8+t+1]/255,red:_(h[e*8+t+2]),other:_(h[e*8+t+3]),borrowed:r}:null;return{square:`${r},${i}`,at(e,t){let n=e-a,r=t-o;if(n<0||r<0||n>=s||r>=c)return null;let i=r*s+n,l=0,d=u-1;for(;l<=d;){let e=l+d>>1;if(p[e]<i)l=e+1;else if(p[e]>i)d=e-1;else{let t=m[e];return{houses:v(e,0,t&1,!!(t&4)),large:v(e,4,t&2,!!(t&8))}}}return null}}}function qg(e){let t=new Map(e.map(e=>[e.square,e])),n=(e,n)=>{let r=Vg(((e+180)%360+360)%360-180),i=Hg(n);return t.get(Gg(r,i))?.at(r,i)??null};return{houses:(e,t)=>n(e,t)?.houses??null,large:(e,t)=>n(e,t)?.large??null}}function Jg(e,t){let n=t/111320,r=t/(111320*Math.max(.05,Math.cos(e.lat*Math.PI/180))),i=e=>((Math.floor(e)+180)%360+360)%360-180,a=new Set;for(let t=Math.floor(e.lat-n);t<=Math.floor(e.lat+n);t++)for(let n=Math.floor(e.lon-r);n<=Math.floor(e.lon+r);n++)a.add(`${t},${i(n)}`);return[...a]}var Yg=500,Xg=()=>`./roofs/`,Zg=null,Qg=new Map,$g=432e5,e_=4e3,t_=`roofs:index`;function n_(e){if(!e)return null;try{let t=JSON.parse(e);return t?.format===zg&&t.squares&&typeof t.squares==`object`?t:null}catch{return null}}async function r_(){let e=typeof AbortController>`u`?null:new AbortController,t=e?setTimeout(()=>e.abort(),e_):null;try{let t=await fetch(`${Xg()}index.json`,{cache:`no-cache`,signal:e?.signal});return!t.ok||(t.headers.get(`content-type`)??``).includes(`html`)?null:await t.text()}catch{return null}finally{t!==null&&clearTimeout(t)}}async function i_(){let e=n_(await mg(t_,$g));if(e)return e;let t=await r_(),n=n_(t);return n?(hg(t_,t),n):n_(await mg(t_,1/0))}function a_(e,t){let n=Qg.get(e);return n||(n=(async()=>{try{let n=await g(`${Xg()}${t.file}${t.sha?`?v=${t.sha}`:``}`);if(!n.ok)return null;let r=Kg(new Uint8Array(await n.arrayBuffer()));return r.square===e?r:null}catch{return null}})(),Qg.set(e,n)),n}async function o_(e,t){if(!Rg())return null;let n=await(Zg??=i_());if(!n)return null;let r=Jg(e,t/2+Yg).filter(e=>Object.prototype.hasOwnProperty.call(n.squares,e)),i=(await Promise.all(r.map(e=>a_(e,n.squares[e])))).filter(e=>e!==null);return i.length?qg(i):null}var s_=.6,c_=.75,l_=.3,u_=.6,d_=.995,f_=.99;function p_(e){let t=e.slice().sort((e,t)=>e[0]-t[0]||e[1]-t[1]);if(t.length<3)return t;let n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),r=[];for(let e of t){for(;r.length>=2&&n(r[r.length-2],r[r.length-1],e)<=0;)r.pop();r.push(e)}let i=[];for(let e=t.length-1;e>=0;e--){let r=t[e];for(;i.length>=2&&n(i[i.length-2],i[i.length-1],r)<=0;)i.pop();i.push(r)}return r.pop(),i.pop(),r.concat(i)}function m_(e){let t=p_(e);if(t.length<3)return null;let n=null;for(let e=0;e<t.length;e++){let r=t[e],i=t[(e+1)%t.length],a=Math.hypot(i[0]-r[0],i[1]-r[1]);if(a<1e-9)continue;let o=(i[0]-r[0])/a,s=(i[1]-r[1])/a,c=1/0,l=-1/0,u=1/0,d=-1/0;for(let[e,n]of t){let t=e*o+n*s,r=n*o-e*s;c=Math.min(c,t),l=Math.max(l,t),u=Math.min(u,r),d=Math.max(d,r)}let f=(l-c)*(d-u);if(n&&f>=n.area*d_)continue;let p=(c+l)/2,m=(u+d)/2,h=p*o-m*s,g=p*s+m*o;n=l-c>=(d-u)*f_?{area:f,cx:h,cy:g,ux:o,uy:s,halfL:(l-c)/2,halfW:(d-u)/2}:{area:f,cx:h,cy:g,ux:-s,uy:o,halfL:(d-u)/2,halfW:(l-c)/2}}if(!n)return null;let{cx:r,cy:i,ux:a,uy:o,halfL:s,halfW:c}=n;return{cx:r,cy:i,ux:a,uy:o,halfL:s,halfW:c}}function h_(e,t,n){if(t===`flat`||e.holes.length)return null;let r=m_(e.outer);if(!r||r.halfW<c_||Math.abs(Np(e.outer))<u_*4*r.halfL*r.halfW)return null;let{ux:i,uy:a,halfL:o,halfW:s}=r;t===`gabled-across`&&([i,a]=[-a,i],[o,s]=[s,o]);let c=t===`gabled-across`?`gabled`:t,l=Math.min((c===`gabled`?s:Math.min(o,s))*s_,n*.5);return l>=l_?{shape:c,cx:r.cx,cy:r.cy,ux:i,uy:a,halfL:o,halfW:s,rise:l}:null}function g_(e,t,n){let r=t-e.cx,i=n-e.cy,a=Math.abs(r*e.ux+i*e.uy),o=Math.abs(i*e.ux-r*e.uy),s;return s=e.shape===`gabled`?1-o/e.halfW:e.shape===`hipped`?Math.min(e.halfW-o,e.halfL-a)/Math.min(e.halfW,e.halfL):Math.min(1-o/e.halfW,1-a/e.halfL),e.rise*Math.min(1,Math.max(0,s))}function __(e){let t=(t,n,r)=>{let i=Math.hypot(t,n),a=(t*e.ux-n*e.uy)/i,o=(t*e.uy+n*e.ux)/i;return[a,o,r/i-a*e.cx-o*e.cy]},n=(t,n)=>[e.cx+t*e.ux-n*e.uy,e.cy+t*e.uy+n*e.ux],r=(e,t,r,i)=>[...n(e,t),...n(r,i)];if(e.shape===`gabled`)return[{line:t(0,1,0),seg:null}];if(e.shape===`pyramidal`)return[{line:t(1/e.halfL,-1/e.halfW,0),seg:null},{line:t(1/e.halfL,1/e.halfW,0),seg:null}];let i=e.halfL,a=e.halfW;if(i>=a){let e=i-a,n=[{line:t(1,-1,-e),seg:r(e,0,i,a)},{line:t(1,1,-e),seg:r(e,0,i,-a)},{line:t(1,-1,e),seg:r(-e,0,-i,-a)},{line:t(1,1,e),seg:r(-e,0,-i,a)}];return e<1e-9?[{line:t(1,-1,0),seg:null},{line:t(1,1,0),seg:null}]:[{line:t(0,1,0),seg:r(-e,0,e,0)},...n]}let o=a-i;return[{line:t(1,0,0),seg:r(0,-o,0,o)},{line:t(-1,1,-o),seg:r(0,o,i,a)},{line:t(1,1,-o),seg:r(0,o,-i,a)},{line:t(-1,1,o),seg:r(0,-o,-i,-a)},{line:t(1,1,o),seg:r(0,-o,i,-a)}]}var v_=1<<24,y_=(e,t)=>e<t?e*v_+t:t*v_+e;function b_(e,t,n,r=1e-4){let i=[];for(let t of e)for(let[e,n]of t)i.push(e,n);let a=t.slice(),o=0;for(let e=0;e<a.length;e+=3){let[t,n,r]=[a[e],a[e+1],a[e+2]];o+=(i[n*2]-i[t*2])*(i[r*2+1]-i[t*2+1])-(i[n*2+1]-i[t*2+1])*(i[r*2]-i[t*2])}if(o<0)for(let e=0;e<a.length;e+=3)[a[e+1],a[e+2]]=[a[e+2],a[e+1]];let s=a.slice(),c=i.length/2,l=new Map;__(n).forEach(({line:[e,t,n],seg:a},o)=>{let c=r=>e*i[r*2]+t*i[r*2+1]+n,u=e=>{let t=c(e);return t>r?1:t<-r?-1:0},d=(e,t)=>{let n=y_(e,t)*8+o,r=l.get(n);if(r===void 0){let[a,o]=e<t?[e,t]:[t,e],s=c(a)/(c(a)-c(o));r=i.length/2,i.push(i[a*2]+(i[o*2]-i[a*2])*s,i[a*2+1]+(i[o*2+1]-i[a*2+1])*s),l.set(n,r)}return r},f=(n,o,s)=>{if(!a)return!0;let l=1/0,u=-1/0;for(let[r,a]of[[n,o],[o,s],[s,n]]){let n=c(r),o=c(a);if(n>0==o>0)continue;let s=n/(n-o),d=i[r*2]+(i[a*2]-i[r*2])*s,f=i[r*2+1]+(i[a*2+1]-i[r*2+1])*s,p=-t*d+e*f;l=Math.min(l,p),u=Math.max(u,p)}let d=-t*a[0]+e*a[1],f=-t*a[2]+e*a[3];return Math.min(u,Math.max(d,f))-Math.max(l,Math.min(d,f))>r},p=[];for(let e=0;e<s.length;e+=3){let[t,n,r]=[s[e],s[e+1],s[e+2]],[i,a,o]=[u(t),u(n),u(r)];if(Math.min(i,a,o)>=0||Math.max(i,a,o)<=0||!f(t,n,r)){p.push(t,n,r);continue}if(i*a*o===0){for(;i!==0;)[t,n,r,i,a,o]=[n,r,t,a,o,i];let e=d(n,r);p.push(t,n,e,t,e,r);continue}for(;i===a||i===o;)[t,n,r,i,a,o]=[n,r,t,a,o,i];let c=d(t,n),l=d(t,r);p.push(t,c,l,c,n,r,c,r,l)}s=p}),i.length/2>c&&(s=w_(s,i,0,r));let u=Array(i.length/2);for(let e=0;e<u.length;e++)u[e]=g_(n,i[e*2],i[e*2+1]);let d=0,f=e.map(e=>{let t=e.length,n=e.map((e,n)=>[d+n,...C_(i,c,d+n,d+(n+1)%t,r),d+(n+1)%t]);return d+=t,n});return{xy:i,rise:u,tris:s,base:a,tops:f}}function x_(e,t,n,r,i){let a=e[n*2],o=e[n*2+1],s=e[r*2]-a,c=e[r*2+1]-o,l=Math.hypot(s,c);if(l<i)return-1;let u=e[t*2]-a,d=e[t*2+1]-o,f=(u*s+d*c)/l;return f<=i||f>=l-i||Math.abs(u*c-d*s)/l>i?-1:f}var S_=(e,t,n,r,i)=>x_(e,t,n,r,i)>=0;function C_(e,t,n,r,i){let a=[];for(let o=t;o<e.length/2;o++){let t=x_(e,o,n,r,i);t>=0&&a.push([t,o])}return a.sort((e,t)=>e[0]-t[0]).map(([,e])=>e)}function w_(e,t,n,r){let i=[],a=(e,n,r)=>(t[n*2]-t[e*2])*(t[r*2+1]-t[e*2+1])-(t[n*2+1]-t[e*2+1])*(t[r*2]-t[e*2]);for(let o=0;o<e.length;o+=3){let[s,c,l]=[e[o],e[o+1],e[o+2]];if(Math.abs(a(s,c,l))<1e-8)continue;let u=C_(t,n,s,c,r),d=C_(t,n,c,l,r),f=C_(t,n,l,s,r);if(!u.length&&!d.length&&!f.length){i.push(s,c,l);continue}let p=[s,...u,c,...d,l,...f],m=(e,n)=>p.some(i=>i!==e&&i!==n&&S_(t,i,e,n,r));for(;p.length>3;){let e=0;for(;e<p.length;e++){let t=p[(e+p.length-1)%p.length],n=p[e],r=p[(e+1)%p.length];if(a(t,n,r)>1e-9&&!m(t,r)){i.push(t,n,r),p.splice(e,1);break}}if(e===p.length)break}p.length===3&&a(p[0],p[1],p[2])>1e-9&&i.push(p[0],p[1],p[2])}return i}function T_(e){let t=[],n=[];for(let r of e){t.length&&n.push(t.length/2);for(let[e,n]of r)t.push(e,n)}return hd(t,n.length?n:void 0,2)}function E_(e){let t=[e.poly.outer,...e.poly.holes];if(e.roof){let t=Up(e.poly.outer);if(t.length>=3){let n=[t,...e.poly.holes.map(e=>Up(e)).filter(e=>e.length>=3)],r=T_(n);if(r.length)return{rings:n,tris:r,roof:b_(n,r,e.roof)}}}return{rings:t,tris:T_(t),roof:null}}function D_(e,t,n){return Math.max(e-n,t+.5)}var O_=.15;function k_(e){let t=new Map,n=[],r=e.map((e,r)=>{let i=e.whole??e.poly,a=t.get(i);a||t.set(i,a=new Map);let o=a.get(e.height);return o===void 0?(a.set(e.height,o=n.length),n.push({outer:i.outer,height:e.height,id:e.id??``,minHeight:e.minHeight,first:r})):n[o].minHeight=Math.min(n[o].minHeight,e.minHeight),o}),i=n.map(e=>zp(e.outer)),a=n.map(e=>Math.abs(Np(e.outer))),o=n.map((e,t)=>t).sort((e,t)=>{let[r,i]=[n[e],n[t]];return a[t]-a[e]||r.height-i.height||(r.id<i.id?-1:+(r.id>i.id))||r.minHeight-i.minHeight||r.first-i.first}),s=new Float32Array(n.length),c=new Map,l=(e,t)=>(e+32768)*65536+(t+32768);for(let e of o){let[t,r,a,o]=i[e],u=new Set,d=Math.floor(t/64),f=Math.floor(a/64),p=Math.floor(r/64),m=Math.floor(o/64);for(let e=d;e<=f;e++)for(let t=p;t<=m;t++)for(let n of c.get(l(e,t))??[])u.add(n);let h=[...u].filter(e=>{let n=i[e];return Math.min(a,n[2])-Math.max(t,n[0])>.3&&Math.min(o,n[3])-Math.max(r,n[1])>.3}),g=n[e].height;for(let e=0;e<8&&h.some(e=>Math.abs(s[e]-g)<.09);e++)g+=O_;s[e]=g;for(let t=d;t<=f;t++)for(let n=p;n<=m;n++){let r=c.get(l(t,n));r?r.push(e):c.set(l(t,n),[e])}}let u=new Float32Array(e.length);return e.forEach((e,t)=>u[t]=s[r[t]]),u}function A_(e,t,n,r,i=k_(e)){return M_(j_(e,t,n,r,i))}function j_(e,t,n,r,i){let a=[],o=0,s=0;for(let t of e){let e=E_(t);a.push(e);let n=e.rings.reduce((e,t)=>e+t.length,0);if(e.roof){let t=0;for(let n of e.roof.tops)for(let e of n)t+=e.length;o+=n*2+t+e.roof.tris.length,s+=t*3+e.roof.tris.length}else o+=n*4+n,s+=n*6+e.tris.length;t.minHeight>.5&&(o+=n,s+=e.tris.length)}let c=new Float32Array(o*3),l=new Float32Array(o*3),u=new Float32Array(o),d=new Float32Array(o),f=new Float32Array(o),p=new Float32Array(o*4),m=new Float32Array(e.length),h=new Uint32Array(e.length+1),g=new Float32Array(e.length*4),_=new Uint8Array(e.length),v=new Uint32Array(s),y=0,b=0,x=0,S=0,C=0,w=(e,t,i,a,o,s,p,m)=>(c[y*3]=e,c[y*3+1]=(i-n)*r+a,c[y*3+2]=-t,l[y*3]=s,l[y*3+1]=p,l[y*3+2]=m,u[y]=i,d[y]=a,f[y]=o,y++);e.forEach((e,n)=>{let r=t(e.poly);m[n]=r,h[n]=y,g.set(zp(e.poly.outer),n*4);let o=i[n],s=e.minHeight>.5?e.minHeight:-1.5;x=Math.max(x,o+(e.floors&&e.roof?e.roof.rise:0)),e.estimated&&S++;let{rings:c,tris:l,roof:u}=a[n],d=u&&e.roof?e.floors?o:D_(o,e.minHeight>.5?e.minHeight:0,e.roof.rise):1e4;u&&(_[n]=1);let f=y;c.forEach((e,t)=>{let n=e.length;for(let i=0;i<n;i++){let[a,c]=e[i],[l,f]=e[(i+1)%n],p=l-a,m=f-c,h=Math.hypot(p,m)||1,g=m/h,_=p/h,y=w(a,c,r,s,o,g,0,_),x=w(l,f,r,s,o,g,0,_);if(u){let e=u.tops[t][i];for(let t=e.length-1;t>=0;t--){let n=e[t];w(u.xy[n*2],u.xy[n*2+1],r,d+u.rise[n],o,g,0,_)}for(let t=1;t<=e.length;t++)v[b++]=y,v[b++]=y+t,v[b++]=y+t+1;C+=e.length-1;continue}let S=w(l,f,r,o,o,g,0,_),T=w(a,c,r,o,o,g,0,_);v[b++]=y,v[b++]=x,v[b++]=S,v[b++]=y,v[b++]=S,v[b++]=T}});let T=c.flat();if(u){let{xy:e,rise:t,tris:n}=u;for(let i=0;i<n.length;i+=3){let[a,s,c]=[n[i],n[i+1],n[i+2]],l=e[s*2]-e[a*2],u=t[s]-t[a],f=e[a*2+1]-e[s*2+1],p=e[c*2]-e[a*2],m=t[c]-t[a],h=e[a*2+1]-e[c*2+1],g=u*h-f*m,_=f*p-l*h,y=l*m-u*p,x=Math.hypot(g,_,y)||1;g/=x,_/=x,y/=x;for(let n of[a,s,c])v[b++]=w(e[n*2],e[n*2+1],r,d+t[n],o,g,_,y)}C+=n.length/3}else{let e=y;for(let[e,t]of T)w(e,t,r,o,o,0,1,0);for(let t=0;t<l.length;t+=3){let[n,r,i]=[l[t],l[t+1],l[t+2]];F_(T[n],T[r],T[i])>0?(v[b++]=e+n,v[b++]=e+r,v[b++]=e+i):(v[b++]=e+n,v[b++]=e+i,v[b++]=e+r)}}if(e.minHeight>.5){let t=y;for(let[t,n]of T)w(t,n,r,e.minHeight,o,0,-1,0);for(let e=0;e<l.length;e+=3){let[n,r,i]=[l[e],l[e+1],l[e+2]];F_(T[n],T[r],T[i])>0?(v[b++]=t+n,v[b++]=t+i,v[b++]=t+r):(v[b++]=t+n,v[b++]=t+r,v[b++]=t+i)}}if(u)for(let e=f;e<y;e++)p[e*4+3]=d}),h[e.length]=y;let T=new Float32Array(o*2);for(let t=0;t<e.length;t++){let e=(g[t*4]+g[t*4+2])/2,n=-(g[t*4+1]+g[t*4+3])/2;for(let r=h[t];r<h[t+1];r++)T[r*2]=e,T[r*2+1]=n}return{pos:c,nrm:l,ridge:p,foot:T,index:v,tops:i,ground:u,hag:d,buildingHeight:f,buildingGround:m,starts:h,bounds:g,count:e.length,estimatedCount:S,maxHeight:x,pitched:_,triangles:s/3,roofTriangles:C}}function M_(e){let{pos:t,nrm:n,ridge:r,foot:i,index:a,...o}=e,{hag:s}=o,c=s.length,l=new qi;return l.setAttribute(`position`,new Z(t,3)),l.setAttribute(`normal`,new Z(n,3)),l.setAttribute(`aHag`,new Z(s,1)),l.setAttribute(`color`,new Z(new Float32Array(c*3).fill(1),3)),l.setAttribute(`aRidge`,new Z(r,4)),l.setAttribute(`aFoot`,new Z(i,2)),l.setIndex(new Z(a,1)),l.computeBoundingSphere(),{geometry:l,...o}}function N_(e,t){let n=0,r=e.count-1;for(;n<r;){let i=n+r+1>>1;e.starts[i]<=t?n=i:r=i-1}return n}function P_(e,t,n){let[r,i]=n,a=[];for(let o=0;o<e.count;o++){let s=o*4;if(r<e.bounds[s]||i<e.bounds[s+1]||r>e.bounds[s+2]||i>e.bounds[s+3])continue;let{outer:c,holes:l}=t[o].poly;Bp(n,c)&&!l.some(e=>Bp(n,e))&&a.push(o)}return a}function F_(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function I_(e,t,n){let r=e.geometry.getAttribute(`position`),i=r.array;for(let r=0;r<e.ground.length;r++)i[r*3+1]=(e.ground[r]-n)*t+e.hag[r];r.needsUpdate=!0,e.geometry.computeBoundingSphere()}var L_=[[0,`#f0f921`],[10,`#f89540`],[20,`#cc4778`],[40,`#9c179e`],[80,`#5c01a6`],[160,`#0d0887`]],R_={white:`#f7f5f0`,grey:`#a7a39b`,sand:`#d9bd8c`,dark:`#56524d`},z_=L_.map(([e,t])=>[e,new X(t)]);function B_(e,t=new X){if(e<=z_[0][0])return t.copy(z_[0][1]);for(let n=1;n<z_.length;n++){let[r,i]=z_[n];if(e<=r){let[a,o]=z_[n-1];return t.copy(o).lerp(i,(e-a)/(r-a))}}return t.copy(z_[z_.length-1][1])}function V_(e,t){let n=e.geometry.getAttribute(`aRidge`);if(n){let t=n.array;if(!e.roofTriangles)t.fill(0);else for(let n=0;n<e.count;n++)e.pitched[n]||t.fill(0,e.starts[n]*4,e.starts[n+1]*4);n.needsUpdate=!0}let r=e.geometry.getAttribute(`color`),i=r.array,a=new X,o=t===`ramp`?null:new X(R_[t]),s=-1;for(let t=0;t<e.buildingHeight.length;t++){let n=e.buildingHeight[t];o?a.copy(o):n!==s&&B_(n,a),s=o?-1:n,i[t*3]=a.r,i[t*3+1]=a.g,i[t*3+2]=a.b}r.needsUpdate=!0}function H_(e,t,n){let r=e.geometry.getAttribute(`color`),i=r.array;for(let r of t)for(let t=e.starts[r];t<e.starts[r+1];t++)i[t*3]=n.r,i[t*3+1]=n.g,i[t*3+2]=n.b;r.needsUpdate=!0}function U_(e,t,n){let r=e.geometry.getAttribute(`color`),i=r.array,a=e.geometry.getAttribute(`normal`),o=e.geometry.getAttribute(`aRidge`),s=o?.array;for(let r=0;r<e.count;r++){let o=n((e.bounds[r*4]+e.bounds[r*4+2])/2,(e.bounds[r*4+1]+e.bounds[r*4+3])/2,t[r]);if(!o)continue;let c=o instanceof X?null:o,l=c?.pitched&&!e.pitched[r]?G_((t[r].whole??t[r].poly).outer):null;for(let t=e.starts[r];t<e.starts[r+1];t++){let n=a.getY(t)>.5,u=c?n?c.roof:c.walls:o;i[t*3]=u.r,i[t*3+1]=u.g,i[t*3+2]=u.b,s&&!e.pitched[r]&&s.set(l&&n?[l.ax,-l.ay,l.x,-l.y]:[0,0,0,0],t*4)}}r.needsUpdate=!0,o&&(o.needsUpdate=!0)}var W_=[-Math.SQRT1_2,Math.SQRT1_2];function G_(e){let t={area:1/0,ux:1,uy:0,lo:0,hi:0,lo2:0,hi2:0};for(let n=0;n<e.length;n++){let[r,i]=e[n],[a,o]=e[(n+1)%e.length],s=Math.hypot(a-r,o-i);if(s<.5)continue;let c=(a-r)/s,l=(o-i)/s,u=1/0,d=-1/0,f=1/0,p=-1/0;for(let[t,n]of e){let e=t*c+n*l,r=-t*l+n*c;u=Math.min(u,e),d=Math.max(d,e),f=Math.min(f,r),p=Math.max(p,r)}let m=(d-u)*(p-f);m<t.area*.995&&(t={area:m,ux:c,uy:l,lo:u,hi:d,lo2:f,hi2:p})}let{ux:n,uy:r,lo:i,hi:a,lo2:o,hi2:s}=t,c=(i+a)/2,l=(o+s)/2,u=c*n-l*r,d=c*r+l*n,[f,p]=a-i>=(s-o)*.99?[-r,n]:[n,r];return f*W_[0]+p*W_[1]<0&&([f,p]=[-f,-p]),{x:u,y:d,ax:f,ay:p}}var K_={value:0},q_={value:new X(`#e4eaf1`)},J_=`varying float vSnowUp;`;function Y_(e){return`{
  vec3 snowN = objectNormal;
  ${e?`#ifdef USE_INSTANCING
  mat3 snowM = mat3(instanceMatrix);
  snowN = snowM * (snowN / vec3(dot(snowM[0], snowM[0]), dot(snowM[1], snowM[1]), dot(snowM[2], snowM[2])));
  #endif`:``}
  vSnowUp = normalize(mat3(modelMatrix) * snowN).y;
}`}var X_=.45,Z_=.8,Q_=`uniform float uSnow;
uniform vec3 uSnowWhite;
varying float vSnowUp;`;function $_(e=X_,t=Z_){return`diffuseColor.rgb = mix(diffuseColor.rgb, uSnowWhite, uSnow * smoothstep(${e.toFixed(2)}, ${t.toFixed(2)}, vSnowUp));`}function ev(e,t,n){return`snow-${e?`many`:`one`}-${(t??X_).toFixed(2)}-${(n??Z_).toFixed(2)}`}function tv(){return{uSnow:K_,uSnowWhite:q_}}function nv(e,t,n,r,i){let a=e.onBeforeCompile,o=e.customProgramCacheKey.bind(e),s=i?`-cap-${i[0].toFixed(2)}-${i[1].toFixed(2)}`:``;e.customProgramCacheKey=()=>`${o()}|${ev(t,n,r)}${s}`;let c=i?$_(n,r).replace(/vSnowUp\)\);$/,`vSnowUp) * smoothstep(${i[0].toFixed(2)}, ${i[1].toFixed(2)}, vSnowH));`):$_(n,r);e.onBeforeCompile=(n,r)=>{a.call(e,n,r),Object.assign(n.uniforms,tv()),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>\n${J_}${i?`
varying float vSnowH;`:``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\n${Y_(t)}${i?`
vSnowH = position.y;`:``}`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>\n${Q_}${i?`
varying float vSnowH;`:``}`).replace(`#include <color_fragment>`,`#include <color_fragment>\n${c}`)}}var rv=[{name:`Britain and Ireland`,box:[49.9,-10.7,59,1.8],pitched:.95,rows:.95,red:.95,grey:.95,redRoofs:.35,hipped:.3,why:`nearly every house and terrace is pitched, mostly grey slate or concrete tiles; flat only on extensions and garages`},{name:`France north of the Massif Central, the Low Countries`,box:[46,-5,53.6,7.5],pitched:.9,rows:.9,red:.95,grey:.85,redRoofs:.5,hipped:.25,why:`tiled or slate pitched roofs on houses and terraces (every Dutch row is pitched); flat on new cubes and garages`},{name:`Central and northern Europe`,box:[46.5,5.5,71,32],pitched:.9,rows:.9,red:.95,grey:.85,redRoofs:.7,hipped:.15,why:`pitched tile roofs are the rule for houses, red in the south and east, anthracite in the west and north; flat ones are modern cubes and garages`},{name:`Southern Europe`,box:[35,-10,46,30],pitched:.6,rows:.6,red:.9,grey:.3,redRoofs:.9,hipped:.4,why:`low clay-tile roofs, often hipped, beside flat roof terraces, which take over in the south (Andalusia, the islands, Greece)`},{name:`Eastern Europe and Russia`,box:[44,22,70,180],pitched:.85,rows:.8,red:.9,grey:.8,redRoofs:.3,hipped:.4,why:`village and suburban houses have pitched metal, slate or tile roofs; the towns are blocks of flats, taller and flat anyway`},{name:`North Africa`,box:[15,-18,37.5,34],pitched:.08,rows:.05,red:.3,grey:.05,redRoofs:.5,hipped:.3,why:`flat concrete or mud roofs, used as terraces: it seldom rains; red-brown there is as often bare earth or brick as tiles`},{name:`The Middle East`,box:[12,34,38,63],pitched:.08,rows:.05,red:.3,grey:.05,redRoofs:.5,hipped:.3,why:`flat concrete roofs with a parapet and the water tank, used as terraces`},{name:`South Asia`,box:[5,61,37,93],pitched:.15,rows:.1,red:.6,grey:.1,redRoofs:.6,hipped:.3,why:`flat reinforced-concrete roofs in towns, built to take another floor; pitched mostly in Kerala, the hills and the north-east`},{name:`China and Korea`,box:[18,97,54,128],pitched:.55,rows:.5,red:.5,grey:.5,redRoofs:.2,hipped:.4,why:`village and old-town houses are pitched (grey tiles); in towns most small buildings are flat-roofed concrete`},{name:`Japan`,box:[30,128,46,146],pitched:.7,rows:.6,red:.9,grey:.65,redRoofs:.1,hipped:.5,why:`houses have pitched roofs of dark tiles, slate or metal, gabled or hipped, but many newer ones are boxes with flat roofs (Setagaya, Tokyo, in the aerial photo: 60 % of houses pitched; 11 December 2026)`},{name:`South-East Asia`,box:[-11,92,18,141],pitched:.75,rows:.55,red:.9,grey:.7,redRoofs:.5,hipped:.5,why:`heavy rain: pitched tile or metal roofs on houses; the rows of shophouses in towns are often flat`},{name:`North America`,box:[24,-170,72,-52],pitched:.9,rows:.15,red:.6,grey:.9,redRoofs:.1,hipped:.4,why:`houses have pitched asphalt-shingle roofs; the rowhouses of New York, Philadelphia and Baltimore and the shop strips are flat`},{name:`The dry south-west of the United States`,box:[31,-114.5,37,-103],weight:2,pitched:.55,rows:.2,red:.85,grey:.4,redRoofs:.6,hipped:.4,why:`flat-roofed stucco and adobe-style houses beside pitched tile ones (Arizona, New Mexico, west Texas)`},{name:`Mexico`,box:[14.5,-118,29,-86.7],weight:2,pitched:.2,rows:.1,red:.8,grey:.1,redRoofs:.8,hipped:.3,why:`flat concrete roofs (azoteas) on most houses in towns; clay-tile pitched roofs in old quarters and highland villages`},{name:`Central America and the Caribbean`,box:[7,-92,23.3,-59],pitched:.35,rows:.15,red:.8,grey:.25,redRoofs:.6,hipped:.4,why:`flat concrete roofs in towns (they stand the hurricanes), metal or tile pitched roofs in the countryside`},{name:`Brazil`,box:[-34,-58,5.5,-34],pitched:.35,rows:.2,red:.85,grey:.1,redRoofs:.9,hipped:.5,why:`red clay-tile roofs (often on four sides) on older and middle-class houses; flat concrete slabs (laje) on the self-built ones, which grow a floor at a time; grey roofs are mostly the slabs`},{name:`The rest of South America`,box:[-56,-82,13,-58],pitched:.45,rows:.2,red:.8,grey:.35,redRoofs:.6,hipped:.4,why:`mixed: flat roofs in Lima, Buenos Aires and the dry north, pitched metal or tile roofs in the south and the highlands`},{name:`Africa south of the Sahara`,box:[-35,-18,15,52],pitched:.7,rows:.4,red:.6,grey:.7,redRoofs:.3,hipped:.4,why:`corrugated metal or tile pitched roofs on most houses; flat concrete in some city quarters and in the Sahel`},{name:`Australia and New Zealand`,box:[-48,112,-10,179],pitched:.95,rows:.8,red:.95,grey:.95,redRoofs:.4,hipped:.6,why:`hipped tile or metal roofs on nearly every house`}],iv={name:`elsewhere`,box:[-90,-180,90,180],pitched:.6,rows:.4,red:.9,grey:.5,redRoofs:.5,hipped:.35,why:`nothing known: about as many pitched as flat`},av=[`pitched`,`rows`,`red`,`grey`,`redRoofs`,`hipped`];function ov(e,t){let n={pitched:0,rows:0,red:0,grey:0,redRoofs:0,hipped:0},r=[],i=0,a=0;for(let n of rv){let[o,s,c,l]=n.box,u=Math.min(e-o,c-e,t-s,l-t),d=Math.max(0,Math.min(1,(u+1)/2));d<=0||(r.push({habit:n,w:d*(n.weight??1)}),i=Math.max(i,d),a+=d*(n.weight??1))}let o=1-i;for(let{habit:e,w:t}of r)for(let r of av)n[r]+=e[r]*t*i/a;for(let e of av)n[e]+=iv[e]*o;return n}var sv=[`#e9e2d3`,`#d9cfc0`,`#c9b9a6`,`#b9a394`,`#cfd3d6`,`#b4bcc2`,`#d6b9a0`,`#c98f78`,`#a8b3a0`,`#e3d8b8`].map(e=>new X(e));function cv(e,t,n){let r=n<.15,i=5+14*e,a=(r?.36:.46)+.16*t,o=(r?.3:.36)+.12*(n*7%1);return new X().setHSL(i/360,a,o,an)}var lv=(e,t,n)=>Math.min(n,Math.max(t,e));function uv(e){let t={h:0,s:0,l:0};return new X().setRGB(e[0]/255,e[1]/255,e[2]/255,an).getHSL(t,an),t}var dv={h:20.6,s:.158,l:.567};function fv(e,t,n,r){let i=cv(t,n,r);if(e.share*e.n<3)return i;let a={h:0,s:0,l:0};i.getHSL(a,an);let o=uv(e.red),s=lv((o.h*360-dv.h+540)%360-180,-8,8),c=lv((o.l-dv.l)*.5,-.06,.06);return new X().setHSL(((a.h*360+s)%360+360)%360/360,a.s,lv(a.l+c,.2,.6),an)}function pv(e,t){let n=uv(e),r=lv(.54+(n.l-.58)*1.2+(t-.5)*.08,.36,.84);return new X().setHSL(n.h,Math.min(.06,n.s*.6),r,an)}function mv(e,t){let n=e<.55?212:28;return new X().setHSL(n/360,.06+.07*t,.3+.16*(e*7%1),an)}var hv=[`#efe8da`,`#e8dfcb`,`#f2ede3`,`#e4d9c4`,`#ebe2cf`,`#e1d8ca`].map(e=>new X(e)),gv=.15;function _v(e,t){return e>35&&e<62&&t>-10.5&&t<32&&!(e>49.8&&t<1.8)}var vv=80,yv=400,bv=6,xv=12,Sv=15;function Cv(e){let t=e.toLowerCase(),n=/^#([0-9a-f])[0-9a-f]([0-9a-f])[0-9a-f]([0-9a-f])[0-9a-f]$/.exec(t);return n?n[1]+n[2]+n[3]:t}function wv(e){return e.length===3?`#${e[0]}8${e[1]}8${e[2]}8`:e}function Tv(e,t){let n={h:0,s:0,l:0};e.getHSL(n,t);let r=Math.min(n.s,.42),i=Math.min(.86,Math.max(.42,n.l*.8+.16));return new X().setHSL(n.h,r,i,t)}function Ev(e,t=Cv(e)){let n=new X(e),r={h:0,s:0,l:0};n.getHSL(r);let i=r.h*360,a=!(r.s>.22&&i>75&&i<300);return{colour:Tv(n),spreads:a,key:t}}function Dv(e,t){let n=(Math.imul(e,2654435761)^Math.imul(t,2246822507))>>>0;return n=Math.imul(n^n>>>15,739982445)>>>0,n=Math.imul(n^n>>>12,695872825)>>>0,((n^n>>>15)>>>0)/4294967296}function Ov(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619)>>>0;return Dv(t,e.length)}function kv(e,t,n){return{seed:(Math.floor((e?Ov(e):0)*2147483647)^Math.imul(t.length,2654435761))>>>0,area:n}}function Av(e,t){return Dv(e^1759714724,Math.round(t*10))}function jv(e,t,n){return Dv((e^n)>>>0,Math.round(t*10)^625341585)}function Mv(e,t,n=()=>!0,r=null,i=!1){let a=new Map,o=new Map,s=new Map,c=e=>{let n=s.get(e);return n||s.set(e,n=cg(t,e)),n},l=e.map(e=>{let t=e.colour.toLowerCase(),n=Cv(t),r=a.get(t);r||a.set(t,r=Ev(t,n));let i=o.get(n);i||o.set(n,i=Ev(wv(n),n));let s=e.tile??``,[l,u]=c(s).at(e.x,e.y);return{x:l,y:u,own:r,shade:i,tall:e.height>=25,tile:s}}),u=new Map;for(let[t,n]of e.entries())n.id&&u.set(n.id,l[t].own);let d=e=>e.shade.spreads&&!e.tall,f=new Map,p=new Map,m=(e,t)=>(e+512)*1024+t+512,h=(e,t)=>{let n=l[t],r=e.get(n.tile);r||e.set(n.tile,r=new Map);let i=m(Math.floor(n.x/vv),Math.floor(n.y/vv)),a=r.get(i);a?a.push(t):r.set(i,[t])};l.forEach((e,t)=>{h(f,t),d(e)&&h(p,t)});let g=new Map,_=e=>Math.round(e*1e3),v=(e,t)=>{let[n,r]=[l[e.i],l[t.i]];return _(e.d)-_(t.d)||_(n.x)-_(r.x)||_(n.y)-_(r.y)||(n.own.key<r.own.key?-1:+(n.own.key>r.own.key))},y=new Map,b=e=>{let t=y.get(e);if(!t){t={mix:new Map,n:0};for(let n of l)d(n)&&n.tile===e&&(t.mix.set(n.shade,(t.mix.get(n.shade)??0)+1),t.n++);y.set(e,t)}return t},x=(e,t)=>{let n=[...e].sort((e,t)=>e[0].key<t[0].key?-1:+(e[0].key>t[0].key)),r=0;for(let[,e]of n)r+=e*e;let i=t*r;for(let[e,t]of n)if(i-=t*t,i<=0)return e;return n[0][0]},S={mapped:0,neighbours:0,square:0,plain:0,houses:0,satellite:0,satelliteRed:0},C=Math.ceil(yv/vv),w=(e,n,r,i,a)=>{let o=r?u.get(r):void 0;if(o)return{colour:o.colour,how:`mapped`};let s=t.toLngLat(e,n),d=Math.round(s.lat*1e5),h=Math.round(s.lon*1e5),_=a??(r?Ov(r):Dv(d,h)),[y,S]=c(i).at(e,n),w=Math.floor(y/vv),T=Math.floor(S/vv),E=null,D=f.get(i)??g;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)for(let n of D.get(m(w+t,T+e))??[]){let e={d:Math.hypot(l[n].x-y,l[n].y-S),i:n};e.d<2.5&&(!E||v(e,E)<0)&&(E=e)}if(E)return{colour:l[E.i].own.colour,how:`mapped`};let O=p.get(i)??g,k=[];for(let e=0;e<=C;e++){for(let t=-e;t<=e;t++)for(let n=-e;n<=e;n++)if(Math.max(Math.abs(n),Math.abs(t))===e)for(let e of O.get(m(w+n,T+t))??[]){let t=Math.hypot(l[e].x-y,l[e].y-S);t<=yv&&k.push({d:t,i:e})}let t=0;for(let{d:n}of k)n<=e*vv&&t++;if(t>=xv)break}k.sort(v);let A=new Map,j=0;for(let{i:e}of k){let t=l[e];if(A.set(t.shade,(A.get(t.shade)??0)+1),++j>=xv)break}if(j>=bv)return{colour:x(A,_).colour,how:`neighbours`};let M=b(i);return M.n>=Sv&&Dv(h,d)<.6?{colour:x(M.mix,_).colour,how:`square`}:{colour:sv[Math.floor(_*sv.length)],how:`plain`}};return{counts:S,at(e,t,n,r=``){let i=w(e,t,n,r);return S[i.how]++,i.colour},house(e,a,o,s=i){let l=t.toLngLat(e,a),u=o.tile??``;if(o.height>15)return null;let d=_v(l.lat,l.lon)&&n(u),f=s?!!o.roof:d,p=r?.houses(l.lon,l.lat)??null;if(!p&&!f||!d&&!p&&!s)return null;let m=(o.whole??o.poly).outer,h=Math.abs(Np(m))*c(u).area;if(h<25||h>600)return null;let{seed:g}=kv(o.id,m,h),_=Dv(Math.round(h*10),g),v=w(e,a,o.id,u,d?_:void 0);if(v.how===`mapped`)return null;S[v.how]++,d&&S.houses++;let y=Dv(g,Math.round(h*10)),[b,x]=[Dv(y*4294967296,g),Dv(g^1540483477,Math.round(h))],C;return p?(S.satellite++,Av(g,h)<p.share?(S.satelliteRed++,C=fv(p,_,b,x)):C=pv(p.other,y),f||(C=Tv(C,an))):C=d||Av(g,h)<ov(l.lat,l.lon).redRoofs?cv(_,b,x):mv(y,b),{walls:d&&v.how===`plain`?hv[Math.floor(y*hv.length)]:v.colour,roof:C,pitched:f}}}}function Nv(e,t){if(e>48.6&&e<49.1&&t>2&&t<2.7)return`paris`;if(e>47.4&&e<55.1&&t>6&&t<15)return`central`;if(e>35&&e<36.2&&t>138.9&&t<140.4)return`tokyo`;if(e>40.45&&e<41&&t>-74.3&&t<-73.6)return`nyc`;if(e>-24.4&&e<-21.8&&t>-47.5&&t<-42.7)return`brazil`;if(e>32&&e<41&&t>12&&t<36)return`med`}function Pv(e,t,n,r,i,a){let o=[];for(let s=0;s<e.length&&o.length<=26;s++){let c=e[s],l=c.whole??c.poly;if(c.minHeight>.5||l.holes.length||i[s]<4)continue;let[u,d,f,p]=zp(l.outer);if(n?.some(e=>e.x>u-10&&e.x<f+10&&e.y>d-10&&e.y<p+10))continue;let{lat:m,lon:h}=t.toLngLat((u+f)/2,(d+p)/2),g=Nv(m,h);if(!g)continue;let _=c.roof;if(_&&g!==`central`&&g!==`paris`)continue;let v=Math.abs(Np(l.outer))*cg(t,c.tile??``).area;if(v<60||v>1050)continue;let{seed:y}=kv(c.id,l.outer,v),b=jv(y,v,8210865);if(b>(_||g===`paris`?.65:.38))continue;let x=_??h_(l,`gabled`,i[s]);if(!x||x.halfW<3||x.halfL<4)continue;let{ux:S,uy:C,cx:w,cy:T}=x,E=Math.atan2(C,S),D=r[s]-a+i[s],O=_&&!c.floors?Math.max(D-_.rise,r[s]-a+.5):D,k=o.length,A=!0,j=(e,t,n,r,i,a,s,l=0)=>{let u=w+e*S-t*C,d=T+e*C+t*S;for(let e of[-r/2,r/2])for(let t of[-a/2,a/2])Bp([u+e*S-t*C,d+e*C+t*S],c.poly.outer)||(A=!1);o.push({x:u,y:d,elevation:n+i/2,width:r,height:i,depth:a,colour:s,yaw:E,pitch:l})};if(_&&_.shape!==`pyramidal`&&g===`central`&&b<.25){let e=(S>0?-1:1)*x.halfW*.52,t=g_(_,w-e*C,T+e*S),n=-Math.atan(_.rise/_.halfW)*Math.sign(e),r=b<.13;for(let i of r?[-.86,.86]:[0])j(i,e,O+t+.055,r?1.65:1.05,.12,1.65,r?3426395:9614791,n)}else if(_||g===`paris`){let e=O+(_?.rise??0),t=Math.min(1.7,x.halfL*.25);if(j(t,0,e-1.6,1.32,2.55,.76,g===`paris`?14206634:10904648),j(t,0,e+.95,1.54,.18,.94,6839892),g===`paris`)for(let n of[-.36,.36])j(t+n,0,e+1.13,.36,.5,.36,11559746)}else if(g===`brazil`||g===`med`||g===`nyc`&&i[s]>=18&&b<.12){let e=g===`nyc`,t=e?2.5:1.7,n=e?2.75:1.25;j(0,0,D,t-.45,.48,t-.45,7760994),j(0,0,D+.48,t,n,t,e?9726028:g===`med`?15328727:5470362),j(0,0,D+.48+n,t+.12,.15,t+.12,5332578)}else for(let e of g===`tokyo`&&b<.15?[-1,1]:[0])j(e,0,D,1.65,.8,1.25,13618885),j(e,0,D+.8,1.22,.09,.88,6516338);A||(o.length=k)}return o}function Fv(){try{return!(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`noroofs`)}catch{return!0}}function Iv(e,t,n){let[r,i,a,o]=zp(n.outer),s=t.toLngLat(r,i),c=t.toLngLat(a,o);return e.within(s.lon,s.lat,c.lon,c.lat).filter(e=>{let r=t.toLocal(e.lon,e.lat);return Kv(r,n.outer)&&!n.holes.some(e=>Kv(r,e))}).sort((e,t)=>e.lon-t.lon||e.lat-t.lat)[0]?.shape}var Lv=30,Rv=.45,zv=8,Bv=2,Vv=3,Hv=1;function Uv(e,t){let n=new Map;if(!t.mapped&&!t.satellite)return n;for(let r of e){let e=r.whole??r.poly;if(n.has(e))continue;let[i,a,o,s]=zp(e.outer),{lon:c,lat:l}=t.proj.toLngLat((i+o)/2,(a+s)/2),u=t.mapped?Iv(t.mapped,t.proj,e):void 0,d=u?null:t.satellite?.houses(c,l);n.set(e,{own:u,square:u?null:t.mapped?.square(c,l),seen:d?{share:d.share}:void 0})}return n}function Wv(e,t){return(Math.atan2(t,e)*180/Math.PI+360)%180}function Gv(e,t,n){let r=(e,t)=>(e+4096)*8192+(t+4096),i=new Map;n.forEach((e,t)=>{let n=e.outer;for(let e=0;e<n.length;e++){let[a,o]=n[e],[s,c]=n[(e+1)%n.length],l=Math.hypot(s-a,c-o);if(l<1)continue;let u={o:t,ax:a,ay:o,bx:s,by:c,len:l,deg:Wv(s-a,c-o)},d=Math.floor(Math.min(a,s)/24),f=Math.floor(Math.max(a,s)/24),p=Math.floor(Math.min(o,c)/24),m=Math.floor(Math.max(o,c)/24);for(let e=d;e<=f;e++)for(let t=p;t<=m;t++){let n=i.get(r(e,t));n?n.push(u):i.set(r(e,t),[u])}}});let a=n.map(e=>Vp(e.outer));return e.map((e,o)=>{let s={along:0,across:0},c=t[o];if(!c)return s;let l=e.whole.outer,[u,d,f,p]=zp(l),m=Vp(l),h=new Map,g=e=>{let t=h.get(e);if(t===void 0){let r=a[e];t=r[0]>u&&r[0]<f&&r[1]>d&&r[1]<p&&Kv(r,l)||Kv(m,n[e].outer),h.set(e,t)}return t},_=Math.sin(zv*Math.PI/180);for(let e=0;e<l.length;e++){let[t,n]=l[e],[a,o]=l[(e+1)%l.length],u=Math.hypot(a-t,o-n);if(u<1)continue;let d=(a-t)/u,f=(o-n)/u,p=0,m=new Set,h=Math.floor(Math.min(t,a)/24),v=Math.floor(Math.max(t,a)/24),y=Math.floor(Math.min(n,o)/24),b=Math.floor(Math.max(n,o)/24);for(let e=h;e<=v;e++)for(let a=y;a<=b;a++)for(let o of i.get(r(e,a))??[]){if(m.has(o))continue;m.add(o);let e=(o.bx-o.ax)/o.len,r=(o.by-o.ay)/o.len;if(Math.abs(d*r-f*e)>_)continue;let i=Math.abs((o.ax-t)*f-(o.ay-n)*d),a=Math.abs((o.bx-t)*f-(o.by-n)*d);if(i>Rv||a>Rv)continue;let s=(o.ax-t)*d+(o.ay-n)*f,c=(o.bx-t)*d+(o.by-n)*f,l=Math.min(u,Math.max(s,c))-Math.max(0,Math.min(s,c));l<Math.min(Bv,.5*Math.min(u,o.len))||g(o.o)||(p=Math.max(p,l))}p<=0||(Math.abs(d*c.ux+f*c.uy)>=Math.SQRT1_2?s.along+=p:s.across+=p)}return s})}function Kv([e,t],n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let[o,s]=n[i],[c,l]=n[a];s>t!=l>t&&e<(c-o)*(t-s)/(l-s)+o&&(r=!r)}return r}var qv=461845907,Jv=797645901;function Yv(e,t){let n={buildings:0,pitched:0,gabled:0,hipped:0,pyramidal:0,flatTagged:0,tall:0,size:0,outline:0,raised:0,sight:0,drawn:0,tagged:0,squareTags:0,satellite:0,rows:0},r=new Map,i=[];for(let t of e){t.roof=void 0;let e=t.whole??t.poly,n=r.get(e);n||r.set(e,n=new Map);let a=n.get(t.height);a||(n.set(t.height,a={whole:e,height:t.height,id:t.id||void 0,tile:t.tile??``,pieces:[]}),i.push(a)),a.pieces.push(t)}n.buildings=i.length;let a=new Map,o=e=>{let n=a.get(e);return n||a.set(e,n=cg(t.proj,e)),n},s=t.sights??[],c=[],l=[];for(let e of i){let r=Math.min(...e.pieces.map(e=>e.minHeight)),i=Math.max(...e.pieces.map(e=>e.minHeight)),a=e.height-(r>.5?r:0),u={choice:`flat`,room:a,raisedTop:i};if(c.push(u),l.push(null),r>.5){n.raised++;continue}let[d,f,p,m]=zp(e.whole.outer);if(s.some(e=>e.x>d-10&&e.x<p+10&&e.y>f-10&&e.y<m+10)){n.sight++;continue}let h=t.mapped?Iv(t.mapped,t.proj,e.whole):t.samples?.get(e.whole)?.own;if(h){if(h===`flat`||h===`other`||e.height>Lv){n.flatTagged++;continue}u.choice=`tagged`,u.tagged=h}else{if(e.height>15){n.tall++;continue}let t=Math.abs(Np(e.whole.outer))*o(e.tile).area;if(t<25||t>600){n.size++;continue}u.choice=`draw`}let g=h_(e.whole,`gabled`,a);g?l[l.length-1]=g:(u.choice=`flat`,n.outline++)}let u=Gv(i,l,t.outlines??i.map(e=>e.whole));return i.forEach((e,r)=>{let i=c[r];if(i.choice===`flat`)return;let a=e.whole.outer,s=Math.abs(Np(a))*o(e.tile).area,{seed:l}=kv(e.id,a,s),[d,f,p,m]=zp(a),{lat:h,lon:g}=t.proj.toLngLat((d+p)/2,(f+m)/2),_=u[r],v=_.along+_.across>=Vv,y;if(i.choice===`tagged`)n.tagged++,y=i.tagged;else{let r=ov(h,g),i=v?r.rows:r.pitched,a=t.satellite?.houses(g,h)??t.samples?.get(e.whole)?.seen;a&&(n.satellite++,i=a.share*r.red+(1-a.share)*r.grey,v&&(i*=Math.min(1,r.rows/Math.max(r.pitched,.01))));let o=r.hipped,c=t.mapped?.square(g,h)??t.samples?.get(e.whole)?.square;c&&c.n>0&&(n.squareTags++,i=(c.pitched+6*i)/(c.n+6),o=(c.hipped+6*o)/(c.pitched+6)),v&&n.rows++;let u=jv(l,s,qv),d;if(a&&a.share>0){let e=a.share;d=Av(l,s)<e?u<Math.min(1,i/e):e<1&&u<Math.max(0,(i-e)/(1-e))}else d=u<i;if(!d){n.drawn++;return}y=v?_.along>_.across?`gabled-across`:`gabled`:jv(l,s,Jv)<o?`hipped`:`gabled`}let b=h_(e.whole,y,i.room);if(!b)n.outline++;else if(i.raisedTop>.5&&(b.rise=Math.min(b.rise,e.height-i.raisedTop-Hv)),!(b.rise>=.3))n.outline++;else{n.pitched++,n[b.shape]++;for(let t of e.pieces)t.roof=b}}),n}function Xv(e){let{centre:t,pieces:n,samples:r,outlines:i,sights:a,elevations:o,tops:s,min:c}=e,l=oh(t);Yv(n,{proj:l,samples:r,outlines:i,sights:a});let u=e.equipment?Pv(n,l,a,o,s,c):[],d=[];if(n.forEach((e,t)=>{e.roof&&d.push(t)}),!d.length&&!u.length)return null;let f=0,p=d.map(e=>n[e]),m=d.length?j_(p,()=>o[d[f++]],c,1,Float32Array.from(d,e=>s[e])):null;return{indices:d,boxes:u,frames:p.map(e=>e.roof),buffers:m}}var Zv=class{worker;running;disabled;completed=0;constructor(e){this.disabled=!e||typeof Worker>`u`}stop(){this.worker?.terminate(),this.worker=void 0,this.running=void 0}fail=()=>{this.stop(),this.disabled=!0};cancel(){this.running&&this.stop()}dispose(){this.stop()}get(e,t){if(this.running){let t=this.running;if(t.result!==void 0){if(this.running=void 0,e===t.key)return this.completed++,t.result}else if(performance.now()-t.started<3e3)return;else this.fail()}let n=t();if(!this.disabled)try{if(!this.worker){let e=new Worker(new URL(new URL(`roof.worker-IIz8s6zh.js`,import.meta.url).href,``+import.meta.url),{type:`module`});this.worker=e,e.onmessage=({data:t})=>{e===this.worker&&this.running&&(this.running.result=t)},e.onerror=t=>{t.preventDefault(),e===this.worker&&this.fail()},e.onmessageerror=()=>{e===this.worker&&this.fail()}}this.running={key:e,started:performance.now()},this.worker.postMessage(n);return}catch{this.fail()}return Xv(n)}},Qv=new X(`#e5d6b8`);function $v(e){let t=[];for(let{name:n,x:r,y:i}of e)n===`Great Pyramid of Giza`&&t.push({kind:`giza`,x:r+1,y:i-3.3,angle:0}),n===`Washington Monument`&&t.push({kind:`washington`,x:r+5,y:i-2.75,angle:0}),n===`Obelisk`&&t.push({kind:`obelisk`,x:r-2.7,y:i-1,angle:0}),n===`Arc de Triomphe`&&t.push({kind:`arch`,x:r+2.65,y:i-2.45,angle:1.132}),n===`Brandenburg Gate`&&t.push({kind:`gate`,x:r,y:i-2.9,angle:1.686});return t}function ey(e,t){if(!t.length)return;let[n,r,i,a]=zp(e.outer);for(let e of t){let t=(n+i)/2-e.x,o=(r+a)/2-e.y;if(e.kind===`giza`){if(Math.abs(t-6.8)<3&&Math.abs(o-104)<5&&i-n<14&&a-r<30||Math.hypot(t,o)<12&&i-n>205&&i-n<245&&a-r>205&&a-r<245)return e;continue}if(Math.abs(t)>36||Math.abs(o)>36)continue;if(e.kind===`washington`){if(Math.hypot(t,o)<4&&i-n>14&&i-n<20&&a-r>14&&a-r<20)return e;continue}if(e.kind===`obelisk`){if(Math.abs(t)<3.5&&Math.abs(o)<3.5&&i-n<9&&a-r<9)return e;continue}let s=Math.cos(e.angle),c=Math.sin(e.angle),l=Math.abs(t*s+o*c),u=t*c-o*s;if(e.kind===`arch`?l<24&&Math.abs(u)<14:l<33&&u>-7&&u<(l<17?7:25))return e}}function ty(e,t){if(!t||e.height<10)return e;if(t.kind===`giza`)return{...e,floors:!1,roof:{shape:`pyramidal`,cx:t.x,cy:t.y,ux:.00454,uy:-.99999,halfL:115.1,halfW:112.6,rise:e.height-5}};if(e.minHeight>.5)return e;if(t.kind===`obelisk`){let n=Math.max(.5,e.height-29.5);return{...e,floors:!1,roof:{shape:`pyramidal`,cx:t.x,cy:t.y,ux:1,uy:0,halfL:3.7,halfW:3.4,rise:n}}}if(t.kind!==`washington`)return e;let n=h_(e.whole??e.poly,`pyramidal`,e.height);return n?(n.rise=e.height*.105,{...e,roof:n,floors:!1}):e}function ny(e,t,n){if(!e.pitched[t]||n.kind!==`washington`&&n.kind!==`obelisk`)return;let r=e.geometry.attributes.position,i=e.geometry.attributes.normal,a=n.kind===`washington`?e.tops[t]*.895:29.5,o=n.kind===`washington`?.36:.29;for(let s=e.starts[t];s<e.starts[t+1];s++){let t=Math.max(0,e.hag[s]),c=1-o*Math.min(1,t/a),l=r.getX(s)-n.x,u=r.getZ(s)+n.y;r.setX(s,n.x+l*c),r.setZ(s,-n.y+u*c);let d=i.getX(s),f=i.getZ(s),p=i.getY(s)>0?i.getY(s)*c:(d*l+f*u)*o/a,m=Math.hypot(d,p,f)||1;i.setXYZ(s,d/m,p/m,f/m)}}function ry(e,t){let n=[],r=`#f6e8cc`,i=`#dbcbad`,a=`#b49e80`,o=`#467265`;function s(e,t,r,i,a){let o=e.index?e.toNonIndexed():e,s=new X(t),c=new Float32Array(o.attributes.position.count*3);for(let e=0;e<c.length;e+=3)s.toArray(c,e);o.setAttribute(`color`,new Z(c,3)),n.push(o.translate(r,i,a))}let c=(e,t,n,r,a,o,c=i)=>s(new Ja(r,a,o),c,e,t,n),l=(e,t,n,r,i,a,c=o)=>s(new Vo(1,7,5).scale(r,i,a),c,e,t,n);if(e.kind===`arch`){for(let e of[-1,1]){for(let t of[-1,1]){let n=t*7.8;for(let t=0;t<12;t++){let a=Math.PI*t/24,o=Math.PI*(t+1)/24,c=Math.cos(a)*6.4,l=Math.cos(o)*6.4,u=15.1+6.15*Math.sin(a),d=15.1+6.15*Math.sin(o),f=new Ja(1,1,17.6),p=f.attributes.position;for(let t=0;t<p.count;t++){let n=p.getX(t)*e>0;p.setXY(t,e*(n?c:l),p.getY(t)>0?22.15:n?u:d)}f.computeVertexNormals(),s(f,t%3?i:r,0,0,n)}let o=e*15,u=t*12.35;c(o,1.05,n,17.7,2.1,9.5,a),c(o,2.24,n,18,.32,9.7,r),c(o,14.95,n,17.9,.48,9.6,r),c(o,18.5,u,13,4.1,.7,a),c(o,18.5,u+t*.25,12.4,3.5,.45,i);for(let e=-2;e<=2;e++)l(o+e*1.5,7,u,1.4,4-.7*Math.abs(e),1.45,e%2?i:r),l(o+e*1.5,10.9-.7*Math.abs(e),u,.69,.89,.85,r)}for(let t=-10;t<=10;t++)c(t*2.2,25.65,e*12.42,1.38,1.18,.4,a);c(0,27,e*11.7,46,.8,.65,r)}c(0,22.4,0,48,.65,25.7,r),c(0,23.8,0,48.5,.46,26,a),c(0,24.7,0,49.6,.55,27.3,r),c(0,26.65,0,47.8,.45,25,r)}else{for(let e of[-1,1]){for(let t of[-15.6,-9.85,-3.72,3.72,9.85,15.6]){let n=e*4.12;s(new Xa(.82,1.08,12.8,12),r,t,6.4,n),c(t,.4,n,2.35,.8,2.35,a),c(t,12.75,n,2.3,.75,2.3,r),c(t,13.35,n,2.6,.45,2.6)}for(let t=-8;t<=8;t++)c(t*1.94,15,e*6.18,.9,1.48,.26,a);for(let t=0;t<5;t++)s(new Xa(.61,.79,10.5,8),r,e*(18+t*3.5),5,-4.7)}c(0,13.88,0,33.6,.56,12.7,r),c(0,16.3,0,34.6,.7,13.4,r),c(0,18.65,0,14,.95,10,r),c(0,19.35,0,9.5,.5,7.25,a);for(let e of[-2.7,-.9,.9,2.7]){l(e,21.05,.93,.65,.72,1.55),l(e,21.92,1.95,.47,1.12,.51),l(e,22.77,2.28,.39,.52,.76);for(let t of[-1,1])for(let n of[-.08,1.9])c(e+t*.36,20.25,n,.26,1.6,.3,o)}l(0,21.4,-1.8,.84,1.95,.84),l(0,23.6,-1.8,.48,.56,.48);for(let e of[-1,1])s(new Ja(2.4,.68,.27).rotateZ(e*.67),o,e,23,-2.05);c(-1.36,23.4,-1.6,.16,5,.16,o),l(-1.36,25.6,-1.6,.9,.3,.35)}let u=new $o({vertexColors:!0,roughness:.95});nv(u,!1);let d=new _a(dp(n),u);return d.name=e.kind,d.position.set(e.x,t,-e.y),d.rotation.y=e.angle,d.castShadow=d.receiveShadow=!0,d}var iy=250,ay=125,oy=36,sy=(e,t)=>e*8192+t,cy=e=>(Math.floor(e/ay)+.5)*ay,ly=class{model;layer;options;queue;get workerJobs(){return this.queue.completed}equipment;equipmentLevel=0;equipmentDirty=!1;group=new Kr;cells=[];jobs=[];active=new Set;markers=new Map;trackMarker(e,t){let n=e.position.y;this.markers.set(e,{base:n,radius:t}),this.lift(e,n,t)}forgetMarker(e){this.markers.delete(e)}lift(e,t,n){let r=e.position.x,i=-e.position.z,a=t;for(let e of this.active){if(Math.max(Math.abs(r-e.x),Math.abs(i-e.y))>100+n)continue;let{b:t,specs:o,boxes:s}=e.detail;if(this.showEquipment(e))for(let e of s){let t=Math.hypot(e.width,e.depth)/2;Math.hypot(r-e.x,i-e.y)<n+t&&(a=Math.max(a,e.elevation+e.height/2+Math.abs(Math.sin(e.pitch))*e.depth/2+.8))}if(!t)continue;let c=t.bounds;for(let e=0;e<t.count;e++){let s=4*e;if(r+n<c[s]||i+n<c[s+1]||r-n>c[s+2]||i-n>c[s+3])continue;let l=o[e].floors?o[e].roof?.rise??0:0;a=Math.max(a,t.buildingGround[e]-this.model.grid.min+t.tops[e]+l+.8)}}e.position.y=a}ranges;replaced;outlines=new Map;low=!1;near=!1;paintVersion=-1;lastX=1/0;lastY=1/0;pause=0;fallbackAt=performance.now()+1500;usedFallback=!1;pending=!1;bytes=0;get details(){return this.active.size}get batched(){return this.group.visible}constructor(e,t,n){this.model=e,this.layer=t,this.options=n,this.queue=new Zv(!!n?.worker);let{build:r,specs:i,mesh:a}=t,o=r.geometry.index.array;this.ranges=new Uint32Array(r.count+1),this.replaced=new Uint8Array(r.count);let s=new Map,c=new Map,l=new hi,u=new q,d=0;for(let e=0;e<i.length;e++){let t=i[e],l=t.whole??t.poly,[u,f,p,m]=zp(l.outer),h=(u+p)/2,g=(f+m)/2,_=sy(Math.floor(h/iy),Math.floor(g/iy)),v=s.get(_);if(!v){let e=new qi;for(let[t,n]of Object.entries(r.geometry.attributes))e.setAttribute(t,n);let t=new _a(e,a.material);t.castShadow=t.receiveShadow=!0,v={mesh:t,ids:[],dirty:!0},s.set(_,v),this.cells.push(v),this.group.add(t)}for(v.ids.push(e);d<o.length&&o[d]<r.starts[e+1];)d+=3;if(this.ranges[e+1]=d,!n||t.height>30||l.holes.length||l.outer.length>64||p-u>75||m-f>75||ey(l,n.monuments))continue;let y=sy(Math.floor(h/ay),Math.floor(g/ay)),b=c.get(y);b||c.set(y,b=new Map);let x=b.get(l);x?x.push(e):b.set(l,[e])}for(let t of this.cells){let n=0;l.makeEmpty();for(let i of t.ids){let t=4*i,a=r.bounds,o=r.buildingGround[i]-e.grid.min;l.expandByPoint(u.set(a[t],o-2,-a[t+3])),l.expandByPoint(u.set(a[t+2],o+r.tops[i],-a[t+1])),n+=this.ranges[i+1]-this.ranges[i]}t.mesh.geometry.boundingSphere=l.getBoundingSphere(new zi),t.mesh.geometry.setIndex(new Z(new Uint32Array(n),1)),this.refresh(t)}for(let e of c.values()){let t;for(let[n,r]of e)if(!(r.length>oy)){if(!t||t.ids.length+r.length>oy){let[e,r,i,a]=zp(n.outer),o=cy((e+i)/2),c=cy((r+a)/2);t={x:o,y:c,distance:1/0,ids:[],cell:s.get(sy(Math.floor(o/iy),Math.floor(c/iy)))},this.jobs.push(t)}t.ids.push(...r)}}for(let e of n?.input.outlines??[]){let[t,n,r,i]=zp(e.outer);for(let a=Math.floor((t-40)/ay);a<=Math.floor((r+40)/ay);a++)for(let t=Math.floor((n-40)/ay);t<=Math.floor((i+40)/ay);t++){let n=sy(a,t);if(!c.has(n))continue;let r=this.outlines.get(n);r?r.push(e):this.outlines.set(n,[e])}}this.group.visible=!1,this.group.name=`building cells`,e.group.add(this.group)}refresh(e){let t=e.mesh.geometry,n=this.layer.build.geometry.index.array,r=0;for(let i of e.ids){if(this.replaced[i])continue;let e=this.ranges[i],a=this.ranges[i+1];t.index.array.set(n.subarray(e,a),r),r+=a-e}t.index.needsUpdate=!0,t.setDrawRange(0,r),e.mesh.visible=r>0,e.dirty=!1}paint(e){let{b:t,specs:n}=e.detail;t&&U_(t,n,(e,t,n)=>this.model.buildingPaint(n.poly)??this.options.tint(e,t,n))}make(e,t,n){let{input:r,windows:i}=this.options,{build:a,specs:o,mesh:s}=this.layer,c=this.queue.get(e,()=>{let t=e.ids.map(e=>({...o[e]}));return{pieces:t,equipment:this.options.equipment,centre:r.proj.center,sights:r.sights,samples:Uv(t,r),outlines:this.outlines.get(sy(Math.floor(e.x/ay),Math.floor(e.y/ay))),elevations:Float32Array.from(e.ids,e=>a.buildingGround[e]),tops:Float32Array.from(e.ids,e=>a.tops[e]),min:this.model.grid.min}});if(c===void 0)return;if(!c){e.empty=!0;return}let l=c.indices.map(t=>e.ids[t]),u=l.map((e,t)=>({...o[e],roof:c.frames[t]})),d=c.buffers?M_(c.buffers):void 0;d&&i?.(d.geometry);let f=d?Object.values(d.geometry.attributes).reduce((e,t)=>e+t.array.byteLength,d.geometry.index.array.byteLength):0;if(e.cost=f,this.bytes+f-(n?.detail?.bytes??0)>t){d?.geometry.dispose();return}n&&this.release(n);let p=d&&new _a(d.geometry,s.material);e.detail={mesh:p,boxes:c.boxes,b:d,specs:u,ids:l,bytes:f},p&&(p.castShadow=p.receiveShadow=!0,this.paint(e),this.group.add(p));for(let e of l)this.replaced[e]=1;this.bytes+=f,this.active.add(e),e.cell.dirty=!0}release(e){let t=e.detail;t.mesh&&(this.group.remove(t.mesh),t.mesh.geometry.dispose()),this.bytes-=t.bytes;for(let e of t.ids)this.replaced[e]=0;this.active.delete(e),e.detail=void 0,e.cell.dirty=!0}update(e,t,n,r,i,a,o=!1,s=0){let c=a&&n<(this.near?440:365);if(this.near=c,this.layer.mesh.visible=!c,this.group.visible=c,this.pending=!1,!this.options)return;if(this.usedFallback&&this.options.input.mapped){this.queue.cancel();for(let e of this.active)this.release(e);for(let e of this.jobs)e.empty=!1,e.cost=void 0;this.usedFallback=!1}let l=r<(this.low?.83:.7),u=Math.max(s,+!!l);u!==this.equipmentLevel&&(this.equipmentDirty=!0),this.equipmentLevel=u;let d=c&&i&&n<240;if(l!==this.low||d&&Math.abs(this.lastX-e)+Math.abs(this.lastY-t)>12){this.low=l,this.lastX=e,this.lastY=t;for(let n of this.jobs){let r=this.showEquipment(n);n.distance=Math.hypot(n.x-e,n.y-t),n.detail?.boxes.length&&r!==this.showEquipment(n)&&(this.equipmentDirty=!0)}this.jobs.sort((e,t)=>e.distance-t.distance)}let f=this.layer.build.geometry.attributes.color.version,p=l?4:12,m=(l?2:6)*1024*1024-(this.options.equipment?27360:0),h=l?120:180;for(let e of this.active)!i||e.distance>h+50?this.release(e):this.paintVersion!==f&&this.paint(e);if(this.active.size>p||this.bytes>m){let e=[...this.active].sort((e,t)=>t.distance-e.distance);for(let t of e){if(this.active.size<=p&&this.bytes<=m)break;this.release(t)}}if(this.paintVersion=f,!(d||c&&i&&n<275&&this.active.size>0))for(let e of this.active)this.release(e);if(d&&!o){if(this.pause>0){this.pause--,this.pending=!0,this.flush();return}if(this.options.input.mapped===void 0){if(performance.now()<this.fallbackAt){this.pending=!0,this.flush();return}this.usedFallback=!0}let e=this.jobs.find(e=>!e.detail&&!e.empty&&e.distance<h&&this.bytes+(e.cost??0)<=m);if(e){let t;for(let e of this.active)(!t||e.distance>t.distance)&&(t=e);let n;if(t&&(this.active.size>=p||this.bytes>=m)){if(e.distance+18<t.distance)n=t;else{this.flush();return}}let r=performance.now();this.make(e,m,n),this.pending=!0,this.pause=Math.min(12,Math.floor((performance.now()-r)/2))}}this.flush()}showEquipment(e){return this.equipmentLevel===0||this.equipmentLevel===1&&e.distance<90}repack(){this.equipmentDirty=!1;let e=0,t=new Gr,n=new X;for(let r of this.active)if(this.showEquipment(r))for(let i of r.detail.boxes){if(!this.equipment){let e=new $o({roughness:.85});nv(e,!0),this.equipment=new ka(new Ja,e,360),this.equipment.receiveShadow=!0,this.group.add(this.equipment)}t.position.set(i.x,i.elevation,-i.y),t.rotation.set(i.pitch,i.yaw,0,`YXZ`),t.scale.set(i.width,i.height,i.depth),t.updateMatrix(),this.equipment.setMatrixAt(e,t.matrix),this.equipment.setColorAt(e++,n.setHex(i.colour))}let r=this.equipment;r&&(r.visible=e>0,r.count=e,r.instanceMatrix.needsUpdate=!0,r.instanceColor.needsUpdate=!0,e&&r.computeBoundingSphere())}get equipmentCount(){return this.equipment?.count??0}flush(){let e=!1;for(let t of this.cells)t.dirty&&(this.refresh(t),e=!0);if(e||this.equipmentDirty){this.options?.equipment&&this.repack();for(let[e,t]of this.markers)this.lift(e,t.base,t.radius)}}dispose(){this.queue.dispose(),this.equipment?.geometry.dispose(),this.equipment?.material.dispose(),this.equipment?.dispose(),this.equipment=void 0,this.markers.clear();for(let e of this.active)this.release(e);this.model.group.remove(this.group),this.layer.mesh.visible=!0;for(let e of this.cells)e.mesh.geometry.attributes={},e.mesh.geometry.dispose()}},uy=1,dy=[`flat`,`gabled`,`hipped`,`pyramidal`,`other`],fy=2**17,py=e=>e/fy*360-180,my=e=>Math.atan(Math.sinh(Math.PI*(1-2*e/fy)))*180/Math.PI;function hy(e){let t=e;if(t.length<24||t[0]!==82||t[1]!==83||t[2]!==83)throw Error(`not a roof shapes file`);if(t[3]!==uy)throw Error(`roof shapes file of version ${t[3]}`);if(t[4]!==17)throw Error(`roof shapes at zoom ${t[4]}`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength),r=n.getInt8(5),i=n.getInt16(6,!0),a=n.getUint32(8,!0),o=n.getUint32(12,!0),s=n.getUint16(16,!0),c=n.getUint32(20,!0),l=24,u=()=>{let e=0,n=1;for(;;){if(l>=t.length)throw Error(`roof shapes file cut short`);let r=t[l++];if(e+=(r&127)*n,r<128)return e;n*=128}},d=new Map,f=0;for(let e=0;e<c;e++){f+=u();let e=a+f%s,n=o+Math.floor(f/s),r={n:u(),pitched:u(),hipped:u(),points:[]},i=u();if(l+i*5>t.length)throw Error(`roof shapes file cut short`);for(let a=0;a<i;a++){let i=(t[l]|t[l+1]<<8)/65535,a=(t[l+2]|t[l+3]<<8)/65535;r.points.push({lon:py(e+i),lat:my(n+a),shape:dy[t[l+4]]??`other`}),l+=5}d.set(n*fy+e,r)}if(l!==t.length)throw Error(`roof shapes file of the wrong length`);return{square:`${r},${i}`,at:(e,t)=>d.get(t*fy+e)??null}}function gy(e){let t=new Map,n=(n,r)=>{let i=`${n},${r}`,a=t.get(i);if(a!==void 0)return a;a=null;for(let t of e){let e=t.at(n,r);e&&(a=a?{n:a.n+e.n,pitched:a.pitched+e.pitched,hipped:a.hipped+e.hipped,points:[...a.points,...e.points]}:e)}return t.set(i,a),a},r=e=>((e+180)%360+360)%360-180;return{within(e,t,i,a){let o=[];for(let s=Hg(a);s<=Hg(t);s++)for(let c=Vg(r(e));c<=Vg(r(i));c++)for(let r of n(c,s)?.points??[])r.lon>=e&&r.lon<=i&&r.lat>=t&&r.lat<=a&&o.push(r);return o},square(e,t){let i=Vg(r(e)),a=Hg(t),o=n(i,a),s=o?.n??0,c=o?.pitched??0,l=o?.hipped??0;if(s<6)for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){if(!t&&!e)continue;let r=n(i+t,a+e);r&&(s+=r.n/2,c+=r.pitched/2,l+=r.hipped/2)}return s>0?{n:s,pitched:c,hipped:l}:null}}}var _y=()=>`./roofs/`,vy=null,yy=new Map,by=`roofs:shapes`,xy=432e5;function Sy(e){if(!e)return null;try{let t=JSON.parse(e);return t?.format===uy&&t.squares&&typeof t.squares==`object`?t:null}catch{return null}}async function Cy(){let e=Sy(await mg(by,xy));if(e)return e;let t=typeof AbortController>`u`?null:new AbortController,n=t?setTimeout(()=>t.abort(),e_):null,r=null;try{let e=await fetch(`${_y()}shapes.json`,{cache:`no-cache`,signal:t?.signal});e.ok&&!(e.headers.get(`content-type`)??``).includes(`html`)&&(r=await e.text())}catch{r=null}finally{n!==null&&clearTimeout(n)}let i=Sy(r);return i?(hg(by,r),i):Sy(await mg(by,1/0))}function wy(e,t){let n=yy.get(e);return n||(n=(async()=>{try{let n=await g(`${_y()}${t.file}${t.sha?`?v=${t.sha}`:``}`);if(!n.ok)return null;let r=hy(new Uint8Array(await n.arrayBuffer()));return r.square===e?r:null}catch{return null}})(),yy.set(e,n)),n}async function Ty(e,t){if(!Rg())return null;try{if((new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`noroofs`))return null}catch{}let n=await(vy??=Cy());if(!n)return null;let r=Jg(e,t/2+500).filter(e=>Object.prototype.hasOwnProperty.call(n.squares,e)),i=(await Promise.all(r.map(e=>wy(e,n.squares[e])))).filter(e=>e!==null);return i.length?gy(i):null}function Ey(e){for(let t=1;t<=12;t++)if(Math.abs(e-Math.ceil(t*3.66-1e-9))<.01)return!0;return!1}function Dy(e){if(!e)return null;let t=e.split(`;`)[0].trim().replace(`,`,`.`),n=/^(\d+(?:\.\d+)?)\s*'\s*(?:(\d+(?:\.\d+)?)\s*")?$/.exec(t);if(n)return Number(n[1])*.3048+(n[2]?Number(n[2])*.0254:0);let r=/^(-?\d+(?:\.\d+)?)\s*(m|meters?|metres?|ft|feet)?$/i.exec(t);if(!r)return null;let i=Number(r[1]);if(!Number.isFinite(i))return null;let a=(r[2]??`m`).toLowerCase();return a===`ft`||a===`feet`?i*.3048:i}function Oy(e){if(!e)return null;let t=Number(e.split(`;`)[0].trim().replace(`,`,`.`));return Number.isFinite(t)&&t>=0?t:null}var ky=new Set([`garage`,`garages`,`shed`,`carport`,`hut`,`kiosk`,`roof`,`cabin`,`container`,`toilets`,`bunker`,`ruins`,`greenhouse`,`transformer_tower`,`service`]),Ay=new Set([`house`,`detached`,`semidetached_house`,`bungalow`,`terrace`,`farm`,`static_caravan`,`houseboat`]),jy=new Set([`church`,`cathedral`,`chapel`,`mosque`,`synagogue`,`temple`]),My=new Set([`apartments`,`commercial`,`office`,`hotel`,`hospital`,`university`,`dormitory`,`public`,`government`,`civic`,`college`,`school`]),Ny=new Set([`industrial`,`warehouse`,`retail`,`supermarket`,`manufacture`,`hangar`,`parking`,`sports_hall`,`train_station`,`barn`,`farm_auxiliary`,`stable`]);function Py(e){let t=e??`yes`;return ky.has(t)?3:Ay.has(t)?7.5:jy.has(t)?18:My.has(t)?15:Ny.has(t)?8:9}function Fy(e){return ky.has(e??``)}function Iy(e){let t=Oy(e[`building:min_level`]),n=Dy(e.min_height)??(t==null?0:t*3),r=Dy(e.height)??Dy(e[`building:height`]);if(r!=null&&r>0)return{height:Math.max(r,n+.5),minHeight:n,source:`height`};let i=Oy(e[`building:levels`]);if(i!=null&&i>0){let t=Oy(e[`roof:levels`])??0,r=i*3+t*3*.5;return{height:Math.max(r,n+.5),minHeight:n,source:`levels`}}return null}function Ly(e){let t=e.slice().sort((e,t)=>e-t),n=t.length>>1;return t.length%2?t[n]:(t[n-1]+t[n])/2}function Ry(e,t=250,n=5){let r=e.map(e=>Iy(e.tags)),i=new Map,a=[],o=(e,n)=>`${Math.floor(e/t)},${Math.floor(n/t)}`;e.forEach((e,t)=>{let n=r[t];if(!n||Fy(e.tags.building??e.tags[`building:part`]))return;let s=o(e.cx,e.cy),c=i.get(s);c||i.set(s,c=[]),c.push(n.height),a.push(n.height)});let s=a.length>=n?Ly(a):null,c=new Map;return e.map((e,a)=>{let o=r[a];if(o)return o;let l=e.tags.building??e.tags[`building:part`],u=Oy(e.tags[`building:min_level`]),d=Dy(e.tags.min_height)??(u==null?0:u*3);if(Fy(l))return{height:Math.max(Py(l),d+.5),minHeight:d,source:`default`};let f=Math.floor(e.cx/t),p=Math.floor(e.cy/t),m=`${f},${p}`,h=c.get(m);if(h===void 0){let e=[];for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)e.push(...i.get(`${f+t},${p+n}`)??[]);h=e.length>=n?Ly(e):null,c.set(m,h)}let g=h??s;return g==null?{height:Math.max(Py(l),d+.5),minHeight:d,source:`default`}:{height:Math.max(g,d+.5),minHeight:d,source:`median`}})}function zy(e){return e===`median`||e==="default"}var By=e=>Math.max(e*1.5,e+15);function Vy(e,t,n,r,i){let a=e.sizeM/2,o=(e,t)=>Math.abs(e)<=a&&Math.abs(t)<=a,s=[],c=[];for(let a of[r,(r+i)/2,i])for(let r=0;r<12;r++){let i=r*Math.PI/12,l=Math.cos(i)*a,u=Math.sin(i)*a,d=o(t+l,n+u),f=o(t-l,n-u);d&&f&&s.push((_h(e,t+l,n+u)+_h(e,t-l,n-u))/2),d&&c.push(_h(e,t+l,n+u)),f&&c.push(_h(e,t-l,n-u))}let l=s.length>=8?s:c;return l.length<6?NaN:(l.sort((e,t)=>e-t),l[Math.floor(l.length*.25)])}function Hy(e,t,n,r,i,a){let o=e.sizeM/2,s=(e,t)=>Math.abs(e)<=o&&Math.abs(t)<=o,c=(r,i,[a,o])=>{let c=1/0;for(let l=0;l<=4;l++){let u=a+(o-a)*l/4,d=t+r*u,f=n+i*u;if(!s(d,f))return NaN;c=Math.min(c,_h(e,d,f))}return c},l=0,u=0;for(let e=0;e<24;e++){let t=e*Math.PI/12,n=c(Math.cos(t),Math.sin(t),r),o=c(Math.cos(t),Math.sin(t),i);Number.isNaN(n)||Number.isNaN(o)||(l++,n-o>a&&u++)}return l<8?null:u>=l*.75}function Uy(e,t){let n=t.outer,r=Math.abs(Np(n))-t.holes.reduce((e,t)=>e+Math.abs(Np(t)),0);if(n.length<3)return null;let{n:i,sizeM:a,elev:o}=e,s=a/(i-1),c=a/2,l=1/0,u=1/0,d=-1/0,f=-1/0;for(let[e,t]of n)l=Math.min(l,e),u=Math.min(u,t),d=Math.max(d,e),f=Math.max(f,t);if(d<-c||l>c||f<-c||u>c)return null;let p=0,m=0;for(let e=Math.max(0,Math.ceil((u+c)/s));e<=Math.min(i-1,Math.floor((f+c)/s));e++)for(let t=Math.max(0,Math.ceil((l+c)/s));t<=Math.min(i-1,Math.floor((d+c)/s));t++)Bp([-c+t*s,-c+e*s],n)&&(p+=o[e*i+t],m++);let h=(l+d)/2,g=(u+f)/2,_=m?p/m:_h(e,h,g),v=Math.sqrt(Math.max(r,1)/Math.PI),y=Vy(e,h,g,v+25,v+45);if(Number.isNaN(y))return null;let b=_-y;return{bump:b,near:y,hill:Hy(e,h,g,[v+25,v+45],[v+90,v+130],Math.max(3,.3*b))??!0,area:r}}var Wy=(e,t)=>e.bump>t&&e.bump<=(e.known?By(e.height):250)&&!e.hill;function Gy(e,t){let n=1/0;for(let r=0,i=t.length-1;r<t.length;i=r++){let[a,o]=t[i],[s,c]=t[r],l=s-a,u=c-o,d=l*l+u*u,f=d>0?Math.max(0,Math.min(1,((e[0]-a)*l+(e[1]-o)*u)/d)):0;n=Math.min(n,Math.hypot(e[0]-(a+f*l),e[1]-(o+f*u)))}return n}function Ky(e,t){let{n,sizeM:r,elev:i}=e,a=r/(n-1),o=r/2,s=[],c=new Map,l=e=>{let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let[a,o]of e.outer)t=Math.min(t,a),n=Math.min(n,o),r=Math.max(r,a),i=Math.max(i,o);return[(t+r)/2,(n+i)/2]};for(let e of t){let[t,n]=l(e.poly),r=`${Math.floor(t/100)},${Math.floor(n/100)}`,i=c.get(r)??[];i.push({x:t,y:n,height:e.height}),c.set(r,i)}let u=(e,t,n)=>{let r=0;for(let i=Math.floor((e-n)/100);i<=Math.floor((e+n)/100);i++)for(let a=Math.floor((t-n)/100);a<=Math.floor((t+n)/100);a++)for(let o of c.get(`${i},${a}`)??[])Math.hypot(o.x-e,o.y-t)<=n&&(r=Math.max(r,o.height));return r};for(let[n,r]of t.entries()){let t=Uy(e,r.poly);if(!t||t.area<800)continue;let i=r.poly.outer,a=1/0,o=1/0,c=-1/0,l=-1/0;for(let[e,t]of i)a=Math.min(a,e),o=Math.min(o,t),c=Math.max(c,e),l=Math.max(l,t);let d=Math.sqrt(t.area/Math.PI),f=Math.max(r.height,u((a+c)/2,(o+l)/2,d+60));s.push({index:n,known:r.heightKnown!==!1,ring:i,poly:r.poly,bbox:[a,o,c,l],ref:t.near,bump:t.bump,height:f,hill:t.hill})}let d=s.filter(e=>Wy(e,3)).length,f={large:s.length,bumped:d,applied:!1,lowered:0,maxDrop:0,remaining:d,heights:new Map};if(d<5||d<s.length*.15)return f;f.applied=!0;let p=Math.max(a*1.5,20);for(let e of s){if(!Wy(e,1))continue;let r=t[e.index].height;!e.known&&e.bump>=3&&e.bump>r&&f.heights.set(e.index,Math.round(e.bump*10)/10);let[s,c,l,u]=e.bbox;for(let t=Math.max(0,Math.ceil((c-p+o)/a));t<=Math.min(n-1,Math.floor((u+p+o)/a));t++)for(let r=Math.max(0,Math.ceil((s-p+o)/a));r<=Math.min(n-1,Math.floor((l+p+o)/a));r++){let s=[-o+r*a,-o+t*a],c=t*n+r,l=i[c];if(l<=e.ref)continue;let u=Bp(s,e.ring)?0:Gy(s,e.ring);if(u>=p)continue;let d=e.ref+(l-e.ref)*(u/p);d<l&&(f.maxDrop=Math.max(f.maxDrop,l-d),i[c]=d,f.lowered++)}}let m=-1/0;for(let e of i)m=Math.max(m,e);return e.max=m,f.remaining=s.filter(t=>{let n=Uy(e,t.poly);return!!n&&Wy({...t,bump:n.bump,hill:n.hill},3)}).length,f}function qy(){return{uEx:{value:1},uMinElev:{value:0},uInterval:{value:10},uContourColor:{value:new X(`#6f6559`)}}}function Jy(e,t,n){let r=`elev-${n.majorOnly?`m`:``}`;e.customProgramCacheKey=()=>r,e.onBeforeCompile=e=>{Object.assign(e.uniforms,t,{uContour:n.contour}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
uniform float uEx;
uniform float uMinElev;
varying float vElev;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vElev = transformed.y / uEx + uMinElev;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uInterval;
uniform float uContour;
uniform vec3 uContourColor;
varying float vElev;`).replace(`#include <color_fragment>`,`#include <color_fragment>
if (uContour > 0.0) {
  float f = vElev / uInterval;
  float fw = max(fwidth(f), 1e-5);
  float d = abs(fract(f + 0.5) - 0.5);
  float k = floor(f + 0.5);
  float major = 1.0 - step(0.5, mod(k, 5.0));
  float halfW = mix(0.55, 1.0, major);
  float line = 1.0 - smoothstep(halfW * fw, (halfW + 1.0) * fw, d);
  ${n.majorOnly?`line *= major;`:``}
  diffuseColor.rgb = mix(diffuseColor.rgb, uContourColor, line * mix(0.42, 0.78, major) * uContour);
}`)}}function Yy(e){e.customProgramCacheKey=()=>`bldg-ao-ridge-snow`,e.onBeforeCompile=e=>{Object.assign(e.uniforms,tv()),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nattribute float aHag;\nvarying float vHag;\nattribute vec4 aRidge;\nvarying vec4 vRidge;\nvarying vec2 vRoofXZ;\n${J_}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\nvHag = aHag;\nvRidge = aRidge;\nvRoofXZ = position.xz;\n${Y_(!1)}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying float vHag;\nvarying vec4 vRidge;\nvarying vec2 vRoofXZ;\n${Q_}`).replace(`#include <color_fragment>`,`#include <color_fragment>\ndiffuseColor.rgb *= mix(0.66, 1.0, smoothstep(0.0, 7.0, vHag));\n${$_()}\nif (dot(vRidge.xy, vRidge.xy) > 0.5 && dot(vRoofXZ - vRidge.zw, vRidge.xy) < 0.0) diffuseColor.rgb *= 0.72;`)}}function Xy(e,t,n){let{n:r,sizeM:i}=e,a=i/(r-1),o=i/2,s=new Uint8Array(r*r);if(n)for(let e=0;e<r;e++)for(let t=0;t<r;t++)n(-o+t*a,-o+e*a)&&(s[e*r+t]=1);for(let e of t){let t=1/0,n=1/0,i=-1/0,c=-1/0;for(let[r,a]of e.outer)t=Math.min(t,r),n=Math.min(n,a),i=Math.max(i,r),c=Math.max(c,a);for(let l=Math.max(0,Math.ceil((n+o)/a));l<=Math.min(r-1,Math.floor((c+o)/a));l++)for(let n=Math.max(0,Math.ceil((t+o)/a));n<=Math.min(r-1,Math.floor((i+o)/a));n++){let t=[-o+n*a,-o+l*a];Bp(t,e.outer)&&!e.holes.some(e=>Bp(t,e))&&(s[l*r+n]=1)}}return s}var Zy=(e,t)=>Xy(e,t),Qy=class{grid;uniforms;group=new Kr;surface;walls;base;plinth;wallTopIndex;ex=1;constructor(e,t,n,r){this.grid=e,this.uniforms=n;let{n:i,sizeM:a}=e;this.plinth=Math.max(a*.025,20);let o=new Float32Array(i*i*3),s=new Float32Array(i*i*2),c=a/2,l=a/(i-1);for(let e=0;e<i;e++)for(let t=0;t<i;t++){let n=e*i+t;o[n*3]=-c+t*l,o[n*3+2]=c-e*l,s[n*2]=t/(i-1),s[n*2+1]=e/(i-1)}let u=new Uint32Array((i-1)*(i-1)*6),d=0;for(let e=0;e<i-1;e++)for(let t=0;t<i-1;t++){let n=e*i+t,r=n+1,a=n+i,o=a+1;u[d++]=n,u[d++]=r,u[d++]=a,u[d++]=r,u[d++]=o,u[d++]=a}let f=new qi;f.setAttribute(`position`,new Z(o,3)),f.setAttribute(`uv`,new Z(s,2)),f.setIndex(new Z(u,1));let p=new $o({map:t,roughness:.96,metalness:0});Jy(p,n,{contour:r}),this.surface=new _a(f,p),this.surface.castShadow=!0,this.surface.receiveShadow=!0;let m=[{cells:$y(i).map(e=>e),normal:[0,0,1]},{cells:$y(i).map(e=>(i-1)*i+e),normal:[0,0,-1]},{cells:$y(i).map(e=>e*i),normal:[-1,0,0]},{cells:$y(i).map(e=>e*i+i-1),normal:[1,0,0]}],h=m.length*(i-1),g=new Float32Array(h*4*3),_=new Float32Array(h*4*3),v=new Uint32Array(h*6);this.wallTopIndex=new Uint32Array(h*4).fill(4294967295);let y=0,b=0;for(let e of m)for(let t=0;t<i-1;t++){let n=e.cells[t],r=e.cells[t+1],i=o[n*3],a=o[n*3+2],s=o[r*3],c=o[r*3+2],l=[[i,0,a,n],[s,0,c,r],[s,-this.plinth,c,-1],[i,-this.plinth,a,-1]],u=y;for(let[t,n,r,i]of l)g[y*3]=t,g[y*3+1]=n,g[y*3+2]=r,_.set(e.normal,y*3),i>=0&&(this.wallTopIndex[y]=i),y++;let d=s-i;(c-a)*this.plinth*e.normal[0]-d*this.plinth*e.normal[2]>0?v.set([u,u+1,u+3,u+1,u+2,u+3],b):v.set([u,u+3,u+1,u+1,u+3,u+2],b),b+=6}let x=new qi;x.setAttribute(`position`,new Z(g,3)),x.setAttribute(`normal`,new Z(_,3)),x.setIndex(new Z(v,1));let S=new $o({color:`#c2b49e`,roughness:1,metalness:0});Jy(S,n,{contour:{value:.55}}),this.walls=new _a(x,S),this.walls.castShadow=!0,this.walls.receiveShadow=!0;let C=new qi,w=-this.plinth;C.setAttribute(`position`,new Z(new Float32Array([-c,w,-c,c,w,-c,c,w,c,-c,w,c]),3)),C.setAttribute(`normal`,new Z(new Float32Array([0,-1,0,0,-1,0,0,-1,0,0,-1,0]),3)),C.setIndex([0,1,2,0,2,3]),this.base=new _a(C,new $o({color:`#8c7f6c`,roughness:1})),this.group.add(this.surface,this.walls,this.base),this.setExaggeration(1)}y(e){return(e-this.grid.min)*this.ex}get exaggeration(){return this.ex}setExaggeration(e){this.ex=e,this.uniforms.uEx.value=e,this.uniforms.uMinElev.value=this.grid.min;let{elev:t,min:n}=this.grid,r=this.surface.geometry.getAttribute(`position`),i=r.array;for(let r=0;r<t.length;r++)i[r*3+1]=(t[r]-n)*e;r.needsUpdate=!0,this.surface.geometry.computeVertexNormals(),this.surface.geometry.computeBoundingSphere(),this.surface.geometry.computeBoundingBox();let a=this.walls.geometry.getAttribute(`position`),o=a.array;for(let r=0;r<this.wallTopIndex.length;r++){let i=this.wallTopIndex[r];i!==4294967295&&(o[r*3+1]=(t[i]-n)*e)}a.needsUpdate=!0,this.walls.geometry.computeBoundingSphere()}dispose(){for(let e of[this.surface,this.walls,this.base])e.geometry.dispose(),e.material.dispose()}};function $y(e){return Array.from({length:e},(e,t)=>t)}var eb=new Set([`river`,`canal`,`stream`]),tb=40,nb=class{grid;group=new Kr;onBuildings=null;uniforms=qy();contour={value:0};terrain;overlay;buildings=null;specs=[];get buildingLayer(){return this.buildings&&{...this.buildings,specs:this.specs}}buildingPaint(e){return this.painted.get(e)}roofBumps=null;features=null;sea=null;pin;accent;pinAt=[0,0];pinned=[];markPinned=!1;style=`white`;seaFraction=0;layers={roads:!0,water:!0,green:!0};overlays=[];tint=null;constructor(e,t,n){this.grid=e,this.overlay=new Op(t),this.overlay.draw(null,e.sizeM,this.layers),this.terrain=new Qy(e,this.overlay.texture,this.uniforms,this.contour),this.uniforms.uInterval.value=wh(e.max-e.min),this.accent=new X(n),this.pin=rb(e.sizeM,n),this.group.add(this.terrain.group,this.pin),this.placePin()}get sizeM(){return this.grid.sizeM}get exaggeration(){return this.terrain.exaggeration}elevationAt(e,t){return _h(this.grid,e,t)}get featureSet(){return this.features}groundY(e,t){return this.terrain.y(_h(this.grid,e,t))}addOverlay(e){this.overlays.push(e),e.object&&this.group.add(e.object),e.place?.(this),e.paint&&this.repaint()}removeOverlay(e,t=!0){let n=this.overlays.indexOf(e);n<0||(this.overlays.splice(n,1),e.object&&this.group.remove(e.object),e.dispose?.(),t&&e.paint&&this.repaint())}repaint(){let e=[...this.overlays].sort((e,t)=>(e.order??0)-(t.order??0));this.overlay.painters=e.flatMap(e=>e.paint?[e.paint]:[]),this.overlay.draw(this.features,this.grid.sizeM,this.layers)}showPin(e){this.pin.visible=e}centerY(){return this.terrain.y(_h(this.grid,0,0))}setBuildings(e){let t=e.map(e=>Vp(e.poly.outer)),n=Ry(e.map((e,n)=>({tags:e.tags,cx:t[n][0],cy:t[n][1]})));this.setBuildingSpecs(e.map((e,t)=>({poly:e.poly,height:n[t].height,minHeight:n[t].minHeight,estimated:zy(n[t].source),heightKnown:!zy(n[t].source)})))}setBuildingSpecs(e){this.clearBuildings(),this.roofBumps=Ky(this.grid,e);let t=this.roofBumps.heights,n=t.size?e.map((e,n)=>t.has(n)?{...e,height:Math.max(t.get(n),e.minHeight+.5),floors:void 0}:e):e;this.roofBumps.lowered&&(this.uniforms.uInterval.value=wh(this.grid.max-this.grid.min),this.setExaggeration(this.exaggeration));let r=A_(n,e=>{let t=1/0;for(let[n,r]of e.outer)t=Math.min(t,_h(this.grid,n,r));return t},this.grid.min,this.exaggeration);this.specs=n;let i=new $o({vertexColors:!0,roughness:.82,metalness:0});Yy(i);let a=new _a(r.geometry,i);a.castShadow=!0,a.receiveShadow=!0,this.onBuildings?.(a),this.buildings={build:r,mesh:a},this.group.add(a),this.refreshPin()}setPin(e,t,n=!0){let r=this.grid.sizeM/2;this.pinAt=[Yn.clamp(e,-r,r),Yn.clamp(t,-r,r)],this.markPinned=n,this.refreshPin()}pinInfo(){return{e:this.pinAt[0],n:this.pinAt[1],buildings:this.pinned.length,marked:this.markPinned&&this.pinned.length>0,visible:this.pin.visible}}printWater(){let e=(this.features?.areas??[]).filter(e=>e.kind===`water`).flatMap(e=>e.polys),t=this.sea;if(!e.length&&!t)return null;let n=Xy(this.grid,e,t?(e,n)=>em(t,e,n):void 0);return n.some(e=>e===1)?n:null}printGreen(){let e=(this.features?.areas??[]).filter(e=>e.kind===`green`||e.kind===`forest`).flatMap(e=>e.polys);if(!e.length)return null;let t=Zy(this.grid,e),n=this.printWater();if(n)for(let e=0;e<t.length;e++)n[e]&&(t[e]=0);return t.some(e=>e===1)?t:null}printRoads(){return(this.features?.lines??[]).filter(e=>!eb.has(e.kind)).map(e=>({pts:e.pts,widthM:e.widthM,bridge:e.bridge}))}printBuildings(){let e=this.buildings?.build;return e?this.specs.map((t,n)=>({poly:t.poly,top:(e.buildingGround[n]-this.grid.min)*this.exaggeration+t.height})):[]}pick(e){let t=[this.terrain.surface];this.buildings&&t.push(this.buildings.mesh);let n=e.intersectObjects(t,!1)[0];if(!n)return null;let r=[n.point.x,-n.point.z],i=this.grid.sizeM/2;if(Math.abs(r[0])>i||Math.abs(r[1])>i)return null;if(this.buildings&&n.object===this.buildings.mesh&&n.face){let[e,t]=this.spotIn(N_(this.buildings.build,n.face.a),r,n.face.normal);return{e,n:t,building:!0}}return{e:r[0],n:r[1],building:!1}}spotIn(e,t,n){let{outer:r,holes:i}=this.specs[e].poly,a=e=>Bp(e,r)&&!i.some(t=>Bp(e,t)),o=this.buildings.build.bounds,s=e*4;if(o[s+2]-o[s]<=tb&&o[s+3]-o[s+1]<=tb){let e=Vp(r);if(a(e))return e}let c=[t[0]-n.x*.75,t[1]+n.z*.75];return a(c)?c:t}refreshPin(){this.pinned=this.buildings?P_(this.buildings.build,this.specs,this.pinAt):[],this.paint(),this.placePin()}paint(){this.buildings&&(V_(this.buildings.build,this.style),this.tint&&U_(this.buildings.build,this.specs,this.tint),this.painted.size&&this.specs.forEach((e,t)=>{let n=this.painted.get(e.poly);n&&H_(this.buildings.build,[t],n)}),this.markPinned&&this.pinned.length&&H_(this.buildings.build,this.pinned,this.accent))}painted=new Map;paintBuilding(e,t){t?this.painted.set(e,new X(t)):this.painted.delete(e),this.paint()}setFeatures(e){this.features=e;let t=e.sea?.length?this.checkSea(nm(e.sea,this.grid.sizeM,1024)):this.seaFromCoastlines(e.coastlines);this.overlay.setSea(t),this.sea=t,t&&(this.seaFraction=tm(t),this.flattenSea(t)),this.overlay.draw(e,this.grid.sizeM,this.layers)}setExaggeration(e){this.terrain.setExaggeration(e),this.buildings&&I_(this.buildings.build,e,this.grid.min),this.placePin();for(let e of this.overlays)e.place?.(this)}seaFromCoastlines(e){return e.length?this.checkSea($p(e,this.grid.sizeM,1024)):null}checkSea(e){if(!e)return null;let{n:t,sizeM:n,elev:r}=this.grid,i=n/(t-1),a=n/2,o=[];for(let n=0;n<t;n+=2)for(let s=0;s<t;s+=2)em(e,-a+s*i,-a+n*i)&&o.push(r[n*t+s]);return o.length===0?null:(o.sort((e,t)=>e-t),o[o.length>>1]<=3?e:null)}flattenSea(e){let t=this.grid,n=t.sizeM/(t.n-1),r=t.sizeM/2,i=1/0,a=-1/0;for(let o=0;o<t.n;o++)for(let s=0;s<t.n;s++){let c=o*t.n+s;em(e,-r+s*n,-r+o*n)&&(t.elev[c]=0),i=Math.min(i,t.elev[c]),a=Math.max(a,t.elev[c])}t.min=i,t.max=a,this.uniforms.uInterval.value=wh(a-i),this.setExaggeration(this.exaggeration)}setBuildingTint(e){this.tint=e,this.paint()}get tinted(){return this.tint!==null}setStyle(e){this.style=e,this.paint()}setLayers(e){this.layers={...e},this.overlay.draw(this.features,this.grid.sizeM,this.layers)}setContours(e){this.contour.value=+!!e}inspect(){let e=this.buildings?.build;if(!e)return null;let t=e.geometry.getAttribute(`position`),n=this.specs.map((n,r)=>{let i=Math.abs(Np(n.poly.outer))-n.poly.holes.reduce((e,t)=>e+Math.abs(Np(t)),0),[a,o,s,c]=e.bounds.subarray(r*4,r*4+4),l=0,u=-1/0;for(let n=e.starts[r];n<e.starts[r+1];n++){let e=t.getX(n),r=-t.getZ(n);(e<a-1||e>s+1||r<o-1||r>c+1)&&l++,u=Math.max(u,t.getY(n))}let d=e=>Math.round(e*10)/10;return{i:r,height:d(n.height),minHeight:d(n.minHeight),estimated:n.estimated,area:d(i),width:d(s-a),depth:d(c-o),points:n.poly.outer.length,holes:n.poly.holes.length,e:d((a+s)/2),n:d((o+c)/2),ground:d(e.buildingGround[r]),stray:l,yMax:d(u)}}),r=[0,5,10,20,40,80,150,300,1e9],i=r.slice(0,-1).map((e,t)=>({from:e,to:r[t+1],count:n.filter(n=>n.height>=e&&n.height<r[t+1]).length})),a=e=>[...n].sort((t,n)=>e(n)-e(t)).slice(0,15),o=n.filter(e=>e.area>1500).flatMap(e=>{let t=Uy(this.grid,this.specs[e.i].poly);return t?[{height:e.height,area:e.area,e:e.e,n:e.n,bump:Math.round(t.bump*10)/10,hill:t.hill}]:[]}).sort((e,t)=>t.bump-e.bump),s=e=>e.length?[...e].sort((e,t)=>e-t)[e.length>>1]:0;return{roofBumps:this.roofBumps&&{...this.roofBumps,heights:this.roofBumps.heights.size},groundBumps:{large:o.length,over3m:o.filter(e=>e.bump>3).length,over8m:o.filter(e=>e.bump>8).length,over15m:o.filter(e=>e.bump>15).length,median:s(o.map(e=>e.bump)),top:o.slice(0,8)},count:n.length,estimated:n.filter(e=>e.estimated).length,histogram:i,tallest:a(e=>e.height),slender:a(e=>e.height/Math.sqrt(Math.max(e.area,.01))),tiny:n.filter(e=>e.area<4).length,strayBuildings:n.filter(e=>e.stray>0).length,strayExamples:n.filter(e=>e.stray>0).slice(0,10),vertexYMax:Math.max(...n.map(e=>e.yMax))}}stats(){let e=this.buildings?.build;return{minElev:this.grid.min,maxElev:this.grid.max,buildings:e?.count??0,tallest:e?.maxHeight??0,estimatedShare:e&&e.count?e.estimatedCount/e.count:0,contourInterval:this.uniforms.uInterval.value,seaShare:this.seaFraction,triangles:e?.triangles??0,roofTriangles:e?.roofTriangles??0,pitched:e?e.pitched.reduce((e,t)=>e+t,0):0}}get hasBuildings(){return!!this.buildings}placePin(){let[e,t]=this.pinAt,n=this.terrain.y(_h(this.grid,e,t)),r=n,i=this.buildings?.build;if(i)for(let e of this.pinned)r=Math.max(r,(i.buildingGround[e]-this.grid.min)*this.exaggeration+this.specs[e].height);let a=Math.max(this.grid.sizeM*.04,r-n+this.grid.sizeM*.02);this.pin.position.set(e,n,-t);let[o,s]=this.pin.children;o.scale.set(1,a,1),o.position.y=a/2,s.position.y=a}clearBuildings(){this.buildings&&(this.group.remove(this.buildings.mesh),this.buildings.mesh.geometry.dispose(),this.buildings.mesh.material.dispose(),this.buildings=null,this.specs=[],this.pinned=[])}dispose(){for(let e of this.overlays.splice(0))e.dispose?.();this.clearBuildings(),this.terrain.dispose(),this.overlay.dispose();for(let e of this.pin.children)e.geometry.dispose(),e.material.dispose()}};function rb(e,t){let n=new Kr,r=new X(t),i=new $o({color:r,emissive:r,emissiveIntensity:.25,roughness:.5}),a=e*.0011,o=new _a(new Xa(a,a,1,10),i),s=new _a(new Vo(e*.0065,24,16),i.clone());return o.castShadow=!0,s.castShadow=!0,n.add(o,s),n.name=`pin`,n}var ib=24,ab=2.6,ob=class{ax;ay;bx;by;cells=new Map;polyCells=new Map;polys=[];tall=new Map;posts=[];postCells=new Map;constructor(e){let t=[],n=[],r=[],i=[];for(let a of e){if(a.minHeight>ab)continue;let e=this.polys.length;this.polys.push(a.poly);let o=1/0,s=1/0,c=-1/0,l=-1/0;for(let e of[a.poly.outer,...a.poly.holes])for(let a=0;a<e.length;a++){let u=e[a],d=e[(a+1)%e.length],f=t.length;t.push(u[0]),n.push(u[1]),r.push(d[0]),i.push(d[1]),cb(this.cells,Math.min(u[0],d[0]),Math.min(u[1],d[1]),Math.max(u[0],d[0]),Math.max(u[1],d[1]),f),o=Math.min(o,u[0]),s=Math.min(s,u[1]),c=Math.max(c,u[0]),l=Math.max(l,u[1])}cb(this.polyCells,o,s,c,l,e);for(let e=Math.floor(s/ib);e<=Math.floor(l/ib);e++)for(let t=Math.floor(o/ib);t<=Math.floor(c/ib);t++){let n=sb(t,e);(this.tall.get(n)??0)<a.height&&this.tall.set(n,a.height)}}this.ax=Float32Array.from(t),this.ay=Float32Array.from(n),this.bx=Float32Array.from(r),this.by=Float32Array.from(i)}push(e,t){let n=null;for(let r=0;r<2;r++){let r=!1,i=Math.floor((e.x-t)/ib),a=Math.floor((e.x+t)/ib),o=Math.floor((e.y-t)/ib),s=Math.floor((e.y+t)/ib);for(let c=o;c<=s;c++)for(let o=i;o<=a;o++){let i=this.cells.get(sb(o,c));if(i)for(let a of i){let i=this.ax[a],o=this.ay[a],s=this.bx[a]-i,c=this.by[a]-o,l=s*s+c*c;if(l<1e-8)continue;let u=((e.x-i)*s+(e.y-o)*c)/l,d=Math.max(0,Math.min(1,u)),f=e.x-(i+s*d),p=e.y-(o+c*d),m=Math.hypot(f,p);if(m>=t)continue;let h=Math.sqrt(l),g=c/h,_=-s/h,v;if(u>0&&u<1){let e=f*g+p*_;if(e<-t)continue;v=t-e}else{if(m<1e-6)continue;g=f/m,_=p/m,v=t-m}e.x+=g*v,e.y+=_*v,r=!0,(!n||v>n.depth)&&(n={nx:g,ny:_,depth:v})}}if(!r)break}if(this.posts.length){let r=this.pushPosts(e,t);r&&(!n||r.depth>n.depth)&&(n=r)}return n}addPosts(e){for(let t of e){let e=this.posts.length/3;this.posts.push(t.x,t.y,t.r),cb(this.postCells,t.x-t.r,t.y-t.r,t.x+t.r,t.y+t.r,e)}}pushPosts(e,t){let n=null;for(let r=Math.floor((e.y-t)/ib);r<=Math.floor((e.y+t)/ib);r++)for(let i=Math.floor((e.x-t)/ib);i<=Math.floor((e.x+t)/ib);i++){let a=this.postCells.get(sb(i,r));if(a)for(let r of a){let i=e.x-this.posts[r*3],a=e.y-this.posts[r*3+1],o=Math.hypot(i,a),s=t+this.posts[r*3+2]-o;if(s<=0)continue;let c=o>1e-6?i/o:1,l=o>1e-6?a/o:0;e.x+=c*s,e.y+=l*s,(!n||s>n.depth)&&(n={nx:c,ny:l,depth:s})}}return n}inside(e,t){let n=this.polyCells.get(sb(Math.floor(e/ib),Math.floor(t/ib)));if(!n)return!1;for(let r of n){let n=this.polys[r];if(Bp([e,t],n.outer)&&!n.holes.some(n=>Bp([e,t],n)))return!0}return!1}blocked(e,t,n,r){if(this.inside(e,t)||this.inside(n,r))return!0;let i=n-e,a=r-t,o=new Set;for(let s=Math.floor(Math.min(t,r)/ib);s<=Math.floor(Math.max(t,r)/ib);s++)for(let r=Math.floor(Math.min(e,n)/ib);r<=Math.floor(Math.max(e,n)/ib);r++)for(let n of this.cells.get(sb(r,s))??[]){if(o.has(n))continue;o.add(n);let r=this.bx[n]-this.ax[n],s=this.by[n]-this.ay[n],c=i*s-a*r;if(Math.abs(c)<1e-9)continue;let l=this.ax[n]-e,u=this.ay[n]-t,d=(l*s-u*r)/c,f=(l*a-u*i)/c;if(d>=0&&d<=1&&f>=0&&f<=1)return!0}return!1}tallestNear(e,t,n){let r=0;for(let i=Math.floor((t-n)/ib);i<=Math.floor((t+n)/ib);i++)for(let t=Math.floor((e-n)/ib);t<=Math.floor((e+n)/ib);t++)r=Math.max(r,this.tall.get(sb(t,i))??0);return r}};function sb(e,t){return(e+4096)*8192+(t+4096)}function cb(e,t,n,r,i,a){for(let o=Math.floor(n/ib);o<=Math.floor(i/ib);o++)for(let n=Math.floor(t/ib);n<=Math.floor(r/ib);n++){let t=sb(n,o),r=e.get(t);r?r.push(a):e.set(t,[a])}}var lb=class{sizeM;data;px=1024;constructor(e,t,n,r,i=[]){this.sizeM=r;let a=document.createElement(`canvas`);a.width=this.px,a.height=this.px;let o=a.getContext(`2d`,{willReadFrequently:!0}),s=this.px/r,c=r/2;o.setTransform(s,0,0,-s,c*s,c*s),o.fillStyle=`#fff`,o.strokeStyle=`#fff`,o.lineCap=`round`,o.lineJoin=`round`,o.beginPath();for(let t of[...e.filter(e=>e.kind===`water`).flatMap(e=>e.polys),...n])for(let e of[t.outer,...t.holes])if(!(e.length<3)){o.moveTo(e[0][0],e[0][1]);for(let t=1;t<e.length;t++)o.lineTo(e[t][0],e[t][1]);o.closePath()}o.fill(`nonzero`);for(let e of t)if(e.kind===`river`||e.kind===`canal`){o.lineWidth=e.widthM,o.beginPath(),o.moveTo(e.pts[0][0],e.pts[0][1]);for(let t=1;t<e.pts.length;t++)o.lineTo(e.pts[t][0],e.pts[t][1]);o.stroke()}if(i.length){o.fillStyle=`#000`,o.beginPath();for(let e of i){let t=e.outer;if(!(t.length<3)){o.moveTo(t[0][0],t[0][1]);for(let e=1;e<t.length;e++)o.lineTo(t[e][0],t[e][1]);o.closePath()}}o.fill(`nonzero`)}let l=o.getImageData(0,0,this.px,this.px).data;this.data=new Uint8Array(this.px*this.px);for(let e=0;e<this.data.length;e++)this.data[e]=+(l[e*4]>127)}at(e,t){let n=this.sizeM/2,r=Math.floor((e+n)/this.sizeM*this.px),i=Math.floor((n-t)/this.sizeM*this.px);return r<0||i<0||r>=this.px||i>=this.px?!1:this.data[i*this.px+r]===1}},ub=class e{cells=new Map;segs=[];static CELL=40;constructor(t){for(let n of t)if(n.kind===`stream`)for(let t=0;t<n.pts.length-1;t++){let[r,i]=n.pts[t],[a,o]=n.pts[t+1],s=this.segs.length/5;this.segs.push(r,i,a,o,n.widthM/2);let c=e.CELL;for(let e=Math.floor((Math.min(i,o)-4)/c);e<=Math.floor((Math.max(i,o)+4)/c);e++)for(let t=Math.floor((Math.min(r,a)-4)/c);t<=Math.floor((Math.max(r,a)+4)/c);t++){let n=(t+512)*1024+e+512,r=this.cells.get(n);r?r.push(s):this.cells.set(n,[s])}}}at(t,n){let r=e.CELL,i=this.cells.get((Math.floor(t/r)+512)*1024+Math.floor(n/r)+512);if(!i)return!1;for(let e of i){let[r,i,a,o,s]=this.segs.slice(e*5,e*5+5),c=a-r,l=o-i,u=Math.max(0,Math.min(1,((t-r)*c+(n-i)*l)/(c*c+l*l||1)));if(Math.hypot(t-r-c*u,n-i-l*u)<=s+.8)return!0}return!1}},db=25,fb=6,pb=.6,mb=.84,hb=.55,gb=.45,_b=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2},vb=e=>{let t=[];for(let n of e){let e=t[t.length-1];(!e||Math.hypot(e[0]-n[0],e[1]-n[1])>.05)&&t.push(n)}return t.length>1&&Math.hypot(t[0][0]-t[t.length-1][0],t[0][1]-t[t.length-1][1])<=.05&&t.pop(),t};function yb(e,t){let n=[];for(let r of e){if(r.kind!==`water`)continue;let e=r.cls;e!==`river`&&e!==`ocean`&&e!==`dock`&&(r.polys=r.polys.filter(r=>{let i=vb(r.outer);if(i.length<3)return!0;let a=1/0,o=-1/0,s=1/0,c=-1/0,l=0;for(let e=0;e<i.length;e++){let t=i[e],n=i[(e+1)%i.length];a=Math.min(a,t[0]),o=Math.max(o,t[0]),s=Math.min(s,t[1]),c=Math.max(c,t[1]),l+=Math.hypot(n[0]-t[0],n[1]-t[1])}if(Math.max(o-a,c-s)>db||a<-t+2||s<-t+2||o>t-2||c>t-2)return!0;let u=Math.abs(_b(i));if(u<fb)return!0;let d=4*Math.PI*u/(l*l);if(d<pb)return!0;let f=(a+o)/2,p=(s+c)/2,m=0;for(let e of i)m=Math.max(m,Math.hypot(e[0]-f,e[1]-p));let h=e===`swimming_pool`,g=r.holes.map(vb).filter(e=>e.length>=3);return n.push({poly:{outer:i,holes:g},cx:f,cy:p,r:m,jet:!h&&!g.length&&d>=mb&&m>=2.5,pool:h}),!1}))}return n}var bb=new X(`#f0ebde`),xb=new X(`#a59d8c`),Sb=new X(`#4d9bd1`),Cb=new X(`#8fd0ea`),wb=new X(`#f2f9fc`);function Tb(e,t){if(!e.length)return null;let n=[],r=[],i=(e,t,i,a)=>{for(let o of[e,t,i])n.push(o[0],o[1],-o[2]),r.push(a.r,a.g,a.b)};for(let n of e){let{outer:e,holes:r}=n.poly,a=_b(e)>0?e:[...e].reverse(),o=a.map(e=>{let t=Math.hypot(e[0]-n.cx,e[1]-n.cy)||1;return[e[0]+(e[0]-n.cx)/t*hb,e[1]+(e[1]-n.cy)/t*hb]}),s=-1/0,c=1/0;for(let e of o){let n=t(e[0],e[1]);s=Math.max(s,n),c=Math.min(c,n)}let l=s+gb,u=c-.6,d=l-.14,f=a.length;for(let e=0;e<f;e++){let t=(e+1)%f,n=a[e],r=a[t],s=o[e],c=o[t];i([n[0],l,n[1]],[s[0],l,s[1]],[c[0],l,c[1]],bb),i([n[0],l,n[1]],[c[0],l,c[1]],[r[0],l,r[1]],bb),i([s[0],l,s[1]],[s[0],u,s[1]],[c[0],u,c[1]],xb),i([s[0],l,s[1]],[c[0],u,c[1]],[c[0],l,c[1]],xb)}let p=a.map(e=>new K(e[0],e[1])),m=r.map(e=>_b(e)<0?e:[...e].reverse()),h=[...a,...m.flat()],g=n.pool?Cb:Sb;for(let e of Fo.triangulateShape(p,m.map(e=>e.map(e=>new K(e[0],e[1]))))){let[t,n,r]=[h[e[0]],h[e[1]],h[e[2]]];i([t[0],d,t[1]],[n[0],d,n[1]],[r[0],d,r[1]],g)}for(let e of m){let t=[...e].reverse();for(let e of Fo.triangulateShape(t.map(e=>new K(e[0],e[1])),[])){let[n,r,a]=[t[e[0]],t[e[1]],t[e[2]]];i([n[0],l,n[1]],[r[0],l,r[1]],[a[0],l,a[1]],bb)}}if(n.jet){let e=Math.min(2.2,n.r*.32),t=Math.max(.18,e*.22),r=Math.min(3,.8+n.r*.35);for(let a=0;a<12;a++){let o=a/12*Math.PI*2,s=(a+1)/12*Math.PI*2,c=(e,t,r)=>[n.cx+Math.cos(t)*e,r,n.cy+Math.sin(t)*e];i([n.cx,d+.03,n.cy],c(e,o,d+.03),c(e,s,d+.03),wb),i(c(t,o,d),c(t,s,d),[n.cx,d+r,n.cy],wb)}}}let a=new qi;a.setAttribute(`position`,new Z(new Float32Array(n),3)),a.setAttribute(`color`,new Z(new Float32Array(r),3)),a.computeVertexNormals();let o=new _a(a,new $o({vertexColors:!0,roughness:.75,metalness:0}));return o.receiveShadow=!0,o.castShadow=!0,o}var Eb=120,Db=.88,Ob=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2},kb=e=>{let t=[];for(let n of e){let e=t[t.length-1];(!e||Math.hypot(e[0]-n[0],e[1]-n[1])>.05)&&t.push(n)}return t.length>1&&Math.hypot(t[0][0]-t[t.length-1][0],t[0][1]-t[t.length-1][1])<=.05&&t.pop(),t};function Ab(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a of e)t=Math.min(t,a[0]),n=Math.min(n,a[1]),r=Math.max(r,a[0]),i=Math.max(i,a[1]);return[t,n,r,i]}function jb(e){let t=Math.abs(Ob(e)),n=null,r=1/0;for(let t=0;t<e.length;t++){let i=e[t],a=e[(t+1)%e.length],o=Math.hypot(a[0]-i[0],a[1]-i[1]);if(o<1)continue;let s=(a[0]-i[0])/o,c=(a[1]-i[1])/o,l=1/0,u=-1/0,d=1/0,f=-1/0;for(let t of e){let e=t[0]*s+t[1]*c,n=-t[0]*c+t[1]*s;l=Math.min(l,e),u=Math.max(u,e),d=Math.min(d,n),f=Math.max(f,n)}let p=(u-l)*(f-d);if(p>=r)continue;r=p;let m=(l+u)/2,h=(d+f)/2,g=m*s-h*c,_=m*c+h*s;n=u-l>=f-d?{cx:g,cy:_,ux:s,uy:c,hl:(u-l)/2,hw:(f-d)/2}:{cx:g,cy:_,ux:-c,uy:s,hl:(f-d)/2,hw:(u-l)/2}}return n&&t/r>=Db?n:null}function Mb(e,t){let n=[];for(let r of e)r.kind===`green`&&r.cls===`pitch`&&(r.polys=r.polys.filter(e=>{let r=kb(e.outer);return r.length<3||e.holes.length||r.some(e=>Math.abs(e[0])>t-2||Math.abs(e[1])>t-2)||Math.abs(Ob(r))<Eb?!0:(n.push({outer:r,rect:jb(r),infill:[]}),!1)}));if(!n.length)return n;let r=[];for(let t of e)if(t.kind===`sand`)for(let e of t.polys)r.push([e.outer,...e.holes].map(e=>kb(e)).filter(e=>e.length>=3));let i=e=>[...e.map(e=>[e[0],e[1]]),[e[0][0],e[0][1]]];for(let e of n){let[t,n,a,o]=Ab(e.outer),s=r.filter(e=>{if(!e.length)return!1;let[r,i,s,c]=Ab(e[0]);return s>t&&r<a&&c>n&&i<o});if(s.length)try{let t=Wp.default.union(...s.map(e=>[e.map(i)]));for(let[n,...r]of Wp.default.intersection(t,[[i(e.outer)]])){let t=kb(n);t.length>=3&&Math.abs(Ob(t))>4&&e.infill.push({outer:t,holes:r.map(e=>kb(e)).filter(e=>e.length>=3)})}}catch{}}return n}var Nb=new X(`#78b35f`),Pb=new X(`#86bf6c`),Fb=new X(`#e3bf86`),Ib=.04,Lb=.14,Rb=.22,zb=new X(`#f3f3ec`);function Bb(e,t){if(!e.length)return null;let n=[],r=[],i=0,a=(e,t,n)=>[e,i+n,t],o=(e,t,i,a)=>{for(let o of[e,t,i])n.push(o[0],o[1],-o[2]),r.push(a.r,a.g,a.b)},s=(e,t,n,r=[])=>{let i=Ob(e)>0?e:[...e].reverse(),s=r.map(e=>Ob(e)<0?e:[...e].reverse()),c=[...i,...s.flat()];for(let e of Fo.triangulateShape(i.map(e=>new K(e[0],e[1])),s.map(e=>e.map(e=>new K(e[0],e[1]))))){let[r,i,s]=[c[e[0]],c[e[1]],c[e[2]]];o(a(r[0],r[1],t),a(i[0],i[1],t),a(s[0],s[1],t),n)}},c=(e,t,n,r,i,s)=>{o(a(e[0],e[1],i),a(t[0],t[1],i),a(n[0],n[1],i),s),o(a(e[0],e[1],i),a(n[0],n[1],i),a(r[0],r[1],i),s)},l=(e,t,n,r,i,a)=>{let o=Math.hypot(n-e,r-t)||1,s=-(r-t)/o*(i/2),l=(n-e)/o*(i/2);c([e+s,t+l],[e-s,t-l],[n-s,r-l],[n+s,r+l],a,zb)};for(let n of e){let[e,r,a,o]=Ab(n.outer);i=-1/0;for(let n=e;n<=a+.01;n+=Math.max(2,(a-e)/12))for(let e=r;e<=o+.01;e+=Math.max(2,(o-r)/12))i=Math.max(i,t(n,e));let u=n.rect;if(u){let e=(e,t)=>[u.cx+e*u.ux-t*u.uy,u.cy+e*u.uy+t*u.ux],t=Math.max(2,Math.round(u.hl/5))*2;for(let n=0;n<t;n++){let r=-u.hl+2*u.hl*n/t,i=-u.hl+2*u.hl*(n+1)/t;c(e(r,-u.hw),e(i,-u.hw),e(i,u.hw),e(r,u.hw),Ib,n%2?Nb:Pb)}for(let e of n.infill)s(e.outer,Lb,Fb,e.holes);let r=u.hl>25,i=r?.5:.25,a=Math.min(r?2:.6,u.hw*.15),o=u.hl-a,d=u.hw-a,f=[e(-o,-d),e(o,-d),e(o,d),e(-o,d)];for(let e=0;e<4;e++)l(f[e][0],f[e][1],f[(e+1)%4][0],f[(e+1)%4][1],i,Rb);let p=!n.infill.length,[m,h]=[e(0,-d),e(0,d)];if(p&&l(m[0],m[1],h[0],h[1],i,Rb),p&&r&&d>14){let e=Math.min(9,d*.3);for(let t=0;t<32;t++){let n=t/32*Math.PI*2,r=(t+1)/32*Math.PI*2;l(u.cx+Math.cos(n)*e,u.cy+Math.sin(n)*e,u.cx+Math.cos(r)*e,u.cy+Math.sin(r)*e,i,Rb)}}}else{s(n.outer,Ib,Nb);for(let e of n.infill)s(e.outer,Lb,Fb,e.holes);let e=0,t=0;for(let r of n.outer)e+=r[0],t+=r[1];e/=n.outer.length,t/=n.outer.length;let r=n.outer.map(n=>{let r=Math.hypot(n[0]-e,n[1]-t)||1,i=Math.max(0,r-1.2)/r;return[e+(n[0]-e)*i,t+(n[1]-t)*i]});for(let e=0;e<r.length;e++){let t=r[e],n=r[(e+1)%r.length];l(t[0],t[1],n[0],n[1],.4,Rb)}}}let u=new qi;u.setAttribute(`position`,new Z(new Float32Array(n),3)),u.setAttribute(`color`,new Z(new Float32Array(r),3)),u.computeVertexNormals();let d=new $o({vertexColors:!0,roughness:.95,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});nv(d,!1);let f=new _a(u,d);return f.receiveShadow=!0,f}function Vb(){try{return(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`softground`)}catch{return!1}}var Hb=`
uniform vec2 uTexel;
// The ground's colour, with a blend between two colours cut down to about one pixel of the screen.
vec3 sharpGround(sampler2D tex, vec2 uv, vec3 c) {
  // pixels of the picture under one pixel of the screen: from about one up, it is not stretched
  float foot = max(length(dFdx(uv) / uTexel), length(dFdy(uv) / uTexel));
  // which way the colour changes, and how much: none at all on most of the ground
  vec3 gu = textureLod(tex, uv + vec2(0.5 * uTexel.x, 0.0), 0.0).rgb - c;
  vec3 gv = textureLod(tex, uv + vec2(0.0, 0.5 * uTexel.y), 0.0).rgb - c;
  float a = dot(gu, gu);
  float b = dot(gu, gv);
  float d = dot(gv, gv);
  float edge = smoothstep(2e-4, 1e-3, a + d) * (1.0 - smoothstep(0.3, 0.8, foot));
  if (edge <= 0.0) return c;
  float th = 0.5 * atan(2.0 * b, a - d + 1e-7);
  vec2 n = vec2(cos(th), sin(th)) * 1.5 * uTexel;
  // the colours either side: whole pixels of the picture, clear of the blend at the edge (a blend
  // read there made the edge wavy)
  vec3 ca = textureLod(tex, (floor((uv - n) / uTexel) + 0.5) * uTexel, 0.0).rgb;
  vec3 cb = textureLod(tex, (floor((uv + n) / uTexel) + 0.5) * uTexel, 0.0).rgb;
  vec3 ab = cb - ca;
  float l2 = max(dot(ab, ab), 1e-6);
  // how far from one to the other, averaged a pixel of the picture along the edge either way: where
  // the picture was painted with few shades of blend (a browser that smooths with 4 samples), the
  // half-way line was wavy
  vec2 along = vec2(-n.y, n.x) / 1.5;
  vec3 m = (c + textureLod(tex, uv + along, 0.0).rgb + textureLod(tex, uv - along, 0.0).rgb) / 3.0;
  float t = clamp(dot(m - ca, ab) / l2, 0.0, 1.0);
  // the blend ran over about a pixel and a half of the picture; now over one of the screen
  float s = clamp((t - 0.5) / clamp(foot * 0.7, 1e-3, 1.0) + 0.5, 0.0, 1.0);
  // only where this pixel's own blend lies between the two colours found: where three meet, or a
  // narrow band made one of them a third colour, it is left as it was (else it showed nicks)
  float tc = clamp(dot(c - ca, ab) / l2, 0.0, 1.0);
  vec3 off = c - (ca + tc * ab);
  edge *= (1.0 - smoothstep(0.03, 0.1, dot(off, off) / l2)) * smoothstep(1e-3, 3e-3, l2);
  return c + edge * (s - tc) * ab;
}
`;function Ub(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();e.customProgramCacheKey=()=>`${r}-sharp`,e.onBeforeCompile=(r,i)=>{n.call(e,r,i),r.uniforms.uTexel={value:new K(1/t,1/t)},r.fragmentShader=r.fragmentShader.replace(`#include <map_pars_fragment>`,`#include <map_pars_fragment>\n${Hb}`).replace(`#include <map_fragment>`,`#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  sampledDiffuseColor.rgb = sharpGround( map, vMapUv, sampledDiffuseColor.rgb );
  diffuseColor *= sampledDiffuseColor;
#endif`)}}var Wb=22,Gb=.6,Kb=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2};function qb(e){let t=[];for(let n of e)if(n.cls===`pier`){for(let e of n.polys){if(e.outer.length<3||Math.abs(Kb(e.outer))<8)continue;let n=jb(e.outer),[r,i,a,o]=Ab(e.outer),s=n?n.hw*2:Math.min(a-r,o-i);t.push({poly:e,quay:s>Wb})}n.polys=[]}return t}var Jb=new X(`#b08a5e`),Yb=new X(`#8f6d47`),Xb=new X(`#5e4630`),Zb=new X(`#d9d2c3`),Qb=new X(`#8f887a`);function $b(e,t){if(!e.length)return null;let n=[],r=[],i=(e,a,o,s,c)=>{let l=Math.max(Math.hypot(e[0]-a[0],e[2]-a[2]),Math.hypot(a[0]-o[0],a[2]-o[2]),Math.hypot(o[0]-e[0],o[2]-e[2])),u=(e,t)=>[(e[0]+t[0])/2,0,(e[2]+t[2])/2],d=u(e,a),f=u(a,o),p=u(o,e),m=t(e[0],e[2]),h=t(a[0],a[2]),g=t(o[0],o[2]),_=Math.max(Math.abs(t(d[0],d[2])-(m+h)/2),Math.abs(t(f[0],f[2])-(h+g)/2),Math.abs(t(p[0],p[2])-(g+m)/2),Math.abs(t((e[0]+a[0]+o[0])/3,(e[2]+a[2]+o[2])/3)-(m+h+g)/3));if(l>3&&_>.04)i(e,d,p,s,c),i(d,a,f,s,c),i(p,f,o,s,c),i(d,f,p,s,c);else for(let[t,i]of[[e,m],[a,h],[o,g]])n.push(t[0],i+c,-t[2]),r.push(s.r,s.g,s.b)};for(let t of e){let{outer:e,holes:n}=t.poly,r=Kb(e)>0?e:[...e].reverse(),a=n.filter(e=>e.length>=3).map(e=>Kb(e)<0?e:[...e].reverse()),o=[...r,...a.flat()],s=t.quay?Zb:Jb;for(let e of Fo.triangulateShape(r.map(e=>new K(e[0],e[1])),a.map(e=>e.map(e=>new K(e[0],e[1]))))){let[t,n,r]=[o[e[0]],o[e[1]],o[e[2]]];i([t[0],0,t[1]],[n[0],0,n[1]],[r[0],0,r[1]],s,.06)}let c=t.quay?Qb:Xb,l=.08;for(let e=0;e<r.length;e++){let t=r[e],n=r[(e+1)%r.length],a=Math.hypot(n[0]-t[0],n[1]-t[1]);if(a<.1)continue;let o=-(n[1]-t[1])/a*Gb,s=(n[0]-t[0])/a*Gb;i([t[0],0,t[1]],[n[0],0,n[1]],[n[0]+o,0,n[1]+s],c,l),i([t[0],0,t[1]],[n[0]+o,0,n[1]+s],[t[0]+o,0,t[1]+s],c,l)}let u=!t.quay&&jb(e);if(u){let e=.08;for(let t=-u.hl+1;t<u.hl;t+=1){let n=(e,n)=>[u.cx+(t+n)*u.ux-e*u.uy,u.cy+(t+n)*u.uy+e*u.ux],[r,a,o,s]=[n(-u.hw,0),n(-u.hw,.08),n(u.hw,.08),n(u.hw,0)];i([r[0],0,r[1]],[a[0],0,a[1]],[o[0],0,o[1]],Yb,e),i([r[0],0,r[1]],[o[0],0,o[1]],[s[0],0,s[1]],Yb,e)}}}let a=new qi;a.setAttribute(`position`,new Z(new Float32Array(n),3)),a.setAttribute(`color`,new Z(new Float32Array(r),3)),a.computeVertexNormals();let o=new _a(a,new $o({vertexColors:!0,roughness:.9,metalness:0,side:2,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));return o.receiveShadow=!0,o}var ex=[[`Brandenburg Gate`,52.5163,13.3777],[`TV Tower`,52.5208,13.4094],[`Reichstag`,52.5186,13.3762],[`Victory Column`,52.5145,13.3501],[`Elbphilharmonie`,53.5413,9.9841],[`St. Michael's Church`,53.5484,9.9788],[`Hamburg City Hall`,53.5503,9.992],[`Frauenkirche`,48.1386,11.5736],[`New Town Hall`,48.1374,11.5755],[`Cologne Cathedral`,50.9413,6.9583],[`Römer`,50.1106,8.6821],[`Main Tower`,50.1124,8.6722],[`New Palace`,48.7785,9.18],[`Imperial Castle`,49.4579,11.0758],[`Freiburg Minster`,47.9955,7.853],[`St. Stephen's Cathedral`,48.2085,16.3731],[`Giant Ferris Wheel`,48.2166,16.3959],[`Grossmünster`,47.3701,8.5441],[`Arc de Triomphe`,48.8738,2.295],[`Eiffel Tower`,48.8584,2.2945],[`Notre-Dame`,48.853,2.3499],[`Louvre`,48.8606,2.3376],[`Sacré-Cœur`,48.8867,2.3431],[`Big Ben`,51.5007,-.1246],[`Tower Bridge`,51.5055,-.0754],[`Buckingham Palace`,51.5014,-.1419],[`St Paul's Cathedral`,51.5138,-.0984],[`London Eye`,51.5033,-.1196],[`Royal Palace`,52.3731,4.8913],[`Rijksmuseum`,52.36,4.8852],[`Brussels Town Hall`,50.8465,4.3524],[`Atomium`,50.8949,4.3415],[`Royal Palace`,40.418,-3.7143],[`Puerta de Alcalá`,40.42,-3.6888],[`Sagrada Família`,41.4036,2.1744],[`Belém Tower`,38.6916,-9.216],[`Colosseum`,41.8902,12.4922],[`Pantheon`,41.8986,12.4769],[`St. Peter's Basilica`,41.9022,12.4539],[`Trevi Fountain`,41.9009,12.4833],[`Milan Cathedral`,45.4641,9.1919],[`Charles Bridge`,50.0865,14.4114],[`Prague Castle`,50.0909,14.4005],[`Palace of Culture and Science`,52.2319,21.0067],[`The Little Mermaid`,55.6929,12.5993],[`Stockholm City Hall`,59.3275,18.0546],[`Royal Palace`,59.3268,18.0717],[`Opera House`,59.9075,10.7531],[`Helsinki Cathedral`,60.1704,24.9522],[`The Spire`,53.3498,-6.2603],[`Trinity College`,53.3438,-6.2546],[`Hagia Sophia`,41.0086,28.9802],[`Blue Mosque`,41.0054,28.9768],[`Galata Tower`,41.0256,28.9741],[`Parthenon`,37.9715,23.7267],[`Empire State Building`,40.7484,-73.9857],[`Times Square`,40.758,-73.9855],[`Statue of Liberty`,40.6892,-74.0445],[`Brooklyn Bridge`,40.7061,-73.9969],[`Hollywood Sign`,34.1341,-118.3215],[`Los Angeles City Hall`,34.0537,-118.2427],[`Willis Tower`,41.8789,-87.6359],[`Cloud Gate`,41.8827,-87.6233],[`Golden Gate Bridge`,37.8199,-122.4783],[`Coit Tower`,37.8024,-122.4058],[`Transamerica Pyramid`,37.7952,-122.4028],[`Space Needle`,47.6205,-122.3493],[`Massachusetts State House`,42.3588,-71.0638],[`White House`,38.8977,-77.0365],[`United States Capitol`,38.8899,-77.0091],[`Washington Monument`,38.8895,-77.0353],[`Lincoln Memorial`,38.8893,-77.0502],[`Freedom Tower`,25.7801,-80.1897],[`CN Tower`,43.6426,-79.3871],[`Parliament Hill`,45.4236,-75.7009],[`Notre-Dame Basilica`,45.5045,-73.5561],[`Canada Place`,49.2888,-123.1111],[`Angel of Independence`,19.427,-99.1677],[`Metropolitan Cathedral`,19.4345,-99.1332],[`Palacio de Bellas Artes`,19.4352,-99.1412],[`Christ the Redeemer`,-22.9519,-43.2105],[`Maracanã`,-22.9121,-43.2302],[`MASP`,-23.5614,-46.6559],[`Sé Cathedral`,-23.5513,-46.6344],[`Obelisk`,-34.6037,-58.3816],[`Casa Rosada`,-34.6081,-58.3703],[`Tokyo Tower`,35.6586,139.7454],[`Shibuya Crossing`,35.6595,139.7005],[`Tokyo Skytree`,35.7101,139.8107],[`Sensō-ji`,35.7148,139.7967],[`Osaka Castle`,34.6873,135.5262],[`Gyeongbokgung Palace`,37.5796,126.977],[`N Seoul Tower`,37.5512,126.9882],[`Tiananmen`,39.9087,116.3975],[`Temple of Heaven`,39.8822,116.4066],[`Oriental Pearl Tower`,31.2397,121.4998],[`Clock Tower`,22.2936,114.1695],[`Marina Bay Sands`,1.2834,103.8607],[`Merlion`,1.2868,103.8545],[`Grand Palace`,13.75,100.4913],[`Wat Arun`,13.7437,100.4888],[`Gateway of India`,18.922,72.8347],[`India Gate`,28.6129,77.2295],[`Red Fort`,28.6562,77.241],[`Burj Khalifa`,25.1972,55.2744],[`Cairo Tower`,30.0459,31.2243],[`Great Pyramid of Giza`,29.9792,31.1342],[`Castle of Good Hope`,-33.9259,18.4279],[`KICC`,-1.2889,36.8231],[`Sydney Opera House`,-33.8568,151.2153],[`Sydney Harbour Bridge`,-33.8523,151.2108],[`Flinders Street Station`,-37.8183,144.9671]];function tx(e,t){let n=[];for(let[r,i,a]of ex){if(Math.abs(i-e.center.lat)>.05)continue;let[o,s]=e.toLocal(a,i);Math.abs(o)<t&&Math.abs(s)<t&&n.push({name:r,x:o,y:s})}return n}var nx=45,rx=160,ix=9,ax=4,ox=80;function sx(e,t){let n=(Math.imul(e,2654435761)^Math.imul(t,2246822507))>>>0;return n=Math.imul(n^n>>>15,739982445)>>>0,((n^n>>>13)>>>0)/4294967296}function cx(e,t,n,r){let i=new Map,a=e=>{let t=i.get(e);return t||i.set(e,t=cg(n,e)),t},o=new Map,s=(e,t,n)=>`${e}|${Math.floor(t/ox)}|${Math.floor(n/ox)}`,c=[];t.forEach((e,t)=>{if(e.area<nx)return;c[t]=a(e.tile).at(e.x,e.y);let n=s(e.tile,c[t][0],c[t][1]),r=o.get(n);r?r.push(t):o.set(n,[t])});let l={mapped:0,neighbours:0,village:0,low:0},u=Math.ceil(rx/ox),d=[];e.forEach((e,n)=>{if(e.heightKnown)return void l.mapped++;let i=e.tile??``,f=a(i),p=(e.whole??e.poly).outer,m=Vp(p),[h,g]=f.at(...m),_=Math.abs(Np(p))*f.area;if(_<nx)return void l.low++;let v=sx(Math.round(_*10),p.length),y=[];for(let e=-2;e<=u;e++)for(let n=-2;n<=u;n++)for(let r of o.get(s(i,h+n*ox,g+e*ox))??[]){let e=Math.hypot(c[r][0]-h,c[r][1]-g);e<=rx&&y.push({d:e,h:t[r].height})}if(y.length<ax){if(_<=600&&r?.(i,m[0],m[1])){d.push([n,Math.round((6+2.5*v)*10)/10]),l.village++;return}l.low++;return}y.sort((e,t)=>Math.round(e.d*1e3)-Math.round(t.d*1e3)||e.h-t.h);let b=y.slice(0,ix).map(e=>e.h).sort((e,t)=>e-t),x=b[b.length>>1];if(x<=e.height)return void l.low++;d.push([n,Math.round(x*(.88+.24*v)*10)/10]),l.neighbours++});for(let[t,n]of d)e[t].height=n;return l}var lx=10,ux=120;function dx(e,t,n,r){let i=new Float32Array(e.length),a=new Float32Array(e.length);for(let a=0;a<t;a++)for(let o=0;o<t;o++){let s=e[a*t+o];for(let i=Math.max(0,o-n);i<=Math.min(t-1,o+n);i++)s=r(s,e[a*t+i]);i[a*t+o]=s}for(let e=0;e<t;e++)for(let o=0;o<t;o++){let s=i[e*t+o];for(let a=Math.max(0,e-n);a<=Math.min(t-1,e+n);a++)s=r(s,i[a*t+o]);a[e*t+o]=s}return a}function fx(e,t,n){let{n:r,sizeM:i,elev:a}=e,o=i/(r-1),s=i/2,c=n?.length?nm(n,i,1024):null,l=new Uint8Array(a.length);if(c)for(let e=0;e<r;e++)for(let t=0;t<r;t++)em(c,-s+t*o,-s+e*o)&&(l[e*r+t]=1,a[e*r+t]=0);let u=new Uint8Array(a.length);for(let e of t){let t=1/0,n=1/0,i=-1/0,a=-1/0;for(let[r,o]of e.poly.outer)t=Math.min(t,r),n=Math.min(n,o),i=Math.max(i,r),a=Math.max(a,o);let c=Math.max(0,Math.floor((t-ux+s)/o)),l=Math.min(r-1,Math.ceil((i+ux+s)/o)),d=Math.max(0,Math.floor((n-ux+s)/o)),f=Math.min(r-1,Math.ceil((a+ux+s)/o));for(let e=d;e<=f;e++)for(let t=c;t<=l;t++)u[e*r+t]=1}let d=dx(dx(a,r,lx,Math.min),r,lx,Math.max),f=0,p=0,m=Float32Array.from(a);for(let e=0;e<a.length;e++){if(!u[e]||l[e])continue;let t=a[e]-d[e];t<.5||(m[e]=d[e],f++,p=Math.max(p,t))}let h=1/0,g=-1/0;for(let e=0;e<r;e++)for(let t=0;t<r;t++){let n=e*r+t,i=m[n];if(u[n]&&!l[n]&&t>0&&e>0&&t<r-1&&e<r-1){let n=0;for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++)n+=m[(e+i)*r+t+a];i=n/9}a[n]=i,h=Math.min(h,i),g=Math.max(g,i)}return e.min=h,e.max=g,{lowered:f,most:p}}var px={motorway:0,trunk:0,primary:1,secondary:2,tertiary:3},mx=110,hx=480,gx=60;function _x(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.transportation_name;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==2)continue;let c=px[String(s.properties.class??``)],l=String(s.properties[`name:latin`]??s.properties.name??``).trim();if(c!==void 0&&l)for(let o of s.loadGeometry()){let s=[];for(let n of o){let r=(i.x+n.x/e.extent)/a*360-180,o=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+n.y/e.extent)/a)))*180/Math.PI;s.push(t.toLocal(r,o))}if(s.length<2)continue;let u=0,d=[0];for(let e=1;e<s.length;e++)u+=Math.hypot(s[e][0]-s[e-1][0],s[e][1]-s[e-1][1]),d.push(u);if(u<60)continue;let f=1;for(;f<s.length-1&&d[f]<u/2;)f++;let[p,m]=s[f-1],[h,g]=s[f],_=d[f]-d[f-1]||1,v=(u/2-d[f-1])/_,y=p+(h-p)*v,b=m+(g-m)*v;Math.abs(y)>n-20||Math.abs(b)>n-20||r.push({name:l,x:y,y:b,angle:Math.atan2(g-m,h-p),room:u,rank:c})}}}r.sort((e,t)=>e.rank-t.rank||t.room-e.room);let i=[];for(let e of r){if(i.length>=gx)break;i.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<(t.name===e.name?hx:mx))||i.push(e)}return i}function vx(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.transportation_name;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==2)continue;let c=String(s.properties[`name:latin`]??s.properties.name??``).trim();if(c)for(let o of s.loadGeometry()){let s=[];for(let n of o){let r=(i.x+n.x/e.extent)/a*360-180,o=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+n.y/e.extent)/a)))*180/Math.PI;s.push(t.toLocal(r,o))}s.length>=2&&s.some(([e,t])=>Math.abs(e)<n+60&&Math.abs(t)<n+60)&&r.push({name:c,pts:s})}}}return r}var yx=3.4,bx=7,xx=1.1,Sx=3.4,Cx=1.7;function wx(e,t){return(e>47.3&&e<55.1&&t>5.9&&t<15||e>46.4&&e<49&&t>9.5&&t<17.2)&&!(t>12.2&&e>48.6&&e<50.75)?`U`:`M`}var Tx=new Map;function Ex(e){let t=Tx.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`);return r.beginPath(),r.arc(64,64,62,0,Math.PI*2),r.fillStyle=`#16181c`,r.fill(),r.beginPath(),r.arc(64,64,52,0,Math.PI*2),r.fillStyle=`#1f6fd6`,r.fill(),r.fillStyle=`#ffffff`,r.font=`900 78px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,64,69),Tx.set(e,n),n}var Dx=null;function Ox(){if(Dx)return Dx;let e=document.createElement(`canvas`);e.width=64,e.height=128;let t=e.getContext(`2d`);for(let n=0;n<11;n++){let r=n/10,i=Math.round(168-r*140);t.fillStyle=`rgb(${i},${i},${Math.round(i*1.06)})`,t.fillRect(0,n*e.height/11,e.width,e.height/11+1),t.fillStyle=`rgba(0,0,0,${.25+r*.2})`,t.fillRect(0,n*e.height/11,e.width,2)}return Dx=new Wa(e),Dx.colorSpace=an,Dx}var kx=new $o({color:`#8d9198`,roughness:.8}),Ax=new $o({color:`#3a3e45`,roughness:.7}),jx=new Map,Mx=null;function Nx(e,t,n,r){let i=2.5,a=n.nearest(e,t,40,`drive`);if(!a){let r=n.nearest(e,t,60,`any`),[i,a]=r?n.heading({line:r.line,s:r.s,dir:1}):[1,0];return{x:e,y:t,heading:Math.atan2(a,i)}}let[o,s]=n.heading({line:a.line,s:a.s,dir:1}),c=Math.atan2(s,o),l=(e-a.x)*-s+(t-a.y)*o,u=Math.abs(l)>1?Math.sign(l):r?1:-1,d=(e,t,i)=>{let o=n.nearest(e,t,40,`drive`);if(!o)return null;let s=n.lines[o.line].w/2+i;if(o.d>=s-1e-6)return null;let c,l;if(o.d>.5)c=(e-o.x)/o.d,l=(t-o.y)/o.d;else{let[e,t]=n.heading({line:o.line,s:o.s,dir:1}),i=o.line===a.line?u:r?1:-1;c=-t*i,l=e*i}return[o.x+c*s-e,o.y+l*s-t]},f=e,p=t,m=Math.max(Math.abs(l)*(Math.sign(l)===u?1:-1),n.lines[a.line].w/2+i);f=a.x-s*m*u+o*((e-a.x)*o+(t-a.y)*s),p=a.y+o*m*u+s*((e-a.x)*o+(t-a.y)*s);let h=bx/2*.9;for(let e=0;e<6;e++){let e=!1;for(let t of[0,-3.15,h]){let n=d(f+o*t,p+s*t,t===0?i:2.1);n&&(f+=n[0],p+=n[1],e=!0)}if(!e)break}return{x:f,y:p,heading:c}}var Px=new q(0,1,0),Fx=new Xn().setFromAxisAngle(new q(1,0,0),-Math.PI/2);function Ix(e,t){let n=new Kr,r=e.length;if(!r)return n;Mx??=new aa({map:Ox()});let i=jx.get(t);if(!i){let e=lp(new Wa(Ex(t)));e.colorSpace=an,jx.set(t,i=new aa({map:e,transparent:!0,side:2}))}let a=(e,t,r,i)=>{let a=new ka(e,t,r);return a.castShadow=i,a.frustumCulled=!1,n.add(a),a},o=a(new zo(1,1),Mx,r,!1),s=a(new Ja(1,1,1),kx,r*3,!0),c=a(new Ja(1,1,1),Ax,r,!0),l=a(new Ya(1,28),i,r,!1),u=new vr,d=new Xn,f=new Xn,p=new q,m=new q;return e.forEach((e,t)=>{let n=e.heading-Math.PI/2;f.setFromAxisAngle(Px,n);let r=(t,n,r)=>p.set(t,0,r).applyQuaternion(f).add(new q(e.x,e.ground+n,-e.y));o.setMatrixAt(t,u.compose(r(0,.12,0),d.copy(f).multiply(Fx),m.set(yx,bx,1))),s.setMatrixAt(t*3,u.compose(r(-3.4/2-.15,xx/2,0),f,m.set(.3,xx,bx))),s.setMatrixAt(t*3+1,u.compose(r(1.8499999999999999,xx/2,0),f,m.set(.3,xx,bx))),s.setMatrixAt(t*3+2,u.compose(r(0,xx/2,3.65),f,m.set(4,xx,.3))),c.setMatrixAt(t,u.compose(r(2.9,Sx/2,-7/2-.6),f,m.set(.22,Sx,.22))),l.setMatrixAt(t,u.compose(r(2.9,3.4499999999999997,-7/2-.6),Fx,m.set(Cx,Cx,1)))}),n}var Lx=new Map;function Rx(e,t){let n=e+t,r=Lx.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=i.height=128;let a=i.getContext(`2d`),o=(e,t)=>{a.beginPath(),a.arc(64,64,e,0,Math.PI*2),a.fillStyle=t,a.fill()};if(o(62,`#16181c`),t===`H`)o(54,`#1f7a3a`),o(42,`#ffd400`),a.fillStyle=`#1f7a3a`,a.font=`900 64px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`,a.textAlign=`center`,a.textBaseline=`middle`,a.fillText(`H`,64,68);else if(o(54,e===`bus`?`#2563b8`:`#b8323a`),a.fillStyle=`#ffffff`,e===`bus`){a.fillRect(30,44,68,36),a.fillStyle=`#2563b8`;for(let e=0;e<4;e++)a.fillRect(35+e*15,50,11,12);a.fillStyle=`#ffffff`;for(let e of[46,82])a.beginPath(),a.arc(e,84,8,0,Math.PI*2),a.fill()}else a.fillRect(42,46,44,44),a.fillStyle=`#b8323a`,a.fillRect(49,53,30,16),a.fillStyle=`#ffffff`,a.fillRect(62,30,4,16),a.fillRect(48,28,32,4);return Lx.set(n,i),i}function zx(e,t,n,r,i,a){let[o,s]=n,[c,l]=r,u=(e-o)*-l+(t-s)*c,d=Math.abs(u)>1?u>0?1:-1:a?1:-1,f=Math.max(Math.abs(u),i/2),p=(e-o)*c+(t-s)*l;return{x:o+c*p-l*f*d,y:s+l*p+c*f*d,side:d}}var Bx=new $o({color:`#a9bcc6`,roughness:.5,metalness:.1}),Vx=new $o({color:`#4a4f57`,roughness:.8}),Hx=new $o({color:`#aab3bd`,roughness:.9}),Ux=new $o({color:`#3a3e45`,roughness:.7}),Wx=new Map;function Gx(e,t){let n=e+t,r=Wx.get(n);if(!r){let i=lp(new Wa(Rx(e,t)));i.colorSpace=an,Wx.set(n,r=new aa({map:i,transparent:!0,side:2}))}return r}var Kx=new q(0,1,0),qx=new Xn().setFromAxisAngle(new q(1,0,0),-Math.PI/2);function Jx(e,t){let n=new Kr,r=e.filter(e=>e.kind===`bus`),i=e.filter(e=>e.kind===`tram`),a=new vr,o=new Xn,s=new q,c=new q,l=(e,t,n,r,i,l,u,d,f,p=!1)=>{let m=Math.cos(n.heading),h=Math.sin(n.heading),g=n.x+m*r-h*i*n.side,_=n.y+h*r+m*i*n.side;s.set(g,n.ground+l,-_),p?o.copy(qx):o.setFromAxisAngle(Kx,n.heading),c.set(u,d,f),e.setMatrixAt(t,a.compose(s,o,c))},u=(e,t,r,i)=>{let a=new ka(e,t,r);return a.castShadow=i,a.frustumCulled=!1,n.add(a),a};if(r.length){let e=u(new Ja(1,1,1),Bx,r.length,!0),n=u(new Ja(1,1,1),Vx,r.length,!0),i=u(new Ja(1,1,1),Ux,r.length,!0),a=u(new Ya(1,24),Gx(`bus`,t),r.length,!1);r.forEach((t,r)=>{l(e,r,t,0,1.3,2.5,4.2,.14,1.7),l(n,r,t,0,2.05,1.2,4.2,2.4,.12),l(i,r,t,3,.5,1.6,.18,3.2,.18),l(a,r,t,3,.5,3.25,1.05,1.05,1,!0)})}if(i.length){let e=u(new Ja(1,1,1),Hx,i.length,!1),n=u(new Ja(1,1,1),Ux,i.length,!0),r=u(new Ya(1,24),Gx(`tram`,t),i.length,!1);i.forEach((t,i)=>{l(e,i,t,0,2.6,.14,13,.28,2.4),l(n,i,t,5.5,3.2,1.6,.18,3.2,.18),l(r,i,t,5.5,3.2,3.25,1.05,1.05,1,!0)})}return n}var Yx=`3da-windows`;function Xx(){try{let e=(new URLSearchParams(location.search).get(`try`)??``).split(`,`);return e.includes(`windows`)&&localStorage.setItem(Yx,`1`),e.includes(`nowindows`)&&localStorage.setItem(Yx,`0`),localStorage.getItem(Yx)!==`0`}catch{return!0}}var Zx=`3da-rooms`;function Qx(){try{let e=(new URLSearchParams(location.search).get(`try`)??``).split(`,`);return e.includes(`rooms`)&&localStorage.setItem(Zx,`1`),e.includes(`norooms`)&&localStorage.setItem(Zx,`0`),localStorage.getItem(Zx)!==`0`}catch{return!0}}var $x=1e5;function eS(e,t,n){let r=(Math.imul(e,2654435761)^Math.imul(t,2246822507)^Math.imul(n,3266489909))>>>0;return r=Math.imul(r^r>>>15,739982445)>>>0,r=Math.imul(r^r>>>12,695872825)>>>0,((r^r>>>15)>>>0)/4294967296}var tS=0,nS=1,rS=2,iS=3,aS=4,oS=5,sS=[{box:[49.9,-10.7,59,1.8],glass:[.32,.66,.2,.84],bay:[2.8,.8],odds:[.6,.02,0,0]},{box:[36,-9.5,51.3,7.5],glass:[.3,.68,.14,.86],bay:[2.8,.9],odds:[.1,.4,.25,0]},{box:[36.5,7.5,46.5,18.5],glass:[.3,.68,.16,.86],bay:[3,.9],odds:[.05,.5,.15,0]},{box:[46.5,6,71,19],glass:[.26,.72,.3,.78],bay:[3,.9],odds:[.35,.08,0,0]},{box:[41,19,70,180],glass:[.2,.8,.3,.74],bay:[3,.1],odds:[.15,0,0,0]},{box:[24,-130,60,-60],glass:[.3,.68,.24,.82],bay:[3.2,1.1],odds:[.4,.12,0,0]},{box:[-56,-118,24,-34],glass:[.28,.7,.3,.78],bay:[3,1],odds:[.05,.1,.15,.2]},{box:[12,-17,36,60],glass:[.36,.6,.3,.76],bay:[3.6,1],odds:[0,.05,0,.1]},{box:[5,60,36,93],glass:[.28,.72,.3,.78],bay:[3,1],odds:[0,.05,.05,.2]},{box:[18,100,46,146],glass:[.16,.84,.34,.76],bay:[2.6,.5],odds:[0,0,.15,0]},{box:[-11,92,18,142],glass:[.18,.82,.3,.78],bay:[2.8,.7],odds:[0,.15,.05,.05]}],cS=1.5;function lS(e,t){let n=[],r=0;for(let i of sS){let[a,o,s,c]=i.box,l=Math.min(e-a,s-e,t-o,c-t),u=Math.max(0,Math.min(1,(l+cS)/(2*cS)));u>0&&(n.push({habit:i,share:u}),r+=u)}for(let e of n)e.share/=r;return n}function uS(e,t,n=0,r=0){let i=lS(n,r),a=oh({lat:n,lon:r}),o=e=>{let t=0;for(let n of i)if(t+=n.share,e<t)return n.habit;return null},s=(e,t)=>{let[n,r,i,a]=e.odds;return t<n?nS:t<n+r?rS:t<n+r+i?aS:t<n+r+i+a?oS:tS},c=e.getAttribute(`position`),l=e.getAttribute(`aFoot`),u=e.getAttribute(`aHag`),d=e.getAttribute(`aRidge`),f=c.count,p=new Float32Array(f*4),m=new Float32Array(f*4),h=0;for(;h<f;){let e=l.getX(h),n=l.getY(h),r=h,i=1/0,g=1/0,_=-1/0,v=-1/0,y=0;for(;r<f&&l.getX(r)===e&&l.getY(r)===n;){let e=c.getX(r),t=c.getZ(r);i=Math.min(i,e),g=Math.min(g,t),_=Math.max(_,e),v=Math.max(v,t),y=Math.max(y,u.getX(r)),r++}d&&!d.getX(h)&&!d.getY(h)&&d.getW(h)>0&&(y=Math.min(y,d.getW(h)));let b=(_-i)*(v-g),x=a.toLngLat(e,-n),S=Math.round(x.lon*$x),C=Math.round(x.lat*$x),w=eS(S,C,1),T=eS(S,C,2),E=eS(S,C,3),D=o(eS(S,C,4)),O=t.some(e=>e.x>i-10&&e.x<_+10&&-e.y>g-10&&-e.y<v+10),k,A;if(O||y<2.4)k=[0,3.2,0,0],A=[0,0,tS,E];else if(y>26||b>2200)w<.45?(k=[3,3.4,-.01,1.01],A=[.38,.8,iS,E]):(k=[2.2+T*.6,3.3,.14,.86],A=[.22,.82,tS,E]);else if(y>9)D?(k=[D.bay[0]+T*D.bay[1],3.2,D.glass[0],D.glass[1]],A=[D.glass[2],D.glass[3],s(D,w),E]):(k=[2.7+T*.9,3.2,.26,.7+w*.06],A=[.24,.82,w<.35?nS:w<.55?rS:tS,E]);else{let e=Math.max(2.6,Math.min(3.2,y));D?(k=[D.bay[0]+.5+T*D.bay[1],e,D.glass[0]+.03,D.glass[1]-.03],A=[Math.max(D.glass[2],.26),Math.min(D.glass[3],.8),s(D,w),E]):(k=[3.3+T*1.1,e,.3,.66],A=[.34,.76,w<.5?nS:w<.75?rS:tS,E])}for(let e=h;e<r;e++)p.set(k,e*4),m.set(A,e*4);h=r}e.setAttribute(`aWinA`,new Z(p,4)),e.setAttribute(`aWinB`,new Z(m,4))}var dS=`
  float near = clamp(1.0 - max(eu, ev) * 5.0, 0.0, 1.0);
  if (pane * near > 0.004) {
    vec3 nrm = normalize(vec3(vWinNrm.x, 0.0, vWinNrm.z));
    vec3 alongW = vec3(along.x, 0.0, along.y);
    float span = 1.0 + band * 2.0;
    // the ray from the eye, in rooms: across, up, and into the building
    vec3 ray = vWinWorld - cameraPosition;
    vec3 d = vec3(dot(ray, alongW) / (vWinA.x * span), ray.y / vWinA.y, max(-dot(ray, nrm), 0.001) / ${4.5.toFixed(1)});
    d.x = abs(d.x) < 1e-4 ? 1e-4 : d.x;
    d.y = abs(d.y) < 1e-4 ? 1e-4 : d.y;
    vec3 p = vec3(fract(u / span), fv, 0.0);
    vec3 t = (step(0.0, d) - p) / d;
    float tm = min(t.x, min(t.y, t.z));
    vec3 h = p + d * tm;
    // this room's own numbers
    vec2 cell = vec2(floor(u / span), floor(v));
    // whole numbers only (the wall's way and the building's number too), else the slight wobble of what is
    // passed down from the corners shows as speckle
    vec3 seed = vec3(cell, floor(vWinB.w * 97.0 + 0.5) + floor(nrm.x * 2.0 + 0.5) * 3.0 + floor(nrm.z * 2.0 + 0.5) * 7.0);
    vec3 q = fract(seed * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    float r1 = fract((q.x + q.y) * q.z);
    float r2 = fract(r1 * 7.13 + 0.31);
    float r3 = fract(r1 * 13.7 + 0.57);
    float r4 = fract(r1 * 29.3 + 0.11);
    float lit = step(r1, 0.28);
    vec3 paint = r2 < 0.3 ? vec3(0.86, 0.82, 0.72) : r2 < 0.55 ? vec3(0.74, 0.8, 0.82) : r2 < 0.75 ? vec3(0.78, 0.82, 0.7) : vec3(0.9, 0.88, 0.86);
    vec3 flr = r3 < 0.5 ? vec3(0.45, 0.31, 0.2) : r3 < 0.8 ? vec3(0.42, 0.42, 0.44) : vec3(0.55, 0.42, 0.3);
    vec3 room;
    if (tm == t.z) {
      // the back wall, with a picture on some
      room = paint * 0.82;
      float pic = step(0.5, r4) * step(0.38, h.x) * step(h.x, 0.62) * step(0.5, h.y) * step(h.y, 0.7);
      room = mix(room, vec3(0.3, 0.36, 0.42) + r4 * 0.2, pic);
    } else if (tm == t.y) {
      // the floor or the ceiling
      room = d.y < 0.0 ? flr : vec3(0.92, 0.91, 0.88);
    } else {
      room = paint * 0.95;
    }
    // daylight from the window, fading inwards; a lit room more even and warmer
    room *= mix(vec3(mix(1.0, 0.38, h.z)), mix(1.05, 0.8, h.z) * vec3(1.0, 0.9, 0.72), lit);
    // a dark shape part way in, low down: a sofa, a desk
    float tf = 0.55 / d.z;
    vec3 f = p + d * tf;
    float thing = step(0.45, r3) * step(tf, tm) * step(f.y, 0.3) * step(0.15 + r2 * 0.2, f.x) * step(f.x, 0.55 + r2 * 0.3);
    room = mix(room, vec3(0.22, 0.2, 0.2) + r4 * vec3(0.18, 0.08, 0.04), thing);
    // curtains at the sides of the glass, or blinds half down
    float gw = vWinA.w - vWinA.z;
    float cur = step(0.62, r4) * step(band, 0.5) * (1.0 - step(vWinA.z + gw * 0.2, fu) * step(fu, vWinA.w - gw * 0.2));
    float gh = vWinB.y - vWinB.x;
    float blind = step(r4, 0.14) * step(vWinB.y - gh * (0.3 + r2 * 0.4), fv) * (0.85 + 0.15 * step(0.5, fract(fv * 40.0)));
    room = mix(room, r2 < 0.5 ? vec3(0.86, 0.84, 0.78) : vec3(0.55, 0.28, 0.24), cur * 0.9);
    room = mix(room, vec3(0.88, 0.87, 0.84), blind);
    // the glass: darker than the room, and the sky in it at a slant
    float slant = 1.0 - abs(dot(normalize(ray), nrm));
    vec3 seen = mix(room * 0.62, vec3(0.62, 0.72, 0.82), 0.1 + 0.32 * slant * slant);
    float amt = pane * near;
    diffuseColor.rgb = mix(diffuseColor.rgb, seen, amt * 0.95);
    winGlow = room * lit * 0.32 * amt * (1.0 - max(cur, blind) * 0.5);
  }
`;function fS(e){let t=e.onBeforeCompile,n=Qx();e.customProgramCacheKey=()=>n?`bldg-ao-windows-rooms-3`:`bldg-ao-windows-5`,e.onBeforeCompile=(r,i)=>{t.call(e,r,i),r.uniforms.uDusk=np,r.fragmentShader=`uniform float uDusk;
`+r.fragmentShader,r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 aWinA;
attribute vec4 aWinB;
attribute vec2 aFoot;
varying vec4 vWinA;
varying vec4 vWinB;
varying vec2 vWinRel;
varying vec3 vWinNrm;
varying vec3 vWinWorld;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vWinA = aWinA;
vWinB = aWinB;
vWinRel = (modelMatrix * vec4(transformed.x - aFoot.x, 0.0, transformed.z - aFoot.y, 0.0)).xz;
vWinNrm = normalize(mat3(modelMatrix) * objectNormal);
vWinWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec4 vWinA;
varying vec4 vWinB;
varying vec2 vWinRel;
varying vec3 vWinNrm;
varying vec3 vWinWorld;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += winGlow;`).replace(`#include <color_fragment>`,`#include <color_fragment>
vec3 winGlow = vec3(0.0);
// A real slope has no painted axis. Stop the windows below its eaves.
if (abs(vWinNrm.y) < 0.5 && vWinA.x > 0.5 &&
    (vRidge.w <= 0.0 || dot(vRidge.xy, vRidge.xy) > 0.5 || (floor(vHag / vWinA.y) + vWinB.y) * vWinA.y < vRidge.w - 0.15)) {
  // along the wall and up it, counted in bays and floors; along the wall from the building's middle,
  // half a bay on, so that a bay (and on the ground floor a door) sits in the middle of a front
  vec2 along = normalize(vec2(-vWinNrm.z, vWinNrm.x));
  float u = dot(vWinRel, along) / vWinA.x + 0.5;
  float v = vHag / vWinA.y;
  float fu = fract(u);
  float fv = fract(v);
  // soft edges, and the whole pattern fades from far up, so that it does not flicker
  float eu = fwidth(u) * 1.2 + 0.001;
  float ev = fwidth(v) * 1.2 + 0.001;
  float far = clamp(1.0 - max(eu, ev) * 2.2, 0.0, 1.0);
  float kind = vWinB.z;
  float band = step(2.5, kind) * step(kind, 3.5);
  float inU = smoothstep(vWinA.z - eu, vWinA.z + eu, fu) * (1.0 - smoothstep(vWinA.w - eu, vWinA.w + eu, fu));
  float inV = smoothstep(vWinB.x - ev, vWinB.x + ev, fv) * (1.0 - smoothstep(vWinB.y - ev, vWinB.y + ev, fv));
  float win = mix(inU, 1.0, band) * inV;
  // a door in every fourth bay of the ground floor; a banded front has a glass ground floor instead
  float doorBay = step(mod(floor(u), 4.0), 0.5) * step(v, 1.0) * (1.0 - band);
  float door = smoothstep(0.28 - eu, 0.28 + eu, fu) * (1.0 - smoothstep(0.7 - eu, 0.7 + eu, fu)) * (1.0 - smoothstep(0.72 - ev, 0.72 + ev, fv));
  // the glass: a little lighter or bluer from one building to the next
  vec3 glass = mix(vec3(0.11, 0.14, 0.19), vec3(0.2, 0.27, 0.34), vWinB.w);
  float pane = win * (1.0 - doorBay) * far;
  if (uDusk > 0.) winGlow += vec3(1.,.56,.22)*pane*uDusk*step(.30,fract(floor(u)*.381+floor(v)*.72+vWinB.w));
  diffuseColor.rgb = mix(diffuseColor.rgb, glass, pane * 0.82);
${n?dS:``}
  // glazing bars: a pale cross through the middle of the glass
  float bars = step(0.5, kind) * step(kind, 1.5);
  float mu = (vWinA.z + vWinA.w) * 0.5;
  float mv = (vWinB.x + vWinB.y) * 0.5;
  float cross = max(1.0 - smoothstep(0.012, 0.012 + eu, abs(fu - mu)), 1.0 - smoothstep(0.014, 0.014 + ev, abs(fv - mv)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.86, 0.8), cross * win * bars * (1.0 - doorBay) * 0.85 * far);
  // shutters: a strip of colour at each side of the glass
  float shut = step(1.5, kind) * step(kind, 2.5);
  float side = (smoothstep(vWinA.z - 0.1 - eu, vWinA.z - 0.1 + eu, fu) * (1.0 - smoothstep(vWinA.z - eu, vWinA.z + eu, fu))
              + smoothstep(vWinA.w - eu, vWinA.w + eu, fu) * (1.0 - smoothstep(vWinA.w + 0.1 - eu, vWinA.w + 0.1 + eu, fu))) * inV;
  vec3 paint = vWinB.w < 0.34 ? vec3(0.2, 0.36, 0.27) : vWinB.w < 0.67 ? vec3(0.42, 0.25, 0.15) : vec3(0.2, 0.32, 0.47);
  diffuseColor.rgb = mix(diffuseColor.rgb, paint, side * shut * (1.0 - doorBay) * 0.9 * far);
  // a rail: a dark bar across the foot of the window, a little wider than the glass
  float rail = step(3.5, kind) * step(kind, 4.5);
  float railU = smoothstep(vWinA.z - 0.07 - eu, vWinA.z - 0.07 + eu, fu) * (1.0 - smoothstep(vWinA.w + 0.07 - eu, vWinA.w + 0.07 + eu, fu));
  float railV = smoothstep(vWinB.x - ev, vWinB.x + ev, fv) * (1.0 - smoothstep(vWinB.x + 0.09 - ev, vWinB.x + 0.09 + ev, fv));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.1, 0.11), railU * railV * rail * (1.0 - doorBay) * 0.85 * far);
  // a grille: thin upright bars over the glass
  float grille = step(4.5, kind) * step(kind, 5.5);
  float gu = fract((fu - vWinA.z) / max(vWinA.w - vWinA.z, 0.01) * 4.0);
  float gbar = 1.0 - smoothstep(0.1, 0.1 + eu * 6.0, abs(gu - 0.5));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.62, 0.6), gbar * win * grille * (1.0 - doorBay) * 0.6 * far);
  // the door, darker wood or lighter by the building
  vec3 wood = mix(vec3(0.3, 0.17, 0.1), vec3(0.16, 0.2, 0.24), step(0.6, vWinB.w));
  diffuseColor.rgb = mix(diffuseColor.rgb, wood, door * doorBay * 0.9 * far);
}`)},e.needsUpdate=!0}var pS=32;function mS(e){let t=new ba(e,pS,pS);return t.generateMipmaps=!0,t.minFilter=We,t.magFilter=He,t.needsUpdate=!0,t}function hS(e,t){let n=new Uint8Array(4096),r=new Uint8Array(n.length),i=new Float32Array(1024).fill(-1/0),a=e.getAttribute(`position`),o=t=>new q().fromBufferAttribute(a,e.index?.getX(t)??t),s=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)};for(let c=0;c<(e.index?.count??a.count);c+=3){let e=o(c),a=o(c+1).sub(e),l=o(c+2).sub(e),u=new q().crossVectors(a,l),d=u.y;if(!(d<=1e-8)){u.y/=t?2.45:.6,u.normalize();for(let o=0;o<i.length;o++){let c=(o%pS+.5)*2/pS-1-e.x,f=1-(Math.floor(o/pS)+.5)*2/pS-e.z,p=(f*l.x-c*l.z)/d,m=(c*a.z-f*a.x)/d;if(p<0||m<0||p+m>1)continue;let h=e.y+p*a.y+m*l.y;if(h<=i[o])continue;i[o]=h;let g=t?s(u.y/.35)*s((h-.5)/.06):s((u.y-.3)/.6)*s((h-.55)/.07);n[o*4]=Math.round(g*255),n[o*4+3]=255,r.set([u.x,-u.z,u.y].map(e=>Math.round((1+e)*127.5)),o*4),r[o*4+3]=255}}}for(let e=0;e<i.length;e++)i[e]===-1/0&&r.set([128,128,255,255],e*4);return{mask:mS(n),normals:mS(r)}}function gS(e){let t=new zo(2,2).rotateX(-Math.PI/2).translate(0,e,0);return t.dispose=()=>{},t}function _S(e,t){let{mask:n,normals:r}=hS(e,t),i=new $o({map:n,normalMap:r,alphaTest:.4,roughness:.9});return i.customProgramCacheKey=()=>`tree-overhead-1`,i.onBeforeCompile=e=>{Object.assign(e.uniforms,tv()),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uSnow; uniform vec3 uSnowWhite;`).replace(`#include <map_fragment>`,`vec4 crownMask = texture2D(map, vMapUv); diffuseColor.a *= crownMask.a;`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb = mix(diffuseColor.rgb, uSnowWhite, uSnow * crownMask.r);`)},{geometry:gS(t?.45:.5),material:i}}function vS(){let e=new Uint8Array(4096).fill(255);for(let t=0;t<1024;t++){let n=Math.hypot(t%pS+.5-pS/2,Math.floor(t/pS)+.5-pS/2);e[4*t+3]=255*Math.max(0,Math.min(1,pS/2-n))}return{geometry:gS(0),material:new aa({map:mS(e),color:`#000`,transparent:!0,opacity:.2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})}}var yS=new Map;function bS(e,t){let{geometry:n,material:r}=e;return i=>{if(t===`trunk`){e.visible=!i;return}let a=yS.get(t);i&&!a&&(a=t===`shade`?vS():_S(n,t===`fir`),yS.set(t,a)),e.geometry=i?a.geometry:n,e.material=i?a.material:r}}function xS(e,t,n,r,i=!1){return i?!r&&(e?t>220&&n<24:t>265&&n<20):!r&&(e?t>250&&n<20:t>300&&n<16)}var SS=class extends Kr{patches=[];addPatch(e,t,n){let r=n.map(([e,t])=>(e.computeBoundingSphere(),this.add(e),bS(e,t)));this.patches.push({top:e,width:t,swap:r,far:!1})}updateDetail(e,t,n,r,i=!1){for(let a of this.patches){let o=e-a.top,s=r&&xS(a.far,o,a.width*t/Math.max(1,o),n,i);if(s!==a.far){for(let e of a.swap)e(s);a.far=s}}}get distantPatches(){return this.patches.filter(e=>e.far).length}};function CS(){try{return!(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`notrees`)}catch{return!0}}var wS=10,TS=4,ES=.2,DS=.07,OS=.3,kS=9e3;function AS(e,t,n){let r=(Math.imul(e,2654435761)^Math.imul(t,2246822507)^Math.imul(n,3266489909))>>>0;return r=Math.imul(r^r>>>15,739982445)>>>0,r=Math.imul(r^r>>>12,695872825)>>>0,((r^r>>>15)>>>0)/4294967296}var jS=0,MS=1,NS=2,PS=3,FS=4;function IS(e,t,n){let r=document.createElement(`canvas`);r.width=n,r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0}),a=n/(t*2);i.setTransform(a,0,0,-a,t*a,t*a),i.imageSmoothingEnabled=!1;let o=(e,t)=>{i.fillStyle=t,i.beginPath();for(let t of e)for(let e of t.polys)for(let t of[e.outer,...e.holes])if(!(t.length<3)){i.moveTo(t[0][0],t[0][1]);for(let e=1;e<t.length;e++)i.lineTo(t[e][0],t[e][1]);i.closePath()}i.fill(`evenodd`)},s=new Set([`park`,`garden`,`cemetery`,`village_green`,`recreation_ground`,void 0,``]),c=new Set([`grass`,`meadow`,`heath`,`scrub`,`wetland`,`marsh`,`bog`,`fell`]);o(e.filter(e=>e.kind===`green`&&c.has(e.cls)),`rgb(${PS},0,0)`),o(e.filter(e=>e.kind===`green`&&s.has(e.cls)),`rgb(${NS},0,0)`),o(e.filter(e=>e.kind===`forest`),`rgb(${MS},0,0)`),o(e.filter(e=>e.kind===`plaza`||e.kind===`sand`||e.kind===`farmland`||e.kind===`water`||e.kind===`green`&&(e.cls===`pitch`||e.cls===`stadium`||e.cls===`playground`||e.cls===`lawn`)),`rgb(${FS},0,0)`);let l=i.getImageData(0,0,n,n).data,u=new Uint8Array(n*n);for(let e=0;e<u.length;e++)u[e]=l[e*4];return u}function LS(e,t=!1){let{proj:n,half:r}=e,i=IS(e.areas,r,512),a=(e,t)=>{let n=Math.floor((e+r)/(2*r)*512),a=Math.floor((r-t)/(2*r)*512);return n<0||a<0||n>=512||a>=512?jS:i[a*512+n]},o=n.center,s=TS/111320,c=TS/(111320*Math.cos((Math.floor(o.lat)+.5)*Math.PI/180)),l=n.toLngLat(-r,-r),u=n.toLngLat(r,r),d=Math.floor(l.lon/c),f=Math.ceil(u.lon/c),p=Math.floor(l.lat/s),m=Math.ceil(u.lat/s),h=[];for(let t=p;t<=m;t++)for(let i=d;i<=f;i++){let o=AS(i,t,1);if(o>=ES)continue;let l=(i+.15+.7*AS(i,t,2))*c,u=(t+.15+.7*AS(i,t,3))*s,[d,f]=n.toLocal(l,u);if(Math.abs(d)>r-2||Math.abs(f)>r-2)continue;let p=a(d,f);if(p===FS)continue;let m=0;p===MS?m=ES:e.cover&&e.cover.at(l,u)===wS?m=p===PS?OS/2:OS:p===NS&&(m=DS),o>=m||h.push({x:d,y:f,r1:AS(i,t,4),r2:AS(i,t,5),fir:p===MS&&AS(i,t,6)<.3,shade:0})}let g=h.filter(t=>{let n=zS(t)-.8;if(e.blocked(t.x,t.y)||e.onRoad(t.x,t.y))return!1;for(let r=0;r<4;r++){let i=r*Math.PI/2+t.r1;if(e.onRoad(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n)||e.blocked(t.x+Math.cos(i)*n*.7,t.y+Math.sin(i)*n*.7))return!1}return!0}),_=kS/g.length,v=g.length<=kS?g:g.filter(e=>e.r2<_);for(let n of v){t&&a(n.x,n.y)===MS&&(n.edge=RS(n.x,n.y,r,a));let i=HS(n),o=0;for(;o<i;){let t=Math.min(i,o+1)/Math.SQRT2;if(e.blocked(n.x+t,n.y-t)||e.onRoad(n.x+t,n.y-t))break;o=Math.min(i,o+1)}n.shade=o}return v}function RS(e,t,n,r){let i=(e,t)=>Math.abs(e)<n&&Math.abs(t)<n&&r(e,t)!==MS;for(let n=4;n<=24;n+=4)if(i(e-n,t)||i(e+n,t)||i(e,t-n)||i(e,t+n))return 1-(n-4)/24;return 0}var zS=e=>(e.fir?2+1.3*e.r1:2.6+2*e.r1)*(1-.26*(e.edge??0)),BS=.6,VS=.5;function HS(e){let t=zS(e)*(e.fir?.8:1);return(e.fir?US(e)*.4:US(e)-zS(e)*BS)*rC*Math.SQRT2+t}var US=e=>(e.fir?8+5*e.r2:5.5+3.5*e.r2)*(1-.32*(e.edge??0)),WS=[`#5f8f4a`,`#6b9a50`,`#55844a`,`#7aa45a`,`#4f7d43`,`#668f3f`].map(e=>new X(e)),GS=[`#3f6b45`,`#46744a`,`#365f3e`].map(e=>new X(e)),KS=125;function qS(e,t,n,r=!1){if(!e.length)return null;let i=new SS;i.name=`trees`;let a=new Map;for(let t of e){let e=`${Math.floor(t.x/KS)},${Math.floor(t.y/KS)}`,n=a.get(e);n?n.push(t):a.set(e,[t])}let o=n===void 0?0:Math.max(0,Math.min(1,(46-Math.abs(n))/22));for(let e of a.values())iC(i,e,t,o,r);return i}var JS=new $o({roughness:.9,metalness:0,flatShading:!0}),YS=JS.clone(),XS=new $o({roughness:.9,metalness:0,flatShading:!0});nv(JS,!0,.3,.9,[.55,.62]),nv(YS,!0,.3,.9,[.55,.62]),bp(YS,`leaf`),nv(XS,!0,0,.35,[.5,.56]);var ZS=new $a(1,0),QS=new Za(1,1,7).translate(0,.5,0),$S=new Ya(1,10).rotateX(-Math.PI/2),eC=new Xa(.7,1,1,5,1,!0).translate(0,.5,0),tC=new $o({color:`#6b5440`,roughness:1,metalness:0}),nC=new aa({color:`#000`,transparent:!0,opacity:.2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),rC=.55/.78;for(let e of[ZS,QS,$S,eC])e.dispose=()=>{};function iC(e,t,n,r,i){let a=[],o=-1/0,s=0,c=t.filter(e=>!e.fir),l=t.filter(e=>e.fir),u=new vr,d=new Xn,f=new q(0,1,0),p=new X;if(c.length){let e=new ka(ZS,i?YS:JS,c.length);c.forEach((t,i)=>{let a=n(t.x,t.y),o=zS(t),s=US(t);d.setFromAxisAngle(f,t.r2*Math.PI*2),u.compose(new q(t.x,a+s-o*BS,-t.y),d,new q(o,o*BS,o)),e.setMatrixAt(i,u),p.copy(WS[Math.floor(t.r1*977)%WS.length]).offsetHSL(0,0,(t.r2-.5)*.06),r&&p.offsetHSL(r*(.025+.06*t.r2),.09*r,-.035*r),t.edge!==void 0&&p.multiplyScalar(.82+.48*t.edge),e.setColorAt(i,p)}),a.push([e,`leaf`])}if(l.length){let e=new ka(QS,XS,l.length);l.forEach((t,r)=>{let i=n(t.x,t.y),a=zS(t),o=US(t);d.setFromAxisAngle(f,t.r2*Math.PI*2),u.compose(new q(t.x,i+o*.15,-t.y),d,new q(a,o*.62,a)),e.setMatrixAt(r,u),p.copy(GS[Math.floor(t.r1*977)%GS.length]),t.edge!==void 0&&p.multiplyScalar(.82+.48*t.edge),e.setColorAt(r,p)}),a.push([e,`fir`])}let m=new ka(eC,tC,t.length);t.forEach((e,t)=>{let r=n(e.x,e.y);o=Math.max(o,r+US(e)),s=Math.max(s,2*zS(e));let i=e.fir?US(e)*.3:US(e)-zS(e)*BS,a=e.fir?.3:.28+.12*e.r1;u.compose(new q(e.x,r-.2,-e.y),d.identity(),new q(a,i+.2,a)),m.setMatrixAt(t,u)}),a.push([m,`trunk`]);let h=new ka($S,nC,t.length),g=new Xn().setFromAxisAngle(f,-Math.PI/4);t.forEach((e,t)=>{let r=zS(e)*(e.fir?.8:1),i=(e.shade+.6)/2,a=i-.6,o=e.x+a/Math.SQRT2,s=e.y-a/Math.SQRT2;u.compose(new q(o,n(o,s)+.12,-s),g,new q(i,1,Math.min(r,i))),h.setMatrixAt(t,u)}),h.renderOrder=1,a.push([h,`shade`]),e.addPatch(o,s,a)}function aC(e){let t=new Map,{half:n}=e;for(let r of e.areas)if(r.kind===`green`&&(r.wetland||[`wetland`,`marsh`,`bog`,`reedbed`].includes(r.cls??``)))for(let{outer:e,holes:i}of r.polys){let[r,a,o,s]=zp(e);for(let c=Math.floor(Math.max(-n,a)/7);c<Math.min(n,s)/7;c++)for(let a=Math.floor(Math.max(-n,r)/7);a<Math.min(n,o)/7;a++){let r=(a+AS(a,c,7))*7,o=(c+AS(a,c,8))*7;Math.abs(r)>=n||Math.abs(o)>=n||Bp([r,o],e)&&!i.some(e=>Bp([r,o],e))&&t.set(a+c*65536,[r,o,AS(a,c,9)])}}if(!t.size)return null;let r=[...t.values()].sort((e,t)=>e[2]-t[2]).slice(0,512).filter(([t,n])=>!e.onRoad(t,n)&&!e.blocked(t,n));if(!r.length)return null;let i=[];for(let e=0;e<5;e++){let t=e*2.4,n=Math.cos(t),r=Math.sin(t),a=.115*e;i.push(n*a-r*.21,-.12,r*a+n*.21,n*a+r*.21,-.12,r*a-n*.21,n*(a+.54),1.65-a*1.6,r*(a+.54))}let a=new qi;a.setAttribute(`position`,new Fi(i,3)),a.computeVertexNormals();let o=new ka(a,new $o({side:2,roughness:1}),r.length);o.name=`wetland reeds`;let s=new vr,c=new X,l=new X(`#c3ac55`);return r.forEach(([t,n],r)=>{let i=AS(Math.floor(t),Math.floor(n),10),a=.75+i*.65;s.makeRotationY(i*Math.PI*2).scale(new q(a,a,a)),o.setMatrixAt(r,s.setPosition(t,e.ground(t,n),-n)),o.setColorAt(r,c.set(`#64792d`).lerp(l,i))}),o.computeBoundingSphere(),oC.set(o,{matrices:o.instanceMatrix.array.slice(),colors:o.instanceColor.array.slice(),x:0,y:0,radius:1/0}),o}var oC=new WeakMap;function sC(e,t,n,r=0,i=0,a=!1){if(e.visible=!n&&t<(e.visible?370:310),!e.visible)return;let o=oC.get(e);if(!o)return;let s=Math.round(r/32)*32,c=Math.round(i/32)*32,l=a?1/0:Math.ceil(t*1.4/32)*32+32;if(l===o.radius&&(a||s===o.x&&c===o.y))return;o.x=s,o.y=c,o.radius=l;let{matrices:u,colors:d}=o,f=e.instanceColor;e.count=0;for(let t=0;t<u.length/16;t++){let n=u[t*16+12]-s,r=-u[t*16+14]-c;if(n*n+r*r>l*l)continue;let i=e.count++;for(let n=0;n<16;n++)e.instanceMatrix.array[i*16+n]=u[t*16+n];for(let e=0;e<3;e++)f.array[i*3+e]=d[t*3+e]}e.instanceMatrix.needsUpdate=!0,f.needsUpdate=!0}var cC=new Set([`motorway`,`primary`,`secondary`,`tertiary`,`minor`,`service`,`path`]),lC=3.6,uC=2.6,dC=.5,fC=2.6,pC=1.5,mC=32,hC=14,gC=12;function _C(e){let t=(e,t)=>(e+4096)*8192+(t+4096),n=new Map,r=new Float64Array(e.length*4);return e.forEach((e,i)=>{let[a,o,s,c]=zp(e.poly.outer);r.set([a,o,s,c],i*4);for(let e=Math.floor(o/mC);e<=Math.floor(c/mC);e++)for(let r=Math.floor(a/mC);r<=Math.floor(s/mC);r++){let a=t(r,e),o=n.get(a);o?o.push(i):n.set(a,[i])}}),(e,i,a,o)=>{let s=[];for(let c=Math.floor(i/mC);c<=Math.floor(o/mC);c++)for(let l=Math.floor(e/mC);l<=Math.floor(a/mC);l++)for(let u of n.get(t(l,c))??[])a>=r[u*4]&&e<=r[u*4+2]&&o>=r[u*4+1]&&i<=r[u*4+3]&&!s.includes(u)&&s.push(u);return s}}var vC=(e,t)=>Bp(e,t.outer)&&!t.holes.some(t=>Bp(e,t));function yC(e,t){let n=1/0;for(let r of[t.outer,...t.holes])for(let t=0;t<r.length;t++){let i=r[t],a=r[(t+1)%r.length],o=a[0]-i[0],s=a[1]-i[1],c=o*o+s*s,l=c>0?Math.max(0,Math.min(1,((e[0]-i[0])*o+(e[1]-i[1])*s)/c)):0;n=Math.min(n,Math.hypot(e[0]-i[0]-l*o,e[1]-i[1]-l*s))}return n}var bC=16;function*xC(e){let t=0;for(let n=0;n<e.length-1;n++){let[r,i]=e[n],[a,o]=e[n+1],s=Math.hypot(a-r,o-i),c=Math.max(1,Math.ceil(s/bC));for(let l=0;l<c;l++){let u=l/c,d=(l+1)/c,f=n===e.length-2&&l===c-1,p=r+(a-r)*u,m=i+(o-i)*u,h=r+(a-r)*d,g=i+(o-i)*d,_=s/c,v=Math.max(1,Math.ceil(_/dC));yield{x0:Math.min(p,h),y0:Math.min(m,g),x1:Math.max(p,h),y1:Math.max(m,g),get pts(){let e=[];for(let n=0;n<v+ +!!f;n++)e.push({p:[p+(h-p)*n/v,m+(g-m)*n/v],s:t+s*u+_*n/v});return e}}}t+=s}}function SC(e){let t=[];for(let n of xC(e))t.push(...n.pts);return t}function CC(e,t,n){let r=new Map,i=new Map,a=e=>{for(let[t,n]of i){if(e?.has(t))continue;i.delete(t);let a=r.get(t);a?a.push(n):r.set(t,[n])}};for(let r of xC(e)){let e=n(r.x0,r.y0,r.x1,r.y1);if(!e.length)a(null);else for(let{p:n,s:o}of r.pts){let r=new Set;for(let a of e){if(!vC(n,t[a].poly))continue;r.add(a);let e=yC(n,t[a].poly),s=i.get(a);s?(s.s1=o,s.depth=Math.max(s.depth,e)):i.set(a,{s0:o,s1:o,depth:e})}a(r)}}return a(null),r}function wC(e){return e.depth>=Math.min(1.2,.3*(e.s1-e.s0)+.2)}function TC(e,t){let n=e[e.length-1];for(let r=e.length-2;r>=0;r--){let i=e[r],a=Math.hypot(n[0]-i[0],n[1]-i[1]);if(a>=1||r===0&&a>.001)return[n[0]+(n[0]-i[0])/a*t,n[1]+(n[1]-i[1])/a*t]}return null}function EC(e,t,n,r=!1){let i=[],a=0;for(let t=0;t<e.length-1;t++)a+=Math.hypot(e[t+1][0]-e[t][0],e[t+1][1]-e[t][1]);let o=0,s=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n];for(let r=0;r<e.length-1;r++){let a=e[r],c=e[r+1],l=Math.hypot(c[0]-a[0],c[1]-a[1]),u=o+l;if(u>=t&&o<=n&&l>0&&(i.length||i.push(t>o?s(a,c,(t-o)/l):a),i.push(n<u?s(a,c,(n-o)/l):c)),o=u,o>n)break}if(r&&i.length>=2){let r=t<0?TC([...e].reverse(),-t):null,o=n>a?TC(e,n-a):null;r&&i.unshift(r),o&&i.push(o)}return i}function DC(e,t){let n=t/2,r=[];for(let t=0;t<e.length-1;t++){let[i,a]=e[t],[o,s]=e[t+1],c=Math.hypot(o-i,s-a);if(c<.001)continue;let l=-(s-a)/c*n,u=(o-i)/c*n,d=[[i+l,a+u],[i-l,a-u],[o-l,s-u],[o+l,s+u]];if(r.push([qp(d)]),t>0){let e=[];for(let t=0;t<8;t++)e.push([i+Math.cos(t*Math.PI/4)*n,a+Math.sin(t*Math.PI/4)*n]);r.push([qp(e)])}}return r}function OC(e){return Math.max(e.widthM,e.kind===`path`?uC:lC)}function kC(e,t){if(!e.some(e=>e.passage))return e;let n=_C(t);return e.filter(e=>{if(!e.passage)return!0;let r=SC(e.pts);if(r.length<2)return!1;let i=0;for(let{p:e}of r)n(e[0],e[1],e[0],e[1]).some(n=>vC(e,t[n].poly))&&i++;return i>=r.length*.5})}var AC=1;function jC(e,t,n=1/0,r=[]){let i=e.map((e,t)=>t),a=e=>i[e]===e?e:i[e]=a(i[e]),o=e=>[e.pts[0],e.pts[e.pts.length-1]],s=(e,t)=>`${Math.floor(e/AC)},${Math.floor(t/AC)}`,c=new Map;e.forEach((e,t)=>o(e).forEach((e,n)=>{let r=s(e[0],e[1]),i=c.get(r);i?i.push([t,n]):c.set(r,[[t,n]])}));let l=e.map(()=>[!1,!1]);e.forEach((t,n)=>o(t).forEach((t,r)=>{for(let u=-1;u<=1;u++)for(let d=-1;d<=1;d++)for(let[f,p]of c.get(s(t[0]+d*AC,t[1]+u*AC))??[]){if(f===n&&p===r)continue;let s=o(e[f])[p];Math.hypot(s[0]-t[0],s[1]-t[1])>AC||(l[n][r]=!0,i[a(n)]=a(f))}}));let u=e.map(e=>zp(e.pts)),d=r.map(e=>zp(e.pts)),f=(e,t,n)=>e[0]>=t[0]-AC&&e[0]<=t[2]+AC&&e[1]>=t[1]-AC&&e[1]<=t[3]+AC&&FC(e,n)<=AC;e.forEach((t,s)=>o(t).forEach((t,o)=>{(Math.abs(t[0])>n-2||Math.abs(t[1])>n-2)&&(l[s][o]=!0);for(let n=0;n<e.length&&!l[s][o];n++)n!==s&&f(t,u[n],e[n].pts)&&(l[s][o]=!0,i[a(s)]=a(n));for(let e=0;e<r.length&&!l[s][o];e++)f(t,d[e],r[e].pts)&&(l[s][o]=!0)}));let p=new Map;return e.forEach((e,n)=>o(e).forEach((e,r)=>{if(l[n][r])return;let i=a(n),o=p.get(i)??[];o.push({p:e,h:t(e[0],e[1])}),p.set(i,o)})),e.map((e,t)=>{let n=SC(e.pts),r=p.get(a(t))??[];return{pts:e.pts,along:n,len:n.length?n[n.length-1].s:0,deckAt:e=>{let t=0,n=0;for(let i of r){let r=Math.max(Math.hypot(i.p[0]-e[0],i.p[1]-e[1]),.5);t+=1/r,n+=i.h/r}return t?n/t:-1/0},ends:[!l[t][0],!l[t][1]],whole:a(t)}})}function MC(e,t,n,r){let i=-1/0;for(let{p:a,s:o}of e.along)o>=t&&o<=n&&(i=Math.max(i,e.deckAt(a)-r(a[0],a[1])));return i}function NC(e,t,n,r){return MC(e,t,n,r)>=3}function PC(e,t,n){return t.s0<dC&&e.ends[0]||t.s1>e.len-dC&&e.ends[1]?NC(e,t.s0,t.s1,n):!0}function FC(e,t){let n=1/0;for(let r=0;r<t.length-1;r++){let[i,a]=t[r],[o,s]=t[r+1],c=o-i,l=s-a,u=Math.max(0,Math.min(1,((e[0]-i)*c+(e[1]-a)*l)/(c*c+l*l||1)));n=Math.min(n,Math.hypot(i+u*c-e[0],a+u*l-e[1]))}return n}function IC(e,t){let[n,r,i,a]=zp(e.pts),o=t.filter(({box:e})=>i>=e[0]&&n<=e[2]&&a>=e[1]&&r<=e[3]);if(!o.length)return!1;let s=0;for(let{p:t}of e.along)o.some(({deck:e,box:n})=>t[0]>=n[0]&&t[0]<=n[2]&&t[1]>=n[1]&&t[1]<=n[3]&&FC(t,e.pts)<=hC)&&s++;return s>=e.along.length*.8}function*LC(e,t,n,r=1/0){let i=_C(e),a=new Map,o=(t,r,o)=>{let s=OC(t),c=new Set;for(let[l,u]of CC(t.pts,e,i)){let i=e[l];if(!(i.minHeight>fC||o&&!o.has(l)))for(let e of u){if(!wC(e)||r&&!PC(r,e,n))continue;let o=!!r&&i.height<=Math.max(0,MC(r,e.s0,e.s1,n))+gC,u=EC(t.pts,e.s0-dC-1,e.s1+dC+1,o);if(u.length<2)continue;let d=a.get(l)??{roofed:[],open:[],under:[]};o?d.open.push(...DC(u,s+4)):(r?d.under:d.roofed).push(...DC(u,s)),a.set(l,d),c.add(l)}}return c};for(let e of t)cC.has(e.kind)&&!e.bridge&&e.pts.length>=2&&o(e,null);if(!n)return a;yield;let s=t.filter(e=>cC.has(e.kind)&&e.kind!==`path`&&e.bridge&&e.pts.length>=2),c=[],l=new Set,u=jC(s,n,r),d=new Set(u.filter(e=>NC(e,0,e.len,n)).map(e=>e.whole));if(u.forEach((e,t)=>{if(!d.has(e.whole))return;let[n,r,i,a]=zp(e.pts);c.push({deck:e,box:[n-hC,r-hC,i+hC,a+hC]});for(let n of o(s[t],e))l.add(n)}),yield,c.length){let e=t.filter(e=>e.kind===`path`&&e.bridge&&e.pts.length>=2);jC(e,n,r,s).forEach((t,n)=>{if(!IC(t,c))return;let r=e=>{let n=null,r=1/0;for(let{deck:t,box:i}of c){if(e[0]<i[0]||e[0]>i[2]||e[1]<i[1]||e[1]>i[3])continue;let a=FC(e,t.pts);a<r&&([n,r]=[t,a])}if(!n)for(let{deck:t}of c){let i=FC(e,t.pts);i<r&&([n,r]=[t,i])}return n?n.deckAt(e):t.deckAt(e)};o(e[n],{...t,deckAt:r},l)})}return a}var RC=e=>Wp.default.union(e[0],...e.slice(1));function zC(e,t){let n=BC(e,{roofed:[...t.roofed,...t.under],open:t.open});return n||!t.open.length&&!t.under.length||!t.roofed.length?n:BC(e,{roofed:t.roofed,open:[]})}function BC(e,t){let n,r;try{let i=Jp(e.poly);n=Yp(Wp.default.difference(i,RC([...t.roofed,...t.open])),.5);let a=t.roofed.length?Wp.default.intersection(i,RC(t.roofed)):[];a.length&&t.open.length&&(a=Wp.default.difference(a,RC(t.open))),r=Yp(a,.5)}catch{return null}let i=n.map(t=>({...e,poly:t})),a=Math.max(e.minHeight,4);if(e.height-a>=pC)for(let t of r)i.push({...e,poly:t,minHeight:a});return i}async function VC(e,t,n,r,i=1/0){let a=LC(e,t,r,i),o=a.next();for(;!o.done;)await n(),o=a.next();let s=o.value;await n();let c=new Map,l=performance.now();for(let[t,r]of s){let i=zC(e[t],r);i&&c.set(t,i),performance.now()-l>8&&(await n(),l=performance.now())}let u=[];return e.forEach((e,t)=>u.push(...c.get(t)??[e])),{shapes:u,opened:new Set(c.keys())}}var HC=class{roofs;near;constructor(e){this.roofs=e,this.near=_C(e)}over(e,t){return this.roofs.length?this.near(e,t,e,t).some(n=>vC([e,t],this.roofs[n].poly)):!1}within(e,t,n,r){return this.roofs.length>0&&this.near(e,t,n,r).length>0}overNear(e,t,n){return this.roofs.length?[[0,0],[n,0],[-n,0],[0,n],[0,-n]].some(([n,r])=>this.over(e+n,t+r)):!1}},UC=[`tree`,`gifts`,`sled`],WC={tree:[`florist`,`hardware`],gifts:[`books`,`supermarket`],sled:[`post`,`bikes`,`hardware`]};function GC(e,t=[]){return t.includes(`nochristmas`)?!1:t.includes(`christmas`)?!0:e.getMonth()===11&&e.getDate()<=26}function KC(e){return e.map(({gift:e,...t})=>t)}function qC(e,t=[]){return t.includes(`christmas`)?!0:e.getMonth()===11||e.getMonth()===0&&e.getDate()<=6}function JC(e){return`${e.getMonth()===0&&e.getDate()<=6?e.getFullYear():e.getFullYear()+1}-01-06`}var YC=2400,XC=60,ZC=80;function QC(e,t,n,r,i=Math.random,a=UC){let{roads:o}=e,s=o.field(t[0],t[1]);if(!s)return null;let c=e.half-10,l=([e,t])=>Math.abs(e)<c&&Math.abs(t)<c,u=([e,n])=>Math.atan2(n-t[1],e-t[0])*180/Math.PI,d=(e,t)=>{let n=Math.abs(e-t)%360;return n>180?360-n:n},f=(t,n,r)=>{let i=o.nearest(t,n,r,`traffic`),a=i?R(o,e.free,i.line,i.s):null;if(!i||a===null)return null;let c=o.point(i.line,a);if(!l(c))return null;let u=o.route(s,c[0],c[1]);return u&&u.metres>=150&&u.metres<=2400?c:null},p=[],m=a.includes(`tree`)?[]:[n];for(let s of a){let a=UC.indexOf(s),[c,h]=r[Math.min(a,r.length-1)],g=[...m,...p.map(e=>e.at)],_=e=>g.every(t=>Math.hypot(t[0]-e[0],t[1]-e[1])>=ZC)&&Math.hypot(e[0]-t[0],e[1]-t[1])>=ZC,v=g.map(u),y=e=>v.every(t=>d(t,u(e))>=XC),b=(e,r)=>a===0?Math.hypot(e[0]-n[0],e[1]-n[1]):(y(e)?0:1e6)+r*1e4+Math.abs(Math.hypot(e[0]-t[0],e[1]-t[1])-(c+h)/2),x=WC[s],S=e.places.filter(e=>x.includes(e.kind)).map(e=>({p:e,d:Math.hypot(e.x-t[0],e.y-t[1])})).filter(e=>e.d>=c*.8&&e.d<=h*1.2&&l([e.p.x,e.p.y])).filter(e=>a>0||Math.hypot(e.p.x-n[0],e.p.y-n[1])<=520).sort((e,t)=>b([e.p.x,e.p.y],x.indexOf(e.p.kind))-b([t.p.x,t.p.y],x.indexOf(t.p.kind))).slice(0,24),C=null;for(let{p:e}of S){let t=f(e.x,e.y,40);if(t&&_(t)){C={gift:s,at:t,from:e.kind};break}}if(!C){let e=null;for(let n=0;n<14;n++){let n=o.randomPlace(`traffic`,t[0],t[1],c,h,i);if(!n)continue;let[r,a]=o.point(n.line,n.s),s=f(r,a,4);if(!s||!_(s))continue;let l=b(s,0);(!e||l<e.r)&&(e={at:s,r:l})}e&&(C={gift:s,at:e.at,from:null})}if(!C)return null;p.push(C)}return p}var $C=1100;function ew(e,t,n,r=Math.random,i=8,a=[250,550]){let o=n-60,s=(a[0]+a[1])/2,c=e.filter(e=>Math.abs(e.x)<o&&Math.abs(e.y)<o).map(e=>({l:e,d:Math.hypot(e.x-t[0],e.y-t[1])})).filter(e=>e.d>=a[0]&&e.d<=a[1]).sort((e,t)=>+!e.l.street-!t.l.street||Math.abs(e.d-s)-Math.abs(t.d-s)),l=c.filter(e=>e.l.kind===`house`),u=(l.length?l:c).slice(0,i).map(e=>e.l),d=u.slice(0,4);for(let e=d.length-1;e>0;e--){let t=Math.floor(r()*(e+1));[d[e],d[t]]=[d[t],d[e]]}return[...d,...u.slice(4)]}var tw=2.2;function nw(e,t,n,r){let i=Math.hypot(t[0]-e[0],t[1]-e[1]),[a,o]=i>.01?[(t[0]-e[0])/i,(t[1]-e[1])/i]:[0,0];for(let s=1.5;s<=40;s+=1.5){let c=null,l=1/0,u=s<=15?16:Math.ceil(Math.PI*s);for(let d=0;d<u;d++){let f=d/u*Math.PI*2,p=[e[0]+Math.cos(f)*s,e[1]+Math.sin(f)*s];if(i>.01&&(p[0]-e[0])*a+(p[1]-e[1])*o>i||!n(p[0],p[1])||!r(p[0],p[1]))continue;let m=Math.hypot(p[0]-t[0],p[1]-t[1]);m<l&&(l=m,c=p)}if(c)return c}return rw(e,t)}function rw(e,t){let n=t[0]-e[0],r=t[1]-e[1],i=Math.hypot(n,r);if(i<.01)return e;let a=Math.min(tw,i/2)/i;return[e[0]+n*a,e[1]+r*a]}var iw=`3da-xmas`,aw=15;function ow(e){try{let t=e?JSON.parse(e):null;return{trees:(Array.isArray(t?.trees)?t.trees.filter(e=>!!e&&typeof e==`object`&&Number.isFinite(e.lat)&&Number.isFinite(e.lon)&&typeof e.until==`string`&&/^\d{4}-\d{2}-\d{2}$/.test(e.until)):[]).slice(-12).map(e=>({lat:e.lat,lon:e.lon,until:e.until}))}}catch{return{trees:[]}}}function sw(){try{return ow(localStorage.getItem(iw))}catch{return{trees:[]}}}function cw(e){try{localStorage.setItem(iw,JSON.stringify(e))}catch{}}function lw(e,t){let n=Math.cos(e.lat*Math.PI/180);return Math.hypot((e.lat-t.lat)*111320,(e.lon-t.lon)*111320*n)}function uw(e,t){let n=e.trees.filter(e=>lw(e,t)>aw);return n.push({lat:t.lat,lon:t.lon,until:t.until}),{trees:n.slice(-12)}}function dw(e,t){return e.trees.filter(e=>t<=e.until)}var fw=[[7,.75],[7,.25],[7,1.5],[9,.5],[11,.75],[11,.25],[11,1.5],[11,.5],[9,.5],[11,.5],[12,1],[6,1],[9,1],[7,1]],pw={notes:[[2,1],...fw,[2,1],...fw,[14,1],[14,.5],[11,.5],[16,1.5],[14,.5],[14,.5],[12,.5],[12,1.5],[12,.5],[12,.5],[9,.5],[14,1.5],[12,.5],[12,.5],[11,.5],[11,1],[2,1],...fw.slice(0,-1),[7,2]],chords:[[7,1],[2,7],[7,11],[7,13],[2,19],[7,23],[7,25],[0,26],[2,28],[7,34],[7,37],[2,43],[7,47]],beats:49},mw={notes:[[11,1],[11,1],[11,2],[11,1],[11,1],[11,2],[11,1],[14,1],[7,1.5],[9,.5],[11,4],[12,1],[12,1],[12,1.5],[12,.5],[12,1],[11,1],[11,1],[11,.5],[11,.5],[11,1],[9,1],[9,1],[11,1],[9,2],[14,2],[11,1],[11,1],[11,2],[11,1],[11,1],[11,2],[11,1],[14,1],[7,1.5],[9,.5],[11,4],[12,1],[12,1],[12,1],[12,1],[12,1],[11,1],[11,1],[11,.5],[11,.5],[14,1],[14,1],[12,1],[9,1],[7,4]],chords:[[7,0],[0,16],[7,20],[9,24],[2,28],[7,32],[0,48],[7,52],[2,56],[7,60]],beats:64,meter:4},hw={hidden:!1};function gw(){try{return(new URLSearchParams(location.search).get(`try`)??``).split(`,`)}catch{return[]}}function _w(e,t=new Date,n=gw()){return n.includes(`nosnow`)?!1:n.includes(`snow`)?!0:e>=-90&&GC(t,n)}function vw(e){return!hw.hidden&&_w(e)}var yw=2600,bw=1500,xw=.2,Sw=.85,Cw=.12,ww=40,Tw=[.9,-.25],Ew=`
uniform vec2 uDrift;
uniform float uTime;
uniform float uAspect;
uniform float uYaw;
uniform float uSize;
uniform float uPx;
uniform float uBox;
uniform float uFade;
uniform float uRatio;
attribute float aOwn;
varying float vAlpha;

void main() {
  // how far down it is, from near the camera (NEAR) to the ground (1), falling, and again from the top
  float t = fract(position.z + uTime / ${ww.toFixed(1)} * (0.8 + 0.4 * aOwn));
  float f = mix(${Cw.toFixed(2)}, 1.0, t);
  // where it is over the ground, in the screen's half-height at the ground: it stays there as the camera moves
  // (uDrift) and is carried by the wind, swaying a little; within a square box about the middle of the picture,
  // big enough for the picture to turn in it
  vec2 g = (position.xy * 2.0 - 1.0) * uBox + uDrift + 0.012 * vec2(sin(uTime * 0.9 + aOwn * 41.0), cos(uTime * 0.7 + aOwn * 27.0));
  g = mod(g + uBox, 2.0 * uBox) - uBox;
  // on the screen: turned with the picture (up the screen is uYaw), and nearer the edge the nearer it is
  vec2 up = vec2(cos(uYaw), sin(uYaw));
  vec2 right = vec2(sin(uYaw), -cos(uYaw));
  vec2 s = vec2(dot(g, right), dot(g, up)) / f;
  gl_Position = vec4(s.x / uAspect, s.y, 0.0, 1.0);
  // from 1.6 to 18 of the page's pixels, as on a screen of one pixel to each (the test browser's): in the drawing's
  // own pixels a screen of two to each showed the near flakes half as big, and the picture's pixels change in play
  gl_PointSize = clamp(uSize / f * uPx, 1.6 * uRatio, 18.0 * uRatio);
  // in as it comes down from near the camera, out as it lands; the near ones see-through, as they are blurred
  vAlpha = uFade * smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.88, 1.0, t)) * mix(0.5, 0.95, f);
}`,Dw=`
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = vAlpha * (1.0 - smoothstep(0.18, 0.5, d));
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.97, 0.98, 1.0, a);
}`,Ow=class{points;mat;last=null;drift=[0,0];time=0;constructor(e){let t=e?bw:yw,n=new Float32Array(t*3),r=new Float32Array(t);for(let e=0;e<t;e++)n[e*3]=Math.random(),n[e*3+1]=Math.random(),n[e*3+2]=Math.random(),r[e]=Math.random();let i=new qi;i.setAttribute(`position`,new Z(n,3)),i.setAttribute(`aOwn`,new Z(r,1)),this.mat=new Zo({vertexShader:Ew,fragmentShader:Dw,uniforms:{uDrift:{value:[0,0]},uTime:{value:0},uAspect:{value:1},uYaw:{value:Math.PI/2},uSize:{value:.01},uPx:{value:400},uBox:{value:2},uFade:{value:1},uRatio:{value:1}},transparent:!0,depthTest:!1,depthWrite:!1}),this.points=new Va(i,this.mat),this.points.frustumCulled=!1,this.points.renderOrder=1e3,this.points.visible=!1}frame(e,t,n,r,i,a,o=1){let s=kw(n.h);if(this.points.visible=t&&s>0,!this.points.visible){this.last=null;return}let c=Math.max(1,n.h)*Math.tan(r*Math.PI/360),[l,u]=this.last&&Math.hypot(n.x-this.last.x,n.y-this.last.y)<60?[n.x-this.last.x,n.y-this.last.y]:[0,0];this.last={x:n.x,y:n.y};let d=Math.sin(n.tilt)*1.2*e,f=Math.hypot(i,1)*1.05;this.drift=[Aw(this.drift[0]+(Tw[0]*e-l-Math.cos(n.yaw)*d)/c,f),Aw(this.drift[1]+(Tw[1]*e-u-Math.sin(n.yaw)*d)/c,f)],this.time=(this.time+e)%(ww*1e3);let p=this.mat.uniforms;p.uDrift.value=this.drift,p.uTime.value=this.time,p.uAspect.value=i,p.uYaw.value=n.yaw,p.uSize.value=xw/c,p.uPx.value=a,p.uBox.value=f,p.uFade.value=s,p.uRatio.value=o}};function kw(e){return Math.min(1,Math.max(0,(400-e)/250))}function Aw(e,t){return((e+t)%(2*t)+2*t)%(2*t)-t}var jw=1500,Mw=750,Nw=450,Pw=193,Fw=111320,Iw=Mw/Fw,Lw=e=>Mw/(Fw*Math.max(.05,Math.cos(e*Math.PI/180))),Rw=e=>Math.round(e*1e7)/1e7;function zw(e){let t=Math.round(e.lat/Iw)*Iw;return{lat:Rw(t),lon:Rw(Math.round(e.lon/Lw(t))*Lw(t))}}function Bw(e){let t=oh(zw(e)),n=[];for(let e of[0,1,-1])for(let r of[0,1,-1])n.push(zw(t.toLngLat(r*Mw,e*Mw)));return n}function Vw(e){return`${e.lat.toFixed(5)},${e.lon.toFixed(5)}`}Object.assign(xp,{ground:`#d8d2c2`,farmland:`#d6d3b4`,green:`#a8c98a`,forest:`#8fb878`,sand:`#e6d6a8`,plaza:`#cfc9bb`,water:`#6aa6cc`,roadFill:`#565b63`,roadCasing:`#bdb7a8`,path:`#c4bba6`,rail:`#7d766a`});function Hw(e){return e<=18?e:18+(e-18)*.3}function Uw(e,t){let n=(e,t)=>(e+4096)*8192+(t+4096),r=new Map;e.forEach((e,t)=>{let[i,a,o,s]=zp(e.poly.outer);for(let e=Math.floor(a/32);e<=Math.floor(s/32);e++)for(let a=Math.floor(i/32);a<=Math.floor(o/32);a++){let i=n(a,e),o=r.get(i);o?o.push(t):r.set(i,[t])}});let i=new Map;for(let a=0;a<t.lines.length;a++){let o=t.lines[a];if(!(!o.traffic||o.passage||o.tunnel))for(let s=.5;s<o.len;s+=1.5){let o=t.point(a,s);for(let t of r.get(n(Math.floor(o[0]/32),Math.floor(o[1]/32)))??[]){let n=e[t].poly;Bp(o,n.outer)&&!n.holes.some(e=>Bp(o,e))&&i.set(t,(i.get(t)??0)+1)}}}return new Set(i.keys())}var Ww=[[49.8,-10.8,60.9,1.9],[24,122.9,45.6,146],[-47.5,112,-10,179],[5.5,60.8,37,97.4],[-11,95,20.5,119.3],[22.1,113.8,22.6,114.5],[-35,11.7,-17,41],[-17,22,-8,41],[-11.8,30.9,4.7,41.9]];function Gw(e,t){return Ww.some(([n,r,i,a])=>e>=n&&e<=i&&t>=r&&t<=a)}function Kw(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.poi;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==1)continue;let c=String(s.properties.subclass??``),l=c===`bus_stop`?`bus`:c===`tram_stop`?`tram`:c===`subway_entrance`?`subway`:null;if(!l)continue;let u=s.loadGeometry()[0]?.[0];if(!u||u.x<0||u.y<0||u.x>=e.extent||u.y>=e.extent)continue;let d=(i.x+u.x/e.extent)/a*360-180,f=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+u.y/e.extent)/a)))*180/Math.PI,[p,m]=t.toLocal(d,f);Math.abs(p)>n||Math.abs(m)>n||r.push({kind:l,x:p,y:m,name:String(s.properties.name??``)})}}return r}function qw(e,t,n){let r=[`townhall`,`station`,`museum`,`theatre`,`library`,`stadium`,`bus_station`,`ferry_terminal`,`cinema`,`marketplace`,`swimming_pool`,`sports_centre`],i=r.map(e=>[e,(t,n)=>n===e&&(e!==`station`||t===`railway`)]),a=new Map;for(let r of e){let e=r.tile.layers.poi;if(!e)continue;let o=2**r.z;for(let s=0;s<e.length;s++){let c=e.feature(s),l=String(c.properties.name??``).trim();if(c.type!==1||!l||l.length>40)continue;let u=String(c.properties.class??``),d=String(c.properties.subclass??``),f=i.find(([,e])=>e(u,d,l))?.[0];if(!f)continue;let p=c.loadGeometry()[0]?.[0];if(!p||p.x<0||p.y<0||p.x>=e.extent||p.y>=e.extent)continue;let m=(r.x+p.x/e.extent)/o*360-180,h=Math.atan(Math.sinh(Math.PI*(1-2*(r.y+p.y/e.extent)/o)))*180/Math.PI,[g,_]=t.toLocal(m,h);if(Math.abs(g)>n||Math.abs(_)>n)continue;let v=Number(c.properties.rank??99)+Math.hypot(g,_)/1e5,y=a.get(f);(!y||v<y.rank)&&a.set(f,{name:l,x:g,y:_,rank:v})}}let o=new Set;return r.flatMap(e=>a.get(e)??[]).filter(e=>!o.has(e.name)&&!!o.add(e.name)).slice(0,6).map(({name:e,x:t,y:n})=>({name:e,x:t,y:n}))}function Jw(e,t,n,r,i,a){let o=new Kr,s=[],c=[];for(let r of e){if(r.kind===`subway`){let{x:e,y:i,heading:o}=Nx(r.x,r.y,n,a);c.push({x:e,y:i,ground:t(e,i)+eT(t,e,i,4),heading:o});continue}let e=n.nearest(r.x,r.y,40,r.kind===`tram`?`tram`:`drive`)??n.nearest(r.x,r.y,40,`any`),i=0,o=1,l=r.x,u=r.y;if(e){let[t,s]=n.heading({line:e.line,s:e.s,dir:1}),[c,d]=n.point(e.line,e.s);i=Math.atan2(s,t),r.kind===`bus`?{x:l,y:u,side:o}=zx(r.x,r.y,[c,d],[t,s],n.lines[e.line].w,a):o=(r.x-c)*-s+(r.y-d)*t>=0?1:-1}s.push({kind:r.kind,x:l,y:u,ground:t(l,u)+eT(t,l,u,3),heading:i,side:o})}return o.add(Jx(s,i)),o.add(Ix(c,r)),o}var Yw=new Map,Xw=new Ya(3.4,28),Zw=new WeakMap;function Qw(e,t,n){let r=e.kind+!!e.invented,i=Yw.get(r);if(!i){let t=lp(new Wa(Ae(e.kind,!!e.invented)));t.colorSpace=an,Yw.set(r,i=new aa({map:t,transparent:!0,opacity:.75,side:2}))}let a=new _a(Xw.clone(),i);return a.rotation.x=-Math.PI/2,a.position.set(e.x,t(e.x,e.y)+eT(n,e.x,e.y,$w)+.6,-e.y),a}var $w=3.4;function eT(e,t,n,r){let i=e(t,n),a=0;for(let o=0;o<16;o++){let s=o/16*Math.PI*2;for(let o of[.5,1])a=Math.max(a,e(t+r*o*Math.cos(s),n+r*o*Math.sin(s))-i)}return a}function tT(e,t,n){let r=e.grid,i=r.n,a=r.sizeM/(i-1),o=Math.max(0,Math.min(i-1.000001,(t+r.sizeM/2)/a)),s=Math.max(0,Math.min(i-1.000001,(n+r.sizeM/2)/a)),c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=r.elev[l*i+c],p=r.elev[l*i+c+1],m=r.elev[(l+1)*i+c],h=r.elev[(l+1)*i+c+1],g=u+d<=1?f+(p-f)*u+(m-f)*d:h+(m-h)*(1-u)+(p-h)*(1-d);return e.terrain.y(g)}var nT=()=>new Promise(e=>setTimeout(e,0)),rT=class e{centre;model;roads;solids;water;streams;ribbons;stops;signs;buildingCount;static allowed=null;proj;half=jw/2;constructor(e,t,n,r,i,a,o,s,c,l){this.centre=e,this.model=t,this.roads=n,this.solids=r,this.water=i,this.streams=a,this.ribbons=o,this.stops=s,this.signs=c,this.buildingCount=l,this.proj=oh(e),this.sights=tx(this.proj,jw/2),this.tunnels=new Rm(n)}trees;reeds;detail;decorations=[];trials=new Set((new URLSearchParams(typeof location>`u`?``:location.search).get(`try`)??``).split(`,`));original=this.trials.has(`classic`);updateGraphics(e,t,n,r,i,a,o,s=!1,c=this.original,l=0){gp(n,c||l>0),this.reeds&&sC(this.reeds,n,c||l>0,e,t,Math.abs(a)>.001),this.trees?.updateDetail(r,i,Math.abs(a)>.001,!c&&!this.trials.has(`noimpostors`),l>0),this.detail?.update(e,t,n,l>=2?.5:o,!c&&!this.trials.has(`noroofs`),!c&&!this.trials.has(`nobatches`),s,l);for(let e of this.decorations)e.visible=!c&&n<(e.visible?370:310)}services=[];banks=[];garages=[];food=[];places=[];buildings=[];roofs=new HC([]);lots=[];reserved=[];streetNames=[];marks=[];mark(e,t,n,r=!0){let i=Zw.get(e);if(!i){let t=lp(new Wa(e));t.colorSpace=an,Zw.set(e,i=new aa({map:t,transparent:!0,opacity:.75,side:2}))}let a=new _a(Xw.clone(),i);a.rotation.x=-Math.PI/2,a.position.set(t,this.groundY(t,n)+eT((e,t)=>this.groundY(e,t),t,n,$w)+this.solids.tallestNear(t,n,5)+.8,-n);let o={x:t,y:n,icon:e};return this.signs.add(a),this.detail?.trackMarker(a,$w),r&&this.marks.push(o),{remove:()=>{this.detail?.forgetMarker(a),this.signs.remove(a),a.geometry.dispose();let e=this.marks.indexOf(o);e>=0&&this.marks.splice(e,1)}}}sights;tunnels;static async load(t,n,r=!1){let i=(new URLSearchParams(typeof location>`u`?``:location.search).get(`try`)??``).split(`,`),a=!r&&!i.includes(`classic`),o=a&&!i.includes(`plainsurfaces`),s=a&&!i.includes(`nobiomes`),c=a&&!i.includes(`nobatches`)&&Fv()?Ty(t,jw).catch(()=>null):null,[l,u,d,f]=await Promise.all([Ch(t,jw,Pw),xg(yg(t,jw,14)),(CS(),Promise.resolve(null)),o_(t,jw)]),p=Ig(u,t,jw),m=p.features.lines.filter(e=>e.tunnel);p.features.lines=p.features.lines.filter(e=>!e.tunnel);let h=p.features.areas.map(e=>({...e,polys:e.polys.slice()})),g=[];for(let e of Kw(u,oh(t),jw/2-8))e.kind===`subway`&&g.some(t=>t.kind===`subway`&&Math.hypot(t.x-e.x,t.y-e.y)<14)||g.push(e);await nT();let _=p.tallShare,v=e=>(_.get(e)??1)<gv,y=oh(t),b=p.buildings.map(e=>!e.heightKnown||Ey(e.height)),x=cx(p.buildings,p.heights,y,(e,t,n)=>{let r=y.toLngLat(t,n);return v(e)&&_v(r.lat,r.lon)}),S=p.buildings.map((e,t)=>({poly:e.poly,height:Hw(e.height),minHeight:Hw(e.minHeight),estimated:!1,heightKnown:!0,id:e.id,realHeight:e.height,tile:e.tile,whole:e.whole,floors:b[t]}));fx(l,S,p.features.sea);let C=yb(p.features.areas,jw/2),w=qb(p.features.areas),T=hm(p.features.areas,p.features.lines,p.features.sea??[],jw/2);_m(l,T,p.features.sea??[]),await nT();let E=new Set(kC(p.features.lines,S));for(let e of p.features.lines)e.passage&&!E.has(e)&&e.kind!==`path`&&m.push({...e,passage:!1,tunnel:!0});p.features.lines=p.features.lines.filter(e=>E.has(e));let{shapes:D}=await VC(S,p.features.lines,nT,(e,t)=>_h(l,e,t),jw/2);await nT();let O=new nb(l,n,`#ffcc00`);O.overlay.cut=T.map(e=>e.poly),O.terrain.surface.material.alphaTest=.5,O.setExaggeration(1),O.showPin(!1),O.terrain.walls.visible=!1,O.terrain.surface.castShadow=!1,O.terrain.base.visible=!1,Vb()||Ub(O.terrain.surface.material,n),await nT(),o&&bp(O.terrain.surface.material,`ground`);let k=tx(y,800),A=a&&!i.includes(`nomonuments`)?$v(k):[],j=Xx();j&&(O.onBuildings=e=>{uS(e.geometry,k,t.lat,t.lon),fS(e.material)});let M=A.length?D.map(e=>ey(e.whole??e.poly,A)):[];O.setBuildingSpecs(M.length?D.map((e,t)=>ty(e,M[t])):D);let N=O.buildingLayer;N&&o&&bp(N.mesh.material,`roof`);let P=new Set,F=new Map;if(N&&A.length){let{specs:e,build:t}=N,n=t.geometry.getAttribute(`aWinA`);e.forEach((e,r)=>{let i=M[r];if(i){if(P.add(e.poly),ny(t,r,i),(i.kind===`arch`||i.kind===`gate`)&&e.minHeight<1){let e=F.get(i)??[];e.push(t.buildingGround[r]-l.min),F.set(i,e)}if(n)for(let e=t.starts[r];e<t.starts[r+1];e++)n.setX(e,0)}})}await nT();let I=Mb(p.features.areas,jw/2);O.overlay.snow=vw(t.lat),O.setFeatures(p.features);let ee=Mv(p.colours,y,v,f);O.setBuildingTint((e,t,n)=>{if(P.has(n.poly))return Qv;if(n.whole){let[r,i,a,o]=zp(n.whole.outer);[e,t]=[(r+a)/2,(i+o)/2]}return ee.house(e,t,n)??ee.at(e,t,n.id,n.tile)}),O.roofCounts=ee.counts,O.heightCounts=x,await nT();let te=new ne([...p.features.lines,...m],jw/2,Gw(t.lat,t.lon));await nT();let re=Uw(S,te),ie=new lb([...p.features.areas,{kind:`water`,polys:C.map(e=>e.poly)}],p.features.lines,p.features.sea??[],jw,w.map(e=>e.poly)),ae=gm(T),L=await Qm(te,(e,t)=>tT(O,e,t),nT,(e,t)=>ie.at(e,t),ae,o);O.group.add(L),await nT();let oe=S.filter((e,t)=>!re.has(t)),se=new ob(D);Vm(O.terrain.surface.geometry);let ce=Jw(g,(e,t)=>tT(O,e,t),te,wx(t.lat,t.lon),`picture`,Gw(t.lat,t.lon));O.group.add(ce);let le=Tb(C,(e,t)=>tT(O,e,t));le&&ce.add(le);let ue=Bb(I,(e,t)=>tT(O,e,t));ue&&ce.add(ue);let de=$b(w,(e,t)=>tT(O,e,t));de&&ce.add(de);let fe=Fm(te),pe=gm(w.map(e=>({poly:e.poly,quay:!0}))),me=Em(T,O.grid,(e,t)=>tT(O,e,t),jw/2,(e,t)=>fe(e,t)||pe(e,t),a&&!i.includes(`plainwater`),s,o);me&&ce.add(me);let he=Mm(te,(e,t)=>tT(O,e,t),ae);he&&ce.add(he);let ge,_e=null;if(CS()){await nT();let e=new ub(p.features.lines),n={proj:oh(t),half:jw/2,areas:h,cover:d,ground:(e,t)=>tT(O,e,t),onRoad:(e,t)=>te.onRoad(e,t),blocked:(t,n)=>se.inside(t,n)||ie.at(t,n)||e.at(t,n)||fe(t,n)||pe(t,n)},r=LS(n,s&&!i.includes(`plainleaves`));s&&(_e=aC(n),_e&&ce.add(_e));let c=qS(r,(e,t)=>tT(O,e,t),a&&!i.includes(`plainleaves`)?t.lat:void 0,o&&!i.includes(`plainleaves`));se.addPosts(r.map(e=>({x:e.x,y:e.y,r:VS}))),c&&(ce.add(c),ge=c),O.treeCount=r.length}let R=new e(t,O,te,se,ie,new ub(p.features.lines),L,g,ce,S.length);R.trees=ge,_e&&(R.reeds=_e);for(let[e,t]of F){if(t.length<4||Math.max(Math.abs(e.x),Math.abs(e.y))>R.half-40)continue;t.sort((e,t)=>e-t);let n=ry(e,t[Math.floor(t.length/2)]);O.group.add(n),R.decorations.push(n)}if(N&&a&&!i.includes(`nobatches`)){let e={proj:y,satellite:f,sights:k,outlines:p.outlines};c&&c.then(t=>{e.mapped=t}),R.detail=new ly(O,N,c?{input:e,monuments:A,worker:!i.includes(`noworker`),equipment:!i.includes(`noequipment`),windows:j?e=>uS(e,k,t.lat,t.lon):void 0,tint:(e,t,n)=>{if(n.whole){let[r,i,a,o]=zp(n.whole.outer);[e,t]=[(r+a)/2,(i+o)/2]}return ee.house(e,t,n,!0)??ee.at(e,t,n.id,n.tile)}}:null),await nT()}R.buildings=D.filter(e=>e.minHeight<=2.6),R.roofs=new HC(D.filter(e=>e.minHeight>2.6&&e.minHeight<12)),te.cover((e,t)=>R.roofs.over(e,t),(e,t,n,r)=>R.roofs.within(e,t,n,r)),R.streetNames=_x(u,R.proj,jw/2),R.reserved=H(u,R.proj,jw/2);let ve=be(u,R.proj,1e9),z=jw/2-8;for(let e of[...ve.filter(e=>Math.abs(e.x)<z&&Math.abs(e.y)<z),...Oe(ve,R.proj,z,te)])R.services.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<(t.kind===e.kind?250:70))||R.services.push(e);let B=xe(u,R.proj,1e9);for(let e of[...B.filter(e=>Math.abs(e.x)<z&&Math.abs(e.y)<z),...Oe(B,R.proj,z,te,[`bank`])])!R.banks.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<250)&&!R.services.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<70)&&R.banks.push(e);let V=Se(u,R.proj,1e9);for(let e of[...V.filter(e=>Math.abs(e.x)<z&&Math.abs(e.y)<z),...Oe(V,R.proj,z,te,[`garage`])])!R.garages.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<400)&&![...R.services,...R.banks].some(t=>Math.hypot(t.x-e.x,t.y-e.y)<70)&&R.garages.push(e);R.places.push(...Ne(u,R.proj,z));let we=Ce(u,R.proj,1e9),Te=Oe(we.map(e=>({...e,kind:`food`})),R.proj,z,te,[`food`]).map(e=>({...e,food:`restaurant`})),Ee=new ye(60);for(let e of[...we.filter(e=>Math.abs(e.x)<z&&Math.abs(e.y)<z),...Te])Ee.near(e.x,e.y,60)||(R.food.push(e),Ee.add(e));for(let e of R.services){let t=Qw(e,(e,t)=>tT(O,e,t)+se.tallestNear(e,t,5)+.2,(e,t)=>tT(O,e,t));ce.add(t),R.detail?.trackMarker(t,$w)}R.sights.length||R.sights.push(...qw(u,R.proj,jw/2-8)),await nT();let De=R.sights.map(e=>[e.x,e.y]);return R.lots=wf(oe.filter(e=>e.minHeight<1).map(e=>({poly:e.poly,height:e.realHeight,id:e.id})),{areas:p.features.areas,lines:p.features.lines,keepClear:[...De,...R.services.map(e=>[e.x,e.y]),...R.banks.map(e=>[e.x,e.y]),...R.garages.map(e=>[e.x,e.y]),...R.reserved.map(e=>[e.x,e.y])],sights:De,streets:vx(u,R.proj,jw/2),half:jw/2}),R}get leftHand(){return Gw(this.centre.lat,this.centre.lon)}get thin(){return this.buildingCount<150||this.roads.streetKm<5||this.buildingCount/this.roads.streetKm<4}groundY(e,t){return tT(this.model,e,t)}inWater(e,t){return this.water.at(e,t)&&!this.roads.onRoad(e,t)}inStream(e,t){return this.streams.at(e,t)&&!this.roads.onRoad(e,t)}free(e,t,n){if(Math.abs(e)>this.half-6||Math.abs(t)>this.half-6||this.solids.inside(e,t)||this.inWater(e,t))return!1;let r={x:e,y:t};return!this.solids.push(r,n)}needsRecentre(t,n){if(Math.hypot(t,n)<=Nw)return null;let r=zw(this.proj.toLngLat(t,n));return e.allowed&&!e.allowed.has(Vw(r))||Vw(r)===Vw(this.centre)?null:r}dispose(){this.detail?.dispose();for(let e of this.decorations)e.geometry.dispose(),e.material.dispose();ih(this.ribbons),this.signs.traverse(e=>e.geometry?.dispose()),this.signs.traverse(e=>e.isInstancedMesh&&e.dispose()),this.model.dispose()}};export{jf as $,K_ as A,Vo as At,Gm as B,ue as Bt,qC as C,Ro as Ct,Ex as D,Bo as Dt,uw as E,Xn as Et,Ch as F,Pe as Ft,Df as G,_e as Gt,dp as H,ge as Ht,oh as I,he as It,Vf as J,ae as Jt,Tf as K,D as Kt,qm as L,se as Lt,Sg as M,q as Mt,xg as N,je as Nt,wx as O,an as Ot,yg as P,Fe as Pt,Ef as Q,rh as R,me as Rt,cw as S,$o as St,JC as T,zo as Tt,up as U,R as Ut,Bp as V,le as Vt,op as W,Ae as Wt,Nf as X,Rf as Y,L as Yt,Lf as Z,ew as _,Cs as _t,eT as a,fd as at,QC as b,_a as bt,Ow as c,qi as ct,$C as d,Za as dt,Mf as et,UC as f,Xa as ft,GC as g,Kr as gt,pw as h,Fi as ht,Vw as i,hd as it,o_ as j,Ho as jt,Ty as k,ei as kt,hw as l,Ya as lt,YC as m,Or as mt,rT as n,Pf as nt,Bw as o,Ja as ot,mw as p,Rs as pt,Of as q,b as qt,zw as r,Ff as rt,Sw as s,Z as st,jw as t,If as tt,vw as u,X as ut,sw as v,ka as vt,nw as w,Fs as wt,dw as x,aa as xt,KC as y,vr as yt,Km as z,pe as zt};