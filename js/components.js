/* ---------- UI ---------- */
const In=({l,v,on,t='text',c=''})=>html`<label className=${'text-xs flex flex-col gap-1 '+c}><span className="mut">${l}</span><input className="inp" type=${t} value=${v} onChange=${e=>on(e.target.value)}/></label>`;
const Sel=({l,v,on,o})=>html`<label className="text-xs flex flex-col gap-1"><span className="mut">${l}</span><select className="inp" value=${v} onChange=${e=>on(e.target.value)}>${o.map(x=>html`<option key=${x[0]} value=${x[0]}>${x[1]}</option>`)}</select></label>`;
const Kpi=({l,v,s,i,tone})=>html`<div className="card flex gap-3 items-start"><div className="ico" style=${{color:tone==='ok'?'var(--ok)':'var(--ac)'}}><${Ic} n=${i||'box'} s=${20}/></div><div><div className="text-xs mut">${l}</div><div className="text-2xl font-bold" style=${tone==='ok'?{color:'var(--ok)'}:null}>${v}</div>${s?html`<div className="text-xs mut">${s}</div>`:null}</div></div>`;
const DimIn=({l,r,v,on})=>{const [x,setX]=useState(String(v));useEffect(()=>{setX(String(v))},[v]);const go=()=>{on(x);setX(String(v))};
  return html`<label className="text-xs flex flex-col gap-1"><span className="mut">${l}<span style=${{opacity:.7}}> · ${r[0]}–${r[1]}</span></span><input className="inp" type="number" value=${x} onChange=${e=>setX(e.target.value)} onBlur=${go} onKeyDown=${e=>{if(e.key==='Enter')go()}}/></label>`};
const qrText=r=>('MSV|'+r.code+'|'+r.c+'|'+r.e+'mm|'+r.l+'x'+r.a).normalize('NFD').replace(/[^\x20-\x7e]/g,'');
const QR=({text,size=96})=>{
  try{if(!window.qrcode)throw 0;const q=window.qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount();let p='';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+=`M${c+4} ${r+4}h1v1h-1z`;
    return html`<svg viewBox=${`0 0 ${n+8} ${n+8}`} width=${size} height=${size} shapeRendering="crispEdges" style=${{background:'#fff',flex:'none'}}><rect width=${n+8} height=${n+8} fill="#fff"/><path d=${p} fill="#000"/></svg>`}
  catch(e){return html`<div style=${{width:size,height:size,border:'1px solid #999',fontSize:10,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center'}}>QR no disponible</div>`}
};
const Lbl=({r})=>html`<div className="lbl"><${QR} text=${qrText(r)} size=${84}/><div><b>${r.code}</b><div>${r.c} · ${r.e} mm</div><div>${r.l}×${r.a} mm</div></div></div>`;
const mkPieces=(list,mat)=>list.map(p=>({id:p.name+'|'+p.l+'x'+p.a,name:p.name,l:p.l,a:p.a,q:p.q,e:mat.e,c:mat.c,rot:false,irr:false}));
const edgeF=p=>{const N=p.name;if(['Fondo','Fondo hueco','Lateral cajón','Trasero cajón','Base cajón','Base módulo'].includes(N))return 0;if(['Tapa','Tapa ala','Puerta','Puerta corrediza','Frente cajón','Tablero tocador'].includes(N))return 2*(p.l+p.a);return p.l};
const ModeSel=({v,on})=>html`<div className="inline-flex rounded-lg overflow-hidden" style=${{border:'1px solid var(--bd)'}}>${[['propia','Fabricación Propia (Taller)'],['terceros','Corte para Terceros (Cliente compra plancha)']].map(([k,l])=>html`<button key=${k} onClick=${()=>on(k)} className="text-xs px-3 py-2" style=${v===k?{background:'var(--ac)',color:'var(--acx)',fontWeight:700}:{color:'var(--mut)'}}>${l}</button>`)}</div>`;
const Bar=({l,v,max,col,t})=>html`<div className="mb-2"><div className="flex justify-between text-xs mb-1"><span>${l}</span><b>${t}</b></div><div className="bar"><div style=${{width:Math.max(2,Math.min(100,max?v/max*100:0))+'%',background:col}}/></div></div>`;

