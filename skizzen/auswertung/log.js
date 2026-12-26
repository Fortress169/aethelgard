// Probe-Mitschrift: jedes Ereignis der Helden mit Quelle (für die Skizze). Läuft im Browser.
exports.an=()=>{const P=AG.Sim.Sim.prototype,L=window.LOG=[];const add=(S,o)=>L.push(Object.assign({t:S.time},o));
 const D=P.damage;P.damage=function(s,t,v,o){o=o||{};const d0=s.sDmg||0,t0=t.sTaken||0,fk=this._pfk||(s.again?s._ak:0);const cr0=s.q?s.q.bc+s.q.sc:0;const r=D.call(this,s,t,v,o);const eff=(s.sDmg||0)-d0;
  if(s.side==='hero'&&eff>0)add(this,{u:s.uid,a:'d',v:eff,q:o.star!=null&&s.fd&&s.fd[o.star]?'f'+o.star:o.skill||this.casting===s?'skill':o.back||o.raw?'sonst':'treffer',again:fk||0,to:t.uid,cr:s.q&&s.q.bc+s.q.sc>cr0});
  if(t.side==='hero'&&s.side!=='hero'&&(t.sTaken||0)>t0)add(this,{u:t.uid,a:'t',v:(t.sTaken||0)-t0,von:s.kind});return r;};
 const H=P.heal;P.heal=function(s,t,v,pl,qu){const h0=s.sHeal||0;const r=H.call(this,s,t,v,pl,qu);const x=(s.sHeal||0)-h0;if(s.side==='hero'&&x>0)add(this,{u:s.uid,a:'h',v:x,to:t.uid,q:this.casting===s?'skill':'sonst',again:s.again?s._ak:0});return r;};
 const U=P.shieldUp;P.shieldUp=function(s,t,v){const h0=s.sShield||0;const r=U.call(this,s,t,v);const x=(s.sShield||0)-h0;if(s.side==='hero'&&x>0)add(this,{u:s.uid,a:'s',v:x,to:t.uid,q:this.casting===s?'skill':'sonst',again:s.again?s._ak:0});return r;};
 const A=P.fdAgain;P.fdAgain=function(u,k){u._ak=k;add(this,{u:u.uid,a:'again',k});return A.call(this,u,k);};
 const J=P.hitProj;P.hitProj=function(p){this._pfk=p.fk||0;try{return J.call(this,p);}finally{this._pfk=0;}};
 const F=P.chFire;P.chFire=function(c,w,from,zwei){const n=c.n;const r=F.call(this,c,w,from,zwei);if(c.n>n)add(this,{a:'fire',k:c.k,w,from:from||0,zwei:zwei?1:0});return r;};
 const C=P.cast;P.cast=function(u){if(u.side==='hero')add(this,{u:u.uid,a:'cast'});return C.call(this,u);};};
