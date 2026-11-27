/* ---------- Algoritmo: Guillotine con First-Fit Decreasing ---------- */
const reusable=f=>(f.w>=500&&f.h>=400)||(f.w>=400&&f.h>=500);
const newBin=o=>({...o,placed:[],free:[{x:0,y:0,w:o.W,h:o.H}]});
function tryPlace(bin,p,k){
  let best=null;
  bin.free.forEach((f,i)=>{
    [[p.l,p.a,false],...(p.rot?[[p.a,p.l,true]]:[])].forEach(([w,hh,r])=>{
      if(w<=f.w&&hh<=f.h){const sc=Math.min(f.w-w,f.h-hh);if(!best||sc<best.sc)best={i,w,h:hh,r,sc,f}}
    });
  });
  if(!best)return false;
  const {f,w,h:hh}=best;bin.free.splice(best.i,1);
  bin.placed.push({x:f.x,y:f.y,w,h:hh,name:p.name,irr:p.irr,r:best.r});
  const lw=f.w-w-k,lh=f.h-hh-k;
  const A=[{x:f.x+w+k,y:f.y,w:lw,h:hh},{x:f.x,y:f.y+hh+k,w:f.w,h:lh}];
  const B=[{x:f.x+w+k,y:f.y,w:lw,h:f.h},{x:f.x,y:f.y+hh+k,w:w,h:lh}];
  const m=s=>Math.max(...s.map(r=>r.w>0&&r.h>0?r.w*r.h:0));
  (m(A)>=m(B)?A:B).forEach(r=>{if(r.w>0&&r.h>0)bin.free.push(r)});
  return true;
}
function optimize(mats,retazos,pieces,kerf){
  const items=[],groups={},bins=[],unplaced=[];
  pieces.forEach(p=>{for(let i=0;i<p.q;i++)items.push({...p})});
  items.forEach(p=>{const k=p.c+'|'+p.e;(groups[k]=groups[k]||[]).push(p)});
  Object.values(groups).forEach(list=>{
    list.sort((a,b)=>b.l*b.a-a.l*a.a);
    const {c,e}=list[0];
    const ms=mats.filter(m=>m.c===c&&m.e===e);
    const mat=ms.find(m=>m.stock>0)||ms[0];
    const base={c,e,sheetA:mat?mat.l*mat.a:0,precio:mat?mat.precio:0,matId:mat?mat.id:null};
    const gb=retazos.filter(r=>r.c===c&&r.e===e).sort((a,b)=>a.l*a.a-b.l*b.a)
      .map(r=>newBin({...base,kind:'retazo',refId:r.id,W:r.l,H:r.a,label:'Retazo '+(r.code||'')}));
    const open=[...gb];
    list.forEach(p=>{
      if(open.some(b=>tryPlace(b,p,kerf)))return;
      if(mat){const b=newBin({...base,kind:'plancha',W:mat.l,H:mat.a,label:mat.name});
        if(tryPlace(b,p,kerf)){open.push(b);return}}
      unplaced.push(p);
    });
    open.forEach(b=>{if(b.placed.length)bins.push(b)});
  });
  return {bins,unplaced,kerf,confirmed:false,ts:new Date().toLocaleString('es-PE')};
}
function stats(r){
  let pa=0,ba=0,cost=0,costR=0,retN=0,sheets=0,reu=0,reuN=0;const g={},use={},by={};
  r.bins.forEach(b=>{
    pa+=b.placed.reduce((s,x)=>s+x.w*x.h,0);ba+=b.W*b.H;
    const gk=b.c+'|'+b.e,bo=(by[gk]=by[gk]||{c:b.c,e:b.e,sheets:0,costP:0,retN:0,costR:0});if(b.kind==='plancha'){bo.sheets++;bo.costP+=b.precio;sheets++;cost+=b.precio;use[b.matId]=(use[b.matId]||0)+1}else if(b.kind==='retazo'&&b.sheetA){const v=b.W*b.H/b.sheetA*b.precio;costR+=v;retN++;bo.retN++;bo.costR+=v}
    const k=b.c+'|'+b.e;g[k]=g[k]||{a:0,sa:b.sheetA,pr:b.precio};g[k].a+=b.W*b.H;
    b.free.forEach(f=>{if(reusable(f)){reu+=f.w*f.h;reuN++}});
  });
  let ms=0,mc=0,ma=0;
  Object.values(g).forEach(x=>{if(!x.sa)return;const n=Math.ceil(x.a*1.25/x.sa);ms+=n;mc+=n*x.pr;ma+=n*x.sa});
  return {by,pa,ba,cost:cost+costR,costP:cost,costR,retN,sheets,reu,reuN,ms,mc,ma,use,wS:ba?(ba-pa-reu)/ba*100:0,wM:ma?(ma-pa)/ma*100:0};
}
const hue=s=>{let x=0;for(const ch of s)x=(x*31+ch.charCodeAt(0))%360;return x};
