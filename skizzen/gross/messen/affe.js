// Zufallstest im Laden: wild tippen, ziehen, abbrechen – nach jedem Griff müssen alle Regeln stimmen
const {chromium,devices}=require('playwright');const [N0,SEED0,RUNS,STEPS]=[process.argv[2]||'10',+process.argv[3]||1,+process.argv[4]||6,+process.argv[5]||160];
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 16'],viewport:{width:393,height:852},deviceScaleFactor:1,serviceWorkers:'block'});
for(const N of N0.split(',').map(Number)){const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message+' '+(x.stack||'').split('\n')[1]));
 await p.goto(`http://localhost:8123/?probe=${N}`);await p.waitForTimeout(1100);await p.addStyleTag({content:'*{animation-duration:.001s!important;transition-duration:.001s!important}'});
 const res=await p.evaluate(async([N,SEED0,RUNS,STEPS])=>{const E=AG.Expedition,S=AG.Save.state,z=m=>new Promise(q=>setTimeout(q,m)),bad={},cnt={};let x=SEED0*7919+N;const R=n=>{x=x*16807%2147483647;return x%n;};
  document.documentElement.style.setProperty('--sat','59px');document.documentElement.style.setProperty('--sab','34px');AG.UNLOCKS.forEach(u=>S.unl[u.id]=1);S.pk.seen=9;S.pk.open=1;
  const F=(m,i)=>{bad[m]=(bad[m]||0)+1;if(bad[m]===1)bad[m+' @']=i;};
  for(let run=0;run<RUNS;run++){S.run=null;E.start(N);const r=E.run();document.querySelectorAll('.sheet-wrap').forEach(n=>n.remove());if(E.choice(r))E.giftTake(E.choice(r).opt[R(3)]);
   const ids=r.trupp.slice(0,5);r.army=ids.map((id,i)=>({u:100+i,id,st:1,at:[4+i%3,i]}));r.nextU=200;r.recruit=false;r.free=0;const g=run%3;E.packGrown=()=>g;r.coins=20+R(60);E.packFill(r,true);
   const heldStart=r.gear.filter(q=>q.h).length;AG.Screens.expedition._shop&&AG.Screens.expedition._shop.close&&0;AG.UI.view('expedition');AG.Screens.expedition.recruit();await z(60);let s=AG.Screens.expedition._shop;s.ui.tab='p';s.redraw();
   const wert=()=>r.coins+[...r.pack.it.map(q=>q.k),...(r.pack.side||[]).filter(Boolean)].reduce((a,k)=>a+(E.packHas(k,r)||1?(E.packRefund(k,r)||0):0),0);
   for(let i=0;i<STEPS;i++){const wrap=[...document.querySelectorAll('.sheet-wrap')].pop();if(!wrap||!s||s!==AG.Screens.expedition._shop){AG.Screens.expedition.recruit();await z(40);s=AG.Screens.expedition._shop;if(!s){F('Laden weg',[N,run,i]);break;}s.ui.tab='p';s.redraw();}
    if(r.coins<6&&R(4)===0)r.coins+=20;if(s.ui.tab!=='p'){s.ui.tab='p';s.redraw();}
    const el=[...document.querySelectorAll('.sheet-wrap')].pop();const T=[...el.querySelectorAll('.sp-it,.sp-card[data-o],.sp-it,.sp-card[data-o],[data-a]:not([data-a=done]),.sp-side,.sp-pocket')].filter(q=>q.offsetParent);if(!T.length){F('nichts zu tippen',[N,run,i]);break;}
    const t=T[R(T.length)],q=t.getBoundingClientRect(),X=q.left+q.width*(.2+R(60)/100),Y=q.top+q.height*(.2+R(60)/100);const h=document.elementFromPoint(X,Y)||t;if(!el.contains(h))continue;
    const vor=wert(),snap=JSON.stringify([r.pack,r.coins]);const ev=(ty,x,y,tg)=>tg.dispatchEvent(new PointerEvent(ty,{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,clientX:x,clientY:y,button:0,buttons:ty==='pointerup'?0:1}));
    const drag=R(10)<6&&t.matches('.sp-it,.sp-card');let art=drag?'ziehen':'tippen';cnt[art]=(cnt[art]||0)+1;
    try{ev('pointerdown',X,Y,h);if(drag){const bag=el.querySelector('.sp-bag,.sp-grid')||el,B=bag.getBoundingClientRect(),tx=R(9)===0?20+R(350):B.left+R(Math.round(B.width+60)),ty=R(9)===0?60+R(740):B.top+R(Math.round(B.height+20));for(let k=1;k<=3;k++)ev('pointermove',X+(tx-X)*k/3,Y+(ty-Y)*k/3,h);
      if(R(12)===0)ev('pointercancel',tx,ty,h);else ev('pointerup',tx,ty,h);await z(175);}else{ev('pointerup',X,Y,h);h.click&&!drag&&t.dataset.a&&0;await z(12);}}catch(err){F('Ausnahme '+err.message,[N,run,i]);}
    const [W,H]=E.packSize(r),occ={};r.pack.it.forEach(o=>{const P=E.piece(o.k,r);if(!P){F('Stück ohne Eintrag',[N,run,i]);return;}AG.cellsOf(P.id,o.r).forEach(([a,c])=>{const X=o.x+a,Y=o.y+c;if(X<0||Y<0||X>=W||Y>=H)F('außerhalb',[N,run,i,P.id]);if(occ[X+','+Y])F('überlappt',[N,run,i,P.id]);occ[X+','+Y]=1;});});
    const all=[...r.pack.it.map(o=>o.k),...(r.pack.side||[]).filter(Boolean),...r.gshop.filter(k=>k>0)];if(new Set(all).size!==all.length)F('Stück doppelt',[N,run,i]);if((r.pack.side||[]).some(k=>k&&!E.piece(k,r)))F('Tasche ohne Eintrag',[N,run,i]);
    if(!Number.isInteger(r.coins)||r.coins<0)F('Sternfunken '+r.coins,[N,run,i]);if(r.gear.filter(q=>q.h).length!==heldStart)F('Heldenstück weg/dazu '+r.gear.filter(q=>q.h).length+'/'+heldStart,[N,run,i]);
    const nach=wert();if(nach>vor)F('Wert gestiegen',[N,run,i,vor,nach,art,t.className,snap.slice(0,300)]);
    const D=[...document.querySelectorAll('.sheet')].pop();if(D){const B=D.getBoundingClientRect();if(/NaN|undefined|\[object/.test(D.textContent))F('Text kaputt',[N,run,i,(D.textContent.match(/.{20}(NaN|undefined|\[object).{10}/)||[''])[0]]);if(D.scrollHeight>D.clientHeight+1)F('Blatt läuft über',[N,run,i,D.scrollHeight,D.clientHeight,JSON.stringify(s.ui.sel)]);if(B.right>393||B.bottom>852)F('Blatt ragt raus',[N,run,i]);
     D.querySelectorAll('.sp-it').forEach(n=>{const q=n.getBoundingClientRect();if(q.left<B.left-1||q.right>B.right+1)F('Stück ragt aus Blatt',[N,run,i]);});}
    if(document.querySelectorAll('.sp-ghost').length)F('Geist bleibt',[N,run,i]);
    if(R(40)===0){E.packFill(r,true);s.redraw();}}
   cnt.stuecke=(cnt.stuecke||0)+r.pack.it.length;cnt.funde=(cnt.funde||0)+r.pack.it.filter(o=>E.isFind(o.k,r)).length;}
  return {cnt,bad};},[N,SEED0,RUNS,STEPS]);
 console.log(N,JSON.stringify(res.cnt),Object.keys(res.bad).length?JSON.stringify(res.bad,null,1):'ohne Befund',[...new Set(e)].slice(0,4));await p.close();}
await b.close();})();
