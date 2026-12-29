// Platzhalter-Figuren der neuen Stücke: Umrisse (game-icons.net, CC BY 3.0), in den Farben ihrer Familien geschliffen bzw. gegossen
const {chromium}=require('playwright'),fs=require('fs'),D='/tmp/claude-0/s/817063962806/scratchpad/';
const I=JSON.parse(fs.readFileSync(D+'gico/package/icons.json')).icons,M=JSON.parse(fs.readFileSync(D+'k77/icons.json'));
const C={kristall:['#d9fffb','#35c3c9','#0a6f7d','#063f49'],erz:['#fff0b8','#dca02c','#8a5410','#46280a'],jagd:['#ffd9c4','#e2683f','#9c3416','#4c1608'],mond:['#dcebff','#5a93e6','#2a55a0','#122a57'],pilz:['#f0d8ff','#ab63d6','#6b2f93','#331248'],'':['#f4efe6','#b3a795','#6d6355','#332c23']};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:256,height:256}});const F=JSON.parse(fs.readFileSync(D+'k77/fam.json'));fs.mkdirSync(D+'k77/fig',{recursive:true});
for(const id in M){if(id==='kristallkugel')continue;const f=F[id]||[],a=C[f[0]||''],z=C[f[1]||f[0]||''],body=I[M[id]].body.replace(/fill="[^"]*"/g,'');
 const kr=id==='schwanenkoenigin'?'<g transform="translate(352 6) scale(.24)">'+I['queen-crown'].body.replace(/fill="[^"]*"/g,'')+'</g>':'';
 await p.setContent(`<body style="margin:0;background:transparent"><svg width="256" height="256" viewBox="-30 -30 572 572"><defs>
 <linearGradient id="g" x1="0.1" y1="0" x2="0.75" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset=".34" stop-color="${a[1]}"/><stop offset=".68" stop-color="${f[1]?z[1]:a[1]}"/><stop offset="1" stop-color="${z[2]}"/></linearGradient>
 <filter id="r" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="h"/>
 <feDiffuseLighting in="h" surfaceScale="9" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feComposite in="d" in2="SourceAlpha" operator="in" result="d1"/>
 <feSpecularLighting in="h" surfaceScale="8" specularConstant="1.0" specularExponent="22" lighting-color="#ffffff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s1"/>
 <feBlend in="SourceGraphic" in2="d1" mode="multiply" result="m"/><feComposite in="m" in2="s1" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0" result="q"/><feComposite in="q" in2="SourceAlpha" operator="in"/></filter></defs>
 <g fill="${z[3]}" stroke="${z[3]}" stroke-width="22" stroke-linejoin="round">${body}${kr}</g><g fill="url(#g)" filter="url(#r)">${body}${kr}</g></svg>`);
 await p.screenshot({path:D+`k77/fig/f_${id}.png`,omitBackground:true});}
await b.close();})();
