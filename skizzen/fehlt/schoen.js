// „Was fehlt?“ gemalt: K = Holztafel mit zwei Goldfassungen und Kette, B = Seite aus dem Zauberbuch. argv: Zielpfad, Varianten
const {auf}=require('./szene.js');(async()=>{const {b,p,errs}=await auf();
const LAGE={igel:[[['igelkoenig',0,0],['kael:schattenbiss',1,0,0],['spukuhr',2,0,1],['fliegenpilz',0,1,3],['bombenpilz',2,1],['irrlicht',1,3],['bram:klanhammer',2,3,1]],'igelkoenig'],da:[[['igelkoenig',0,0],['irrlicht',1,2],['spukuhr',2,0,1],['kael:schattenbiss',0,1,0],['jungbrunnen',1,1,2],['bram:klanhammer',2,3,1]],'spukuhr']};LAGE.uhr=[LAGE.igel[0],'spukuhr'];LAGE.pilz=[LAGE.igel[0],'fliegenpilz'];
await p.addStyleTag({content:`
.sp-need,.sp-miss.wo,.sp-card .plus.ps{display:none!important}
.sp-info.k{padding:0!important;display:block!important;position:relative;overflow:visible!important;background:none!important;box-shadow:none!important}
.k *{box-sizing:border-box;margin:0}.k img{display:block}
.k .bg{position:absolute;inset:-5px -6px;filter:drop-shadow(0 3px 5px rgba(50,25,5,.5))}
.kk .bg,.holz::before{border:21px solid transparent;border-image:url(assets/ui/panel.webp) 130 fill/21px stretch}
.holz::before{content:'';position:absolute;inset:-5px -6px;filter:drop-shadow(0 3px 5px rgba(50,25,5,.5));z-index:0}
.k .fa{position:absolute;z-index:2;top:11px;width:80px;height:80px;background:url(assets/ui/btn_round.webp) center/contain no-repeat;display:grid;place-items:center}
.k .fa.l{left:28px}.k .fa.r{right:28px}
.k .fa .lo{position:absolute;inset:9.5px;border-radius:50%}
.k .fa.on .lo{background:radial-gradient(circle at 50% 45%,#ffedb0,#f0b84a 48%,#9c5a1c 88%);box-shadow:inset 0 2px 6px rgba(80,35,0,.7)}
.k .fa.off .lo{background:radial-gradient(circle at 50% 62%,#3a2413,#1b0f07 72%);box-shadow:inset 0 5px 10px #000,inset 0 -1.5px 2px rgba(255,205,120,.35)}
.k .fa img{position:relative;width:62px;height:62px;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(50,20,0,.6))}
.k .fa.off img{width:50px;height:50px;filter:saturate(.25) brightness(.82) drop-shadow(0 0 1px #ffdf9a) drop-shadow(0 0 6px rgba(255,205,110,.85));opacity:.9}
.k .fa.off.nah img{filter:drop-shadow(0 0 1px #ffe9b0) drop-shadow(0 0 6px rgba(255,215,120,.8));opacity:1}
.k .n{position:absolute;top:93px;width:130px;text-align:center;font:700 14px/20px var(--head);color:#ffe3a6;text-shadow:0 1px 2px #1b0d04,0 0 3px #1b0d04;white-space:nowrap}
.k .n.l{left:3px}.k .n.r{right:3px}
.k .m{position:absolute;left:100px;right:100px;top:16px;height:70px}
.k .m span{position:absolute;left:-6px;right:-6px;text-align:center;font:700 16px/18px var(--body);color:#ffe9c0;text-shadow:0 1px 2px #1b0d04,0 0 3px #1b0d04}
.k .m span.o{bottom:46px}.k .m span.u{top:46px;font:600 14px/17px var(--body);color:#f1cf96}
.k .m svg{position:absolute;left:-4px;top:25px;width:127px;height:20px;overflow:visible}
/* Ruhende Stücke liegen im Dunkeln */
body.neu .sp-it.rest:not(.near):not(.goal){--el:#8a7358!important;--bg:#5d4a38!important;--bg2:#3e2f22!important}
body.neu .sp-it.rest:not(.near):not(.goal):not(.poly){background:linear-gradient(165deg,#66523f,#3f3023)!important}
body.neu .sp-it.rest:not(.near):not(.goal)>:not(.sp-poly):not(.sp-set.on){filter:saturate(.4) brightness(.88)}
body.neu .sp-it.rest:not(.near):not(.goal)>.sp-im{filter:saturate(.4) brightness(1.02) contrast(.92) drop-shadow(0 0 3px rgba(255,214,140,.35)) drop-shadow(0 2px 2px rgba(0,0,0,.5))}
.sp-info.holz{background:none!important;box-shadow:none!important;position:relative;overflow:visible!important;padding:0 11px!important;gap:6px!important}.holz>*{position:relative;z-index:1}
.holz .if-h{margin:2px 0 0 5px}.holz .if-n>div>b{color:#ffe3a6!important;text-shadow:0 1px 2px #1b0d04}.holz .if-u{color:#f1cf96!important;text-shadow:0 1px 2px #1b0d04}.holz .if-u b.up{color:#a9e27c!important}
.holz .if-end{background:none}.holz .bk.on{background:rgba(22,11,4,.42)!important;box-shadow:inset 0 0 0 1.5px rgba(233,189,98,.75),inset 0 2px 6px rgba(0,0,0,.5)!important;height:70px;padding:5px 5px 5px 6px}
.holz .bk .w{color:#ffe9c0!important}.holz .bk .w>b{color:#ffd35c!important;text-shadow:0 1px 2px #1b0d04}.holz .bk .ar svg{fill:#f0b944}
/* Buch */
.kb .bg{inset:-5px -6px;border:18px solid transparent;border-image:url(assets/ui/parchment.webp) 90 fill/18px stretch}
.kb .fa{background:none}.kb .fa .lo{inset:0;background:none!important;box-shadow:none!important}
.kb .fa img{width:78px;height:78px}
.kb .fa.off img{width:72px;height:72px;filter:grayscale(1) contrast(1.7) brightness(1.28) sepia(.75);mix-blend-mode:multiply;opacity:.62}
.kb .fa.off .lo{border:2px dashed rgba(94,55,20,.55);inset:-1px}
.kb .n{color:#3a2210;text-shadow:none}.kb .m span{color:#3a2210;text-shadow:none}.kb .m span.u{color:#6a4a28}
`});
const chain=(st)=>{const g=(id,a,z,m)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${z}"/></linearGradient>`;let s='';const N=9,W=127,st0=W/N;for(let i=0;i<N;i++){const x=st0*(i+.5),off=st!=='da'&&i>4,gap=st!=='da'&&i===4;if(gap){const C=(d,c,t)=>`<g transform="${t}"><path d="${d}" fill="none" stroke="#2c1606" stroke-width="5.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.9" stroke-linecap="round"/></g>`;s+=C(`M${x-9} 4.500h-1a5.500 5.500 0 0 0 0 11h4`,'url(#kg)',`translate(-2 0.5) rotate(8 ${x-8} 10)`)+C(`M${x+6} 4.500h4a5.500 5.500 0 0 1 0 11h-1`,'url(#kd)',`translate(2 0.5) rotate(8 ${x+8} 10)`);continue;}if(st!=='da'&&(i===3||i===5))continue;const c=off?'url(#kd)':'url(#kg)',y=10+(st==='da'?0:0),rot=0;
 s+=i%2?`<g transform="rotate(${rot} ${x} ${y})"><rect x="${x-8.5}" y="${y-2.3}" width="17" height="4.600" rx="2.300" fill="${c}" stroke="#2c1606" stroke-width="1.300"/></g>`:`<g transform="rotate(${rot} ${x} ${y})"><rect x="${x-8.5}" y="${y-5.5}" width="17" height="11" rx="5.500" fill="none" stroke="#2c1606" stroke-width="5.200"/><rect x="${x-8.5}" y="${y-5.5}" width="17" height="11" rx="5.500" fill="none" stroke="${c}" stroke-width="2.900"/></g>`;}
 return `<svg viewBox="0 0 127 20" ${st==='da'?'style="filter:drop-shadow(0 0 4px #ffd76a) drop-shadow(0 0 8px rgba(255,190,60,.8))"':''}><defs>${g('kg','#fff0b4','#a8661c','#f0b944')}${g('kd','#8d7a63','#40301f','#6a573f')}</defs>${s}</svg>`;};
for(const V of (process.argv[3]||'k,b').split(','))for(const k of ['igel','uhr','da','pilz']){
 const o=await p.evaluate(([V,k,L,svg])=>{AG.Expedition.packSize=()=>[4,4];const o=GT.set(L[0],[null,['sonnenzepter'],['hexenring'],k==='da'?null:['jungbrunnen'],['sternschnuppe']],[]);GT.sel(L[1]);document.body.classList.add('neu');const I=document.querySelector('.sp-info');if(k==='pilz'){I.classList.add('holz');return [o,I.className,I.innerHTML.slice(0,1500),[...document.querySelectorAll('.sp-it')].map(e=>e.className).slice(0,4)];}const im=x=>`<img src="assets/items/f_${x}.webp">`;
  const S={igel:['igelkoenig','Igelkönig','wetzstein','Krit-Stück','braucht','',''],uhr:['spukuhr','Spukuhr','jungbrunnen','Stück mit Uhr','braucht','direkt daneben','nah'],da:['spukuhr','Spukuhr','jungbrunnen','Jungbrunnen','stärkt','70 % öfter','']}[k];
  I.className='sp-info if k k'+V;I.innerHTML=`<div class="bg"></div><div class="fa l on"><i class="lo"></i>${im(S[0])}</div><div class="fa r ${k==='da'?'on':'off '+S[6]}"><i class="lo"></i>${im(S[2])}</div><div class="m"><span class="o">${S[4]}</span>${svg}<span class="u">${S[5]}</span></div><div class="n l">${S[1]}</div><div class="n r">${S[3]}</div>`;return [o,I.offsetWidth,I.offsetHeight];},[V,k,LAGE[k],chain(k)]);
 console.log(V,k,JSON.stringify(o));await p.waitForTimeout(400);await p.screenshot({path:`${process.argv[2]}_${V}_${k}.png`});}
console.log(errs);await b.close();})();
