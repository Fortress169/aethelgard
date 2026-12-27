// Skizzenbögen: zwei Handybilder nebeneinander, darüber Titel, darunter je ein Satz
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:870,height:1100},deviceScaleFactor:2});
const S=[['70','Beim Aufstellen',['k1','Stufe 1: Er sagt, wer wohin gehört und warum. Die Felder leuchten.'],['k2','Stufe 3: Ein neuer Gegner. Statt einer Textkarte zeigt es das Brett.']],
['71','Im Rucksack',['r1','Das erste Fundstück: ein Satz, und die passenden Felder leuchten.'],['r2','Richtig gelegt: Lob und sofort die echte Zahl.']],
['72','Die Tafel für den Überblick',['t1','Eine Regel für alle Familien: links das Wenn, oben das Dann.'],['t2','Antippen zeigt, was ein Stück als Nächstes wecken kann.']],
['73','Nach dem Kampf',['b1','Kaputt oder gewollt? Er sagt, warum ein Stück still blieb.'],['b2','Nach einer Niederlage: was passiert ist, aber keine Lösung.']]];
for(const [n,t,...B] of S){await p.goto(`http://localhost:${process.env.PORT}/index.html?probe=3`);await p.setContent(`<base href="http://localhost:${process.env.PORT}/"><link rel="stylesheet" href="css/main.css"><style>html,body{height:auto!important;overflow:visible!important;position:static!important;background:#2a1a0e!important;margin:0}#x{width:870px;box-sizing:border-box;padding:26px 30px 28px;background:radial-gradient(circle at 50% 0,#5b3a1d,#24150a);color:#ffe9bd}h1{margin:0 0 20px;text-align:center;font:800 31px/38px var(--head)}h1 small{font:700 17px/38px var(--body);color:#e2b566;margin-right:12px;vertical-align:3px}.z{display:grid;grid-template-columns:393px 393px;justify-content:space-between}.z img{display:block;width:393px;height:852px;border-radius:26px;box-shadow:0 0 0 3px #b67a26,0 10px 26px rgba(0,0,0,.6)}.z p{margin:18px 6px 0;text-align:center;font:600 19px/25px var(--body);text-wrap:balance}</style><div id="x"><h1><small>Skizze ${n}</small>${t}</h1><div class="z">${B.map(([i,s])=>`<div><img src="data:image/png;base64,${require('fs').readFileSync(`n71/${i}.png`).toString('base64')}"><p>${s}</p></div>`).join('')}</div></div>`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);await (await p.$('#x')).screenshot({path:`n71/skizze_${n}.png`});}
await b.close();require('child_process').execFileSync('python3',['-c',`from PIL import Image
for n in (70,71,72,73):
    Image.open('n71/skizze_%d.png'%n).convert('RGB').save('n71/Skizze_%d.jpg'%n,quality=90)
L=[Image.open('n71/Skizze_%d.jpg'%n) for n in (70,71,72,73)];w,h=870,max(i.height for i in L)//2
g=Image.new('RGB',(w*2+10,h*2+10),'white')
for i,m in enumerate(L): g.paste(m.resize((w,m.height//2)),((i%2)*(w+10),(i//2)*(h+10)))
g.save('n71/alle.png')`]);})();
