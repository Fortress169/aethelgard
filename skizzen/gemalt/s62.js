process.env.VW='';const S='/tmp/claude-0/s/817063962806/scratchpad/';const fs=require('fs');
const {chromium}=require('playwright');const alt=chromium.launch.bind(chromium);
const L=require(S+'audit26/lib3.js');(async()=>{const {b,p,errs,weg}=await L.open({stage:9,grown:1,dpr:3,funde:['f_vollmond','f_irrlicht','f_fliegenpilz','f_bombenpilz','f_giftphiole','f_loewenzahn','f_dornenranke']});
const foto=async n=>{await p.waitForTimeout(400);await p.screenshot({path:S+'sk/'+n+'.png'});};
await L.kampf(p);await foto('62_h_a');console.log(await p.evaluate(()=>{const B=AG.Battle;return [B.phase,B.run.rw,Object.keys(B._mvp).slice(0,30).join(),B._mvp.key||B._mvp.k||B._mvp.def&&B._mvp.def.name,Math.round(B._mvp.sDmg),B.heroes.map(h=>h.id+(h.dead?'†':''))];}));
await p.addStyleTag({content:fs.readFileSync(__dirname+'/s62.css','utf8').replace(/url\(assets/g,'url(/assets')});
await p.evaluate(()=>{const B=AG.Battle;const q=B.q('result');q.hidden=true;q.classList.remove('show');});
const U=n=>`/assets/ui/${n}.webp`;
await p.evaluate(()=>{const U=n=>`/assets/ui/${n}.webp`,W={bram:485/640,kael:449/640,pippa:318/640,lyra:464/640,elowen:412/640};
 const H=(k,cx,bot,h,c)=>`<img class="hd ${c}" src="/assets/units/${k}_big.webp" style="left:${cx-h*W[k]/2}px;top:${bot-h}px;height:${h}px;width:${h*W[k]}px" alt="">`;
 let z=7;const r=()=>(z=z*16807%2147483647)/2147483647;const fu=Array.from({length:16},(_,i)=>{const s=12+r()*13;const x=i%2?18+r()*110:265+r()*110,y=235+r()*395;return `<img class="fu" src="${U('ic_star')}" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;transform:rotate(${r()*70-35}deg);opacity:${.65+r()*.35}" alt="">`;}).join('');
 const d=document.createElement('div');d.className='jb';d.innerHTML=`<div class="bb" style="background-image:url(/assets/backgrounds/expedition_fluesterwald.webp)"></div><div class="hg"></div><div class="st"></div>${fu}
 <div class="kk" style="top:126px">Schreintreppe</div><div class="bn" style="top:142px"><b>Sieg!</b></div>
 <div class="bo" style="top:558px"></div>${H('elowen',78,524,216,'h')}${H('lyra',309,524,214,'h')}${H('bram',88,588,206,'')}${H('pippa',312,588,214,'')}${H('kael',197,604,268,'m')}
 <div class="sc" style="top:612px"><b>Am stärksten: Kael</b><span>2095 Schaden</span></div>
 <div class="rw" style="top:690px"><div><img src="${U('ic_gold')}" alt="">+45</div><div><img src="${U('ic_star')}" alt="">+10</div></div>
 <div class="tp" style="top:770px">Tippen geht sofort weiter</div>`;document.body.appendChild(d);});
await foto('62_n_a');await p.evaluate(()=>{document.querySelector('.jb').remove();});
// Ende der Expedition
await p.evaluate(()=>{const E=AG.Expedition,r=E.run();try{AG.Battle.back&&0;}catch(e){}r.over='win';r.stars=3;r.gold=640;r.amber=3;r.shards=2;r.items=['wolfszahn','hornhelm','mondsichel'];r.opened=1;r.newHero=null;const el=AG.Battle.el;AG.Battle.close&&AG.Battle.close();document.querySelectorAll('.sheet-wrap').forEach(e=>e.remove());AG.UI.go('expedition',true);AG.Screens.expedition.summary();}).catch(e=>console.log(e.message.slice(0,200)));
await p.waitForTimeout(900);await p.evaluate(()=>{const w=document.querySelectorAll('.sheet-wrap');for(let i=0;i<w.length-1;i++)w[i].remove();});await foto('62_h_b');
await p.evaluate(()=>{const U=n=>`/assets/ui/${n}.webp`;const C={common:['185,190,200','card_common'],rare:['95,165,255','card_rare'],epic:['190,110,255','card_epic'],legendary:['255,180,50','card_legendary']};
 const K=[['wolfszahn',74,452],['mondsichel',196.5,400],['hornhelm',319,452]];const Q=K.map(([id,x,y],i)=>{const c=C[AG.ITEMS[id].rarity][0],by=y+70,cx=196+(i-1)*34;return `<defs><linearGradient id="sg${i}" gradientUnits="userSpaceOnUse" x1="${cx}" y1="560" x2="${x}" y2="${y-90}"><stop offset="0" stop-color="rgb(${c})" stop-opacity=".95"/><stop offset=".45" stop-color="rgb(${c})" stop-opacity=".6"/><stop offset="1" stop-color="rgb(${c})" stop-opacity="0"/></linearGradient></defs><path d="M${cx-9} 575L${x-58} ${y-90}L${x+58} ${y-90}L${cx+9} 575Z" fill="url(#sg${i})"/>`;}).join('');
 const its=`<svg viewBox="0 0 393 852" style="position:absolute;inset:0;width:393px;height:852px;filter:blur(3px)">${Q}</svg>`+K.map(([id,x,y])=>{const I=AG.ITEMS[id],c=C[I.rarity];return `<div class="kt" style="--c:${c[0]};--r:url(${U(c[1])});left:${x}px;top:${y-70}px"><img src="/assets/items/${id}.webp" alt=""><b>${I.name}</b></div>`;}).join('');
 document.querySelectorAll('.sheet-wrap').forEach(e=>e.remove());const d=document.createElement('div');d.className='jb';d.innerHTML=`<div class="bb" style="background-image:url(/assets/backgrounds/expedition_fluesterwald.webp)"></div><div class="hg"></div><div class="st" style="--sy:560px"></div>
 <div class="kk" style="top:82px">Flüsterwald · Stufe 9</div><div class="bn kl" style="top:98px"><b>Stufe geschafft!</b></div>
 <div class="sr" style="top:198px;margin-left:-104px"><img src="${U('ic_star')}" style="width:62px;height:62px;transform:rotate(-10deg)"><img src="${U('ic_star')}" style="width:76px;height:76px;margin-bottom:12px"><img src="${U('ic_star')}" style="width:62px;height:62px;transform:rotate(10deg)"></div>
 <div class="tp" style="top:296px;font-size:16px">Stufe 10 ist jetzt offen</div>${its}<img class="tr" src="${U('ic_loot')}" style="left:96px;top:500px;width:201px;height:201px" alt="">
 <div class="rw" style="top:702px;gap:16px"><div style="width:110px;padding:0 10px 0 30px;font-size:18px"><img src="${U('ic_gold')}" alt="">+640</div><div style="width:110px;padding:0 10px 0 30px;font-size:18px"><img src="${U('ic_amber')}" alt="">+3</div><div style="width:110px;padding:0 10px 0 30px;font-size:18px"><img src="${U('ic_shard')}" alt="">+2</div></div>
 <div class="kn" style="top:764px">Heimkehren</div>`;document.body.appendChild(d);});await foto('62_n_b');
console.log(errs.slice(0,3));await b.close();})();
