// Laden wie im Bild des Nutzers: Stufe 3, 4×4, Igelkönig und Spukuhr ohne Partner. Danach viele Fälle
const G=require('../ge/lib2.js');
exports.auf=async(o={})=>{const x=await G.open(Object.assign({stage:3,grown:0,dpr:3,coins:8,gear:{bram:['klanhammer'],kael:['schattenbiss']}},o));return x;};
exports.bild=(p,pf,clip)=>p.screenshot(Object.assign({path:pf},clip?{clip}:{}));
if(require.main===module)(async()=>{const {b,p,errs}=await exports.auf();
const out=await p.evaluate(()=>{AG.Expedition.packSize=()=>[4,4];const o=GT.set([['igelkoenig',0,0],['kael:schattenbiss',1,0,0],['spukuhr',2,0,1],['fliegenpilz',0,1,3],['bombenpilz',2,1],['irrlicht',1,3],['bram:klanhammer',2,3,1]],[null,['sonnenzepter'],['hexenring'],['jungbrunnen'],['sternschnuppe']],[]);const r=AG.Expedition.run();return [o,AG.Expedition.packSize(r),r.pack.it.map(i=>AG.Expedition.piece(i.k,r).id+':'+[i.x,i.y,i.r]),r.gear.filter(g=>g.h).map(g=>g.id+AG.ITEMS[g.id].type)];});
console.log(JSON.stringify(out),errs);
await p.evaluate(()=>GT.sel('igelkoenig'));await p.waitForTimeout(250);await exports.bild(p,process.argv[2]+'_igel.png');
await p.evaluate(()=>GT.sel('spukuhr'));await p.waitForTimeout(250);await exports.bild(p,process.argv[2]+'_uhr.png');
await b.close();})();
