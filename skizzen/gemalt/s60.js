// Skizze 60 im echten Laden. PORT, argv: Zielordner
const S='/tmp/claude-0/s/817063962806/scratchpad/';const G=require(S+'ge/lib2.js'),fs=require('fs');(async()=>{const O=process.argv[2]||S+'sk/';const {b,p,errs}=await G.open({stage:3,grown:0,dpr:3,coins:8,gear:{bram:['klanhammer'],kael:['schattenbiss']}});
await p.addStyleTag({content:fs.readFileSync(__dirname+'/s60.css','utf8').replace(/url\(assets/g,'url(/assets')});
const V=[['igelkoenig',0,0],['kael:schattenbiss',1,0,0],['spukuhr',2,0,1],['fliegenpilz',0,1,3],['bombenpilz',2,1],['irrlicht',1,3],['bram:klanhammer',2,3,1]];
const U=[['igelkoenig',0,0],['kael:schattenbiss',1,0,0],['spukuhr',2,0,1],['fliegenpilz',0,1,3],['irrlicht',1,3]];
const W=[['igelkoenig',0,0],['kael:schattenbiss',1,0,0],['spukuhr',2,0,1],['fliegenpilz',0,1,3],['irrlicht',1,3],['jungbrunnen',2,1,1]];
const F=[null,['sonnenzepter'],['hexenring'],['jungbrunnen'],['sternschnuppe']],F2=[null,['sonnenzepter'],['hexenring'],null,['sternschnuppe']];
const bau=(L,F,sel,o)=>p.evaluate(([L,F,sel,o])=>{AG.Expedition.packSize=()=>[4,4];const miss=GT.set(L,F,[]);GT.sel(sel);const sh=document.querySelector('.sheet'),I=k=>{const h=AG.pic?AG.pic(AG.ITEMS[k]?AG.ITEMS[k].icon:AG.FINDS['f_'+k].icon):'';return h;};
  const bild=k=>`<img src="/assets/items/f_${k}.webp" alt="">`;
  // z am schlafenden Stück
  document.querySelectorAll('.sp-bag .sp-it.rest').forEach(e=>{const z=document.createElement('div');z.className='zz';z.innerHTML='<i>z</i><i>Z</i>';const w=e.offsetWidth;e.appendChild(z);z.style.left=(w>60?w-26:w-22)+'px';z.style.top=(w>60?7:e.offsetHeight-26)+'px';});
  if(o.nacht){const N=document.querySelector('.sp-info');N.className='sp-info nacht';N.innerHTML=`<div class="hi"></div><div class="ra"></div><div class="hu"></div><div class="wer">${bild(sel)}</div><div class="zz g" style="left:57px;top:6px"><i>z</i><i>z</i><i>Z</i></div><div class="t">${o.t}</div><div class="u">${o.u}</div><div class="so">${o.s.map(([k,n,da])=>`<div class="${da?'da':''}"><div class="f">${bild(k)}</div><span>${n}</span></div>`).join('')}</div>`;}
  if(o.karte!=null){document.querySelectorAll('.sp-card').forEach((c,i)=>c.classList.add(i===o.karte?'weckt':'matt'));
    const bag=document.querySelector('.sp-bag'),R=sh.getBoundingClientRect(),k=sh.offsetWidth/R.width,C=(e)=>{const r=e.getBoundingClientRect();return [(r.left-R.left)*k-sh.clientLeft,(r.top-R.top)*k-sh.clientTop+sh.scrollTop,r.width*k,r.height*k];};
    const it=[...bag.querySelectorAll('.sp-it')],uhr=C(it[2]),one=C(it[0]);const P=one[2]+(uhr[0]-one[0]-2*one[2])/1,pit=(uhr[0]-one[0])/2;
    const z=o.geist.c.map(([x,y])=>[one[0]+x*pit,one[1]+y*pit]);const g=document.createElement('div');g.className='geist';g.innerHTML=z.map(([x,y])=>`<div class="c" style="left:${x}px;top:${y}px;width:${one[2]}px;height:${one[3]}px"></div>`).join('');
    sh.appendChild(g);
    const c=C(document.querySelectorAll('.sp-card')[o.karte]),u=C(it[2]),x0=c[0]+c[2]/2,y0=c[1]+c[3]+12,x1=u[0]+u[2]/2,y1=u[1]-3;
    const Q0=t=>{const a=1-t,A=[x0,y0],B=[x0,y0+40],D=[x1,y1-46],E=[x1,y1];return [0,1].map(i=>a*a*a*A[i]+3*a*a*t*B[i]+3*a*t*t*D[i]+t*t*t*E[i]);};const T=[[0,0]];let l=0,q0=Q0(0);for(let i=1;i<=400;i++){const q=Q0(i/400);l+=Math.hypot(q[0]-q0[0],q[1]-q0[1]);T.push([l,i/400]);q0=q;}const Q=t=>Q0(T.find(e=>e[0]>=t*l-1e-6)[1]);let s='';const n=Math.round(l/33)*3;for(let i=0;i<=n;i++){const [x,y]=Q(i/n),q=i%3===0?4.6:2.6;s+=i%3===0?`<path d="M${x} ${y-q}L${x+q*.3} ${y-q*.3}L${x+q} ${y}L${x+q*.3} ${y+q*.3}L${x} ${y+q}L${x-q*.3} ${y+q*.3}L${x-q} ${y}L${x-q*.3} ${y-q*.3}Z" fill="#fff6d2" stroke="#d98a12" stroke-width=".9"/>`:`<circle cx="${x}" cy="${y}" r="${q}" fill="#ffd65e" stroke="#c97b10" stroke-width=".9"/>`;}
    const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('class','pfad');v.innerHTML=`<g style="filter:drop-shadow(0 0 4px rgba(255,205,90,1))">${s}</g>`;sh.appendChild(v);}
  if(o.leer){const N=document.querySelector('.sp-info');const L=N.lastElementChild;const d=document.createElement('div');d.className='ruhe-z';d.innerHTML=o.leer;L.replaceWith(d);}
  if(o.wach!=null){const e=document.querySelectorAll('.sp-bag .sp-it')[o.wach],d=document.createElement('div');d.className='strahl';e.classList.add('erwacht');const w=e.offsetWidth+90;d.style.cssText=`width:${w}px;height:${w}px;left:${e.offsetLeft+e.offsetWidth/2-w/2}px;top:${e.offsetTop+e.offsetHeight/2-w/2}px`;e.parentNode.insertBefore(d,e.parentNode.firstChild);}
  return miss;},[L,F,sel,o]);
const foto=async n=>{await p.waitForTimeout(350);await p.screenshot({path:O+'60_'+n+'.png'});};
console.log(await bau(V,F,null,{leer:'<img src="/assets/items/f_igelkoenig.webp"><img src="/assets/items/f_spukuhr.webp"><div><b>Zwei Stücke schlafen</b>Antippen zeigt, was sie weckt</div>'}));await foto('ruhe');
console.log(await bau(V,F,'igelkoenig',{nacht:1,t:'Igelkönig schläft',u:'Zum Wecken fehlt <b>eins davon</b>:',s:[['wetzstein','Wetzstein'],['drachenfalle','Drachenfalle'],['zauberkauz','Zauberkauz']]}));await foto('igel');
console.log(await bau(U,F,'spukuhr',{nacht:1,t:'Spukuhr schläft',u:'Leg <b>eins davon</b> direkt daneben:',s:[['jungbrunnen','Jungbrunnen',1],['sternensand','Sternensand'],['giftphiole','Giftphiole']],karte:3,geist:{c:[[2,1],[3,1]],z:1}}));await foto('uhr');
console.log(await bau(W,F2,'spukuhr',{wach:2}));await foto('wach');
console.log(errs);await b.close();})();
