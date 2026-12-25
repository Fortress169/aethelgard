const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch(),cx=await b.newContext({...devices['iPhone 16'],viewport:{width:393,height:852},deviceScaleFactor:2,serviceWorkers:'block'}),p=await cx.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('http://localhost:8123/?probe=8');await p.waitForTimeout(1400);
await p.evaluate(()=>{const E=AG.Expedition,S=AG.Save.state;AG.UNLOCKS.forEach(u=>{S.unl[u.id]=1;});S.ex=99;S.tut.seen=new Proxy(S.tut.seen||{},{get:(t,k)=>k==='toJSON'?undefined:1});S.run=null;E.start(8,AG.MUSTER.ids.slice());const r=E.run();r.army=AG.MUSTER.ids.slice(0,4).map((id,i)=>({u:100+i,id,st:1}));r.nextU=200;r.free=0;delete r.ch;delete r.gl;r.recruit=false;AG.UI.go('expedition');});await p.waitForTimeout(1500);
await p.addStyleTag({content:`:root{--sat:59px!important;--sab:34px!important}
.wa .kicker{margin-bottom:0}
.wa-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.wk{position:relative;display:flex;flex-direction:column;align-items:stretch;height:262px;padding:0;margin:0;border:0;border-radius:14px;background:linear-gradient(180deg,#fffaf0,#fbeecd);color:var(--ink);box-shadow:inset 0 0 0 2px #b98a4a,0 3px 0 #8f6530,0 5px 10px rgba(60,30,0,.28);cursor:pointer;text-align:center}
.wk .a{position:relative;height:104px;margin:4px 4px 0;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 54%,#fff 0,#fff8 34%,#fff0 70%),linear-gradient(135deg,var(--bg,#f3e6c8),var(--bg2,var(--bg,#f3e6c8)));box-shadow:inset 0 0 0 1px rgba(110,67,29,.22)}
.wk .a::before{content:'';position:absolute;left:-30px;right:-30px;top:-30px;bottom:-30px;background:repeating-conic-gradient(from 0deg at 50% 53%,var(--fc,#b98a4a) 0 9deg,transparent 9deg 24deg);opacity:.14;-webkit-mask:radial-gradient(circle at 50% 53%,#000 10%,transparent 62%);mask:radial-gradient(circle at 50% 53%,#000 10%,transparent 62%)}
.wk .a img{position:absolute;left:0;right:0;top:14px;margin:0 auto;width:82px;height:82px;object-fit:contain;filter:drop-shadow(0 4px 4px rgba(60,30,0,.35))}
.wk .f{position:absolute;left:5px;top:5px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;box-shadow:0 0 0 1.5px #fff,0 1px 3px rgba(0,0,0,.4)}.wk .f.r{left:auto;right:5px}.wk .f svg{width:13px;height:13px;fill:#fff;display:block}
.wk b{height:36px;padding:0 3px;display:grid;place-items:center;align-content:center;font:700 14.5px/16px var(--head);color:#2a1808;margin-top:4px}
.wk p{margin:0;padding:0 6px;height:76px;padding-top:2px;box-sizing:border-box;font:600 13.5px/18px var(--body);color:#5a4024;text-wrap:balance}
.wk .s{height:32px;margin:2px 4px 4px;border-radius:9px;background:rgba(160,106,34,.13);display:grid;place-items:center}
.wk .s .sp-shape{gap:2px}.wk .s .sp-shape u,.wk .s .sp-shape s{width:7px;height:7px;margin:0;border-radius:2px;background:#9a6a30}.wk .s .sp-shape s{background:none}
.wk.on{background:linear-gradient(180deg,#fffdf0,#ffeaa6);box-shadow:inset 0 0 0 2.5px #c98a12,0 0 0 2px #ffd24a,0 4px 0 #9a6a1c,0 0 14px 2px rgba(255,190,60,.7)}
.wd2{position:relative;height:136px;margin-top:14px;border-radius:13px;background:#fdf4de;box-shadow:inset 0 0 0 1.5px #d3b27a;padding:0 14px;display:flex;flex-direction:column;justify-content:center;text-align:left}
.wd2.on::before{content:'';position:absolute;top:-6.5px;left:var(--x);width:13px;height:13px;margin-left:-6.5px;background:#fdf4de;border:solid #d3b27a;border-width:1.5px 0 0 1.5px;transform:rotate(45deg);box-sizing:border-box}
.wd2 dl{margin:0;display:grid;grid-template-columns:50px 1fr;gap:7px 12px;align-items:baseline}
.wd2 dt{font:800 11.5px/18px var(--body);letter-spacing:.04em;color:#a06a22;text-transform:uppercase;margin:0;text-align:left;white-space:nowrap}
.wd2 dd{margin:0;font:600 14px/18px var(--body);color:#4a3420;text-align:left;text-wrap:pretty}.wd2 dd b{font-weight:800;color:#2a1808}
.wd2.leer{align-items:center;text-align:center;font:600 14px/19px var(--body);color:#8a6a42}
.wa .gf-note{margin:10px 0 8px}`});
const HA='Helden, deren Ausrüstung es berührt';
const T={f_leuchtpilz:['Heilt den Helden und vergiftet den Gegner','Alle <b>4 Sekunden</b>','Heilt <b>2 %</b> des vollen Lebens und vergiftet: jede Sekunde <b>4 %</b> des Angriffs als Schaden, bis der Kampf endet',HA],
f_jagdhorn:['Lässt den Helden schneller zuschlagen','Bei <b>Kampfbeginn</b>, nach jedem <b>besiegten Gegner</b> und alle <b>5 Sekunden</b>','<b>42 %</b> mehr Tempo, 5 Sekunden lang',HA],
f_jungbrunnen:['Heilt den Helden immer wieder kräftig','Alle <b>3 Sekunden</b>','Heilt <b>14 %</b> des vollen Lebens',HA],
f_dornenranke:['Sticht zurück, wenn der Held getroffen wird','x','x',HA],
f_schlangenranke:['Vergiftet jeden, der den Helden trifft','Wenn der Held <b>getroffen</b> wird, höchstens alle <b>3 Sekunden</b>','x',HA],
f_waechterauge:['Lässt einen Großangriff ins Leere gehen','x','x',HA]};
const Z=[['1',['f_leuchtpilz','f_jagdhorn','f_jungbrunnen'],null],['2',['f_leuchtpilz','f_jagdhorn','f_jungbrunnen'],'f_leuchtpilz'],['3',['f_leuchtpilz','f_jagdhorn','f_jungbrunnen'],'f_jagdhorn']];
for(const [n,ids,sel] of Z){
 console.log(n,await p.evaluate(([T,ids,sel])=>{document.querySelectorAll('.sheet-wrap').forEach(x=>x.remove());
  const card=id=>{const f=AG.famsOf(id);return `<button class="wk${id===sel?' on':''}" style="${AG.famVars(id)}"><span class="a"><img src="${AG.iconSrc(AG.FINDS[id].icon)}">${f.map((x,i)=>`<i class="f${i?' r':''}" style="background:${AG.FAMS[x].col}">${AG.famSvg(x)}</i>`).join('')}</span><b>${AG.FINDS[id].name}</b><p>${T[id][0]}</p><span class="s">${AG.shapeGlyph(id,0,7)}</span></button>`;};
  const i=ids.indexOf(sel),t=T[sel];
  const s=AG.UI.sheet(`<div class="kicker center">Kampf gewonnen</div><h2 class="sheet-title">Wähle ein Fundstück</h2><div class="wa-g">${ids.map(card).join('')}</div>`
   +(sel?`<div class="wd2 on"><dl><dt>Wann</dt><dd>${t[1]}</dd><dt>Was</dt><dd>${t[2]}</dd><dt>Wem</dt><dd>${t[3]}</dd></dl></div>`:`<div class="wd2 leer">Tippe ein Stück an,<br>dann steht hier ganz genau, was es kann.</div>`)
   +`<p class="gf-note">Es liegt danach kostenlos in deinem Angebot.</p><div class="mx-row"><button class="mx-btn wood">Rucksack</button><button class="mx-btn ${sel?'gold':'wood'}" data-a="take">${sel?'Nehmen':`Keins <small>+2</small>${AG.icon('i-star')}`}</button></div>`,{center:true,noClose:true,cls:'narrow station gift wa'});
  const D=s.el.querySelector('.wd2'),W=[...s.el.querySelectorAll('.wk')];if(sel){const c=W[i].getBoundingClientRect(),d=D.getBoundingClientRect();D.style.setProperty('--x',(c.left+c.width/2-d.left)/(d.width/D.offsetWidth)+'px');}
  const out=[];s.el.querySelectorAll('.wk p,.wk b,.wk .s,.wd2').forEach(x=>{const r=document.createRange();r.selectNodeContents(x);const q=r.getBoundingClientRect(),z=x.getBoundingClientRect();if(q.top<z.top-1||q.bottom>z.bottom+1||q.left<z.left-1||q.right>z.right+1)out.push(x.className+x.textContent.slice(0,24)+' '+Math.round(q.height)+'/'+Math.round(z.height));});
  const dl=D.querySelector('dl');return JSON.stringify({out,dl:dl&&dl.offsetHeight,w:W.map(x=>x.offsetWidth+'x'+x.offsetHeight),h:s.el.querySelector('.sheet')?.offsetHeight||s.el.offsetHeight});},[T,ids,sel]));
 await p.waitForTimeout(700);await p.screenshot({path:'n'+n+'.png'});}
console.log(e);await b.close();})();
