// Gemeinsames für die Skizzen 70 bis 73: echtes Spiel starten, Begleiter und Marken darüberlegen
const {chromium,devices}=require('playwright');
exports.CSS=`
:root{--sat:59px!important;--sab:34px!important}
.weg{position:absolute;z-index:50;display:flex;align-items:center;gap:17px;box-sizing:border-box;padding:0 16px 0 10px;color:#3d2107}
.weg>.hi{position:absolute;inset:0;border-radius:9px;background:linear-gradient(180deg,#fff6df,#f3dfb2)}
.weg>.ra{position:absolute;inset:-6px -7px;border:16px solid transparent;border-image:url(assets/ui/panel.webp) 110 / 16px stretch;filter:drop-shadow(0 4px 7px rgba(10,5,0,.6))}
.weg>.kopf{position:relative;flex:none;width:66px;height:66px;border-radius:50%;background:url(assets/encounters/wanderer.webp) -55px -31px / 208px auto;box-shadow:0 0 0 2px #fff3cf,0 0 0 4.5px #b67a26,0 0 0 6px #5b3310,0 3px 7px rgba(40,20,0,.5)}
.weg>.wo{position:relative;flex:1;min-width:0}
.weg h4{margin:0;font:800 17px/20px var(--head);letter-spacing:.01em}
.weg p{margin:2px 0 0;font:600 14.5px/18px var(--body);color:#4d3014;text-wrap:pretty}
.weg .pk{position:absolute;right:-7px;bottom:-6px;height:21px;padding:0 7px;border-radius:11px;font:800 12.5px/21px var(--body);color:#fff3cf;background:#6b3a12;box-shadow:0 0 0 2px #fff3cf,0 2px 4px rgba(30,15,0,.5)}.weg .pk.ok{background:#3f9a3a;color:#fff}
.zeig{position:absolute;inset:0;width:100%;height:100%;z-index:40;pointer-events:none}`;
exports.open=async(url,PORT)=>{const b=await chromium.launch(),cx=await b.newContext({...devices['iPhone 16'],viewport:{width:393,height:852},deviceScaleFactor:2,serviceWorkers:'block'}),p=await cx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${process.env.PORT}/${url}`);await p.waitForTimeout(1200);await p.addStyleTag({content:exports.CSS});
await p.evaluate(()=>{AG.Unlock.card=()=>{};AG.Unlock.check=()=>{};document.querySelectorAll('.sheet-wrap').forEach(e=>e.remove());AG.Save.write=()=>{};if(AG.Save.state.tut)AG.Save.state.tut.done=1;
 window.weg=(host,box,h,t,pk)=>{const d=document.createElement('div');d.className='weg';d.style.cssText=box;d.innerHTML=`<i class="hi"></i><i class="ra"></i><div class="kopf">${pk?`<b class="pk ${pk==='✓'?'ok':''}">${pk}</b>`:''}</div><div class="wo"><h4>${h}</h4><p>${t}</p></div>`;host.appendChild(d);return d;};
 // Felder einer Reihe oder Spalte auf dem Brett zum Leuchten bringen
 window.felder=(L,zug)=>{const B=AG.Battle,cv=B.cv.getBoundingClientRect(),st=document.getElementById('stage').getBoundingClientRect(),X=cv.left-st.left,Y=cv.top-st.top;const q=(r,c)=>{const e=.44,P=[[-e,-e],[-e,e],[e,e],[e,-e]].map(([a,b])=>B.tile(r+a,c+b));return P.map(p=>`${(X+p.x).toFixed(1)},${(Y+p.y).toFixed(1)}`).join(' ');};
  let s='<defs><filter id="gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs>';L.forEach(([r,c])=>{s+=`<polygon points="${q(r,c)}" fill="none" stroke="#ffc94a" stroke-width="7" stroke-linejoin="round" opacity=".75" filter="url(#gl)"/><polygon points="${q(r,c)}" fill="rgba(255,214,102,.34)" stroke="#fff0b8" stroke-width="2.2" stroke-linejoin="round"/>`;});
  if(zug){const a=zug.von.bench!=null?B.benchSlot(zug.von.bench):B.tile(...zug.von.f),z=B.tile(...zug.nach),x1=X+a.x,y1=Y+a.y-20,x2=X+z.x,y2=Y+z.y-6,mx=(x1+x2)/2-(zug.bog||34),my=(y1+y2)/2;
   for(let i=1;i<=9;i++){const t=i/9.6,u=1-t,px=u*u*x1+2*u*t*mx+t*t*x2,py=u*u*y1+2*u*t*my+t*t*y2;s+=`<circle cx="${px}" cy="${py}" r="${i===9?9:2.2+i*.32}" fill="#fff6cf" opacity="${i===9?1:.35+i*.06}" ${i===9?'stroke="#ffc94a" stroke-width="3"':''}/>`;}}
  const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('class','zeig');v.innerHTML=s;B.el.appendChild(v);};
});return{b,p};};
