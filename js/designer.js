function Designer({S,up,run,flash}){
  const d={...DEFD,...S.design},set=p=>up(s=>({design:{...DEFD,...s.design,...p}}));
  const [ex,setEx]=useState(false),[sel,setSel]=useState(null),pickRow=k=>setSel(v=>v===k?null:k);
  const mk=MODELS[d.model]?d.model:'ropm',dd={L:cl(mk,'L',+d.L||0),D:cl(mk,'D',+d.D||0),H:cl(mk,'H',+d.H||0)},[warn,setWarn]=useState(''),off=d.off||[],lock=!!d.lock,base=(d.base&&d.base.length===3?d.base:[dd.L,dd.D,dd.H]).map((v,i)=>cl(mk,'LDH'[i],+v||0));
  const applyModel=m=>{const dm=MODELS[m].d.slice();setWarn('');set({model:m,L:dm[0],D:dm[1],H:dm[2],base:dm,off:[]})};
  const tog=k=>up(st=>{const d0={...DEFD,...st.design},o=d0.off||[];return {design:{...d0,off:o.includes(k)?o.filter(x=>x!==k):[...o,k]}}});
  const setDim=(k,v)=>{const n=+v,i='LDH'.indexOf(k),msg='Dimensión ajustada al rango ergonómico y fabricable real';
    if(v===''||!isFinite(n)){setWarn('Ingresa un número válido en mm.');return}
    const [lo,hi]=LIM[mk][k];
    if(!lock){const c=Math.min(hi,Math.max(lo,Math.round(n)));setWarn(c!==Math.round(n)?`${msg} (${NK[k]}: ${c} mm; rango ${lo}–${hi} mm).`:'');set({[k]:c});return}
    let fmin=0,fmax=1e9;'LDH'.split('').forEach((x,j)=>{fmin=Math.max(fmin,LIM[mk][x][0]/base[j]);fmax=Math.min(fmax,LIM[mk][x][1]/base[j])});
    const f0=n/base[i],f=Math.min(fmax,Math.max(fmin,f0)),o={};
    'LDH'.split('').forEach((x,j)=>o[x]=cl(mk,x,Math.round(base[j]*f/5)*5));
    if(f===f0)o[k]=cl(mk,k,Math.round(n));
    setWarn(f!==f0?`${msg}: el escalado se detuvo en el límite (${NK[k]} ${o[k]} mm).`:'');set({...o,base})};
  const mat=S.mats.find(m=>m.id===d.matId)||S.mats[0],t=mat?mat.e:18,qty=Math.min(500,Math.max(1,Math.round(+d.qty||1)));
  const parts0=React.useMemo(()=>build(mk,dd.L,dd.D,dd.H,t,off),[mk,dd.L,dd.D,dd.H,t,off.join()]);const parts=parts0;
  const list=React.useMemo(()=>cuts(parts).map(p=>({...p,q:p.q*qty})),[parts,qty]);
  useEffect(()=>{if(sel&&!parts.some(p=>pkey(p)===sel))setSel(null)},[parts]);
  useEffect(()=>{if(!sel)return;const el=document.querySelector('.rrow.sel');if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest',behavior:'smooth'})},[sel]);
  const selPart=sel?parts.find(p=>pkey(p)===sel):null,selRow=sel?list.find(r=>r.key===sel):null;
  const info=selPart?(selRow?{name:selRow.name,dims:`${selRow.l} × ${selRow.a} × ${Math.round(Math.min(...selPart.size))} mm`,qty:selRow.q}:{name:selPart.name+(selPart.hw?' · herraje':' · vidrio'),dims:selPart.size.map(Math.round).join(' × ')+' mm',qty:parts.filter(p=>pkey(p)===sel).length*qty}):null;
  const fin=finish(mat),H5=S.herr||DEF.herr,pcs=React.useMemo(()=>mat?mkPieces(list,mat):[],[list,mat]);
  const q=React.useMemo(()=>mat?optimize(S.mats,S.mode==='terceros'?[]:S.retazos,pcs,+S.kerf||0):null,[pcs,mat,S.mats,S.retazos,S.mode,S.kerf]);
  const k=q?stats(q):null,mo=(+d.mo||0)*qty,cn=n=>parts.filter(p=>p.name===n).length*qty,nCor=cn('Corredera telescópica')/2,nTir=cn('Tirador'),nBis=cn('Bisagra cazoleta'),mRie=parts.filter(p=>p.name==='Riel corredizo').reduce((s0,p)=>s0+Math.max(...p.size)/1000,0)*qty,mTub=parts.filter(p=>p.name==='Tubo colgador').reduce((s0,p)=>s0+Math.max(...p.size)/1000,0)*qty,pRie=H5.rie===undefined?35:+H5.rie||0,pTub=H5.tub===undefined?18:+H5.tub||0,tapM=list.reduce((s0,p)=>s0+p.q*edgeF(p),0)/1000;
  const cHw=nCor*(+H5.cor||0)+nTir*(+H5.tir||0)+nBis*(+H5.bis||0)+tapM*(+H5.tap||0)+mRie*pRie+mTub*pTub,sub=k?k.cost+cHw+mo:0,tot=sub*(1+(+d.mg||0)/100);
  const send=()=>{if(!mat)return flash('Registra un tablero en el inventario primero.');
    const P=pcs;DB.log('despiece_enviado',{modelo:mk,largo:dd.L,profundidad:dd.D,altura:dd.H,cantidad:qty,material:mat.name,total:Math.round(tot*100)/100});up({pieces:P});run(P,'opt')};
  return html`<div className="grid lg:grid-cols-[360px_1fr] gap-4">
    <div className="grid gap-4 content-start">
      <div className="card grid gap-3"><div className="font-semibold flex items-center gap-2"><${Ic} n="box"/> Configurador</div>
        <${Sel} l="Modelo de mueble" v=${d.model} on=${v=>applyModel(v)} o=${Object.entries(MODELS).map(([k,m])=>[k,m.n])}/>
        <div className="grid grid-cols-3 gap-2"><${DimIn} l="Largo (mm)" r=${LIM[mk].L} v=${dd.L} on=${v=>setDim("L",v)}/><${DimIn} l="Profund. (mm)" r=${LIM[mk].D} v=${dd.D} on=${v=>setDim("D",v)}/><${DimIn} l="Altura (mm)" r=${LIM[mk].H} v=${dd.H} on=${v=>setDim("H",v)}/></div>
        ${warn?html`<div className="text-xs" style=${{color:"var(--ac)"}}>⚠ ${warn}</div>`:null}
        <div className="flex items-center justify-between gap-2"><span className="text-xs">Mantener proporción obligatoria</span><button className="text-xs px-3 py-1 rounded-full font-bold" style=${lock?{background:'var(--ok)',color:'#052e1b'}:{background:'#27272a',color:'var(--mut)'}} onClick=${()=>set({lock:!lock,base:[dd.L,dd.D,dd.H]})}>${lock?'ACTIVADO':'DESACTIVADO'}</button></div>
        <${In} l="Cantidad de muebles" t="number" v=${d.qty} on=${v=>set({qty:v})}/>
        <${Sel} l="Material (desde Inventario)" v=${mat?mat.id:''} on=${v=>set({matId:v})} o=${S.mats.map(m=>[m.id,`${m.name} · ${m.stock} pl.`])}/>
        ${mat&&k?[mat].map(m=>{const need=k.use[m.id]||0;return html`<div key=${m.id} className="text-xs" style=${{color:need<=m.stock?'var(--ok)':'var(--bad)'}}>${need<=m.stock?'●':'⚠'} ${m.name}: stock ${m.stock} pl. · requeridas ${need}</div>`}):html`<div className="text-xs bad">Sin tableros en el inventario.</div>`}</div>
      <div className="card grid gap-2"><div className="font-semibold flex items-center gap-2"><${Ic} n="layout-dashboard"/> Partes del mueble</div>
        <div className="flex flex-wrap gap-2">${(MOPT[mk]||[]).map(k=>{const on=!off.includes(k);return html`<button key=${k} onClick=${()=>tog(k)} className="text-xs px-3 py-1 rounded-full" style=${on?{border:'1px solid var(--ok)',color:'var(--ok)'}:{border:'1px solid var(--bd)',color:'var(--mut)',textDecoration:'line-through'}}>${on?'✓ ':'✕ '}${OPT[k]}</button>`})}</div>
        <div className="text-xs mut">Una parte desactivada se oculta en el visor y sale del despiece, la cotización y el optimizador.</div></div>
      <div className="card grid gap-2"><div className="font-semibold flex items-center gap-2"><${Ic} n="circle-dollar-sign"/> Cotizador</div>
        <div className="grid grid-cols-2 gap-2"><${In} l="Mano de obra por mueble (S/)" t="number" v=${d.mo} on=${v=>set({mo:v})}/><${In} l="Margen (%)" t="number" v=${d.mg} on=${v=>set({mg:v})}/></div>
        <details className="text-xs"><summary className="mut" style=${{cursor:'pointer'}}>Precios de herrajes e insumos (S/)</summary><div className="grid grid-cols-2 gap-2 mt-2"><${In} l="Par de correderas" t="number" v=${H5.cor} on=${v=>up({herr:{...H5,cor:v}})}/><${In} l="Tirador" t="number" v=${H5.tir} on=${v=>up({herr:{...H5,tir:v}})}/><${In} l="Bisagra cazoleta" t="number" v=${H5.bis} on=${v=>up({herr:{...H5,bis:v}})}/><${In} l="Tapacanto PVC por metro" t="number" v=${H5.tap} on=${v=>up({herr:{...H5,tap:v}})}/><${In} l="Riel corredizo por metro" t="number" v=${pRie} on=${v=>up({herr:{...H5,rie:v}})}/><${In} l="Tubo colgador por metro" t="number" v=${pTub} on=${v=>up({herr:{...H5,tub:v}})}/></div></details>
        ${k?html`<div className="text-sm grid gap-1"><div className="flex justify-between"><span className="mut">Piezas · área</span><b>${list.reduce((n,p)=>n+p.q,0)} · ${(k.pa/1e6).toFixed(2)} m²</b></div>
          <div className="flex justify-between"><span className="mut">Planchas nuevas (${k.sheets})</span><b>${money(k.costP)}</b></div>
          <div className="flex justify-between"><span className="mut">Retazos aprovechados (${k.retN}) (S/)</span><b>${money(k.costR)}</b></div>
          ${k.retN?html`<div className="text-xs mut">${q.bins.filter(b=>b.kind==='retazo').map(b=>b.label.replace('Retazo ','')).join(', ')} · cobro proporcional al área</div>`:null}
          ${Object.keys(k.by).length>1?Object.values(k.by).map(x=>{const mm=S.mats.find(m=>m.c===x.c&&m.e===x.e);return html`<div key=${x.c+x.e} className="text-xs mut">• ${mm?mm.name:x.c}: ${x.sheets} pl. (${money(x.costP)}) + ${x.retN} retazo(s) (${money(x.costR)})</div>`}):null}
          <div className="flex justify-between"><span className="mut">Material total</span><b>${money(k.cost)}</b></div>
          <div className="flex justify-between"><span className="mut">Herrajes y tapacanto (S/)</span><b>${money(cHw)}</b></div>
          <div className="text-xs mut">${nCor} par(es) de correderas · ${nTir} tirador(es) · ${nBis} bisagra(s) · ${tapM.toFixed(1)} m de tapacanto${mRie?` · ${mRie.toFixed(1)} m de riel`:''}${mTub?` · ${mTub.toFixed(1)} m de tubo`:''}</div>
          <div className="flex justify-between"><span className="mut">Mano de obra</span><b>${money(mo)}</b></div><div className="flex justify-between"><span className="mut">Merma estimada</span><b>${k.wS.toFixed(1)}%</b></div>
          <div className="flex justify-between text-lg pt-2" style=${{borderTop:'1px solid var(--bd)'}}><span>Precio total</span><b style=${{color:'var(--ac)'}}>${money(tot)}</b></div><div className="flex justify-between text-xs mut"><span>Por mueble</span><span>${money(tot/qty)}</span></div>
          ${S.mode==='terceros'?html`<div className="text-xs mut">Corte para Terceros: no se usan retazos del taller.</div>`:null}
          ${q.unplaced.length?html`<div className="bad text-xs">⚠ ${q.unplaced.length} pieza(s) exceden la plancha.</div>`:null}</div>`:null}</div></div>
    <div className="grid gap-4 content-start">
      <div className="card" style=${{padding:10}}><div className="flex flex-wrap gap-2 mb-2"><button className="btn2" style=${ex?{borderColor:'var(--ac)',color:'var(--ac)'}:null} onClick=${()=>setEx(!ex)}><${Ic} n="explode" s=${16}/> ${ex?'Vista Normal':'Vista Explosionada'}</button><button className="btn" onClick=${send}><${Ic} n="send" s=${16}/> Enviar Despiece al Optimizador</button><span className="text-xs mut self-center">Arrastra para rotar · rueda o pellizco para zoom</span></div>
        <${Viewer} parts=${parts} fin=${fin} exploded=${ex} sel=${sel} onPick=${setSel} info=${info}/></div>
      <div className="card overflow-x-auto"><div className="font-semibold mb-2">Despiece calculado (espesor ${t} mm descontado)</div><table className="w-full text-sm"><thead><tr className="mut"><th>Pieza</th><th>Largo</th><th>Ancho</th><th>Cant.</th></tr></thead><tbody>${list.map(p=>html`<tr key=${p.key} className=${'rrow'+(sel===p.key?' sel':'')} onClick=${()=>pickRow(p.key)}><td>${p.name}</td><td>${p.l} mm</td><td>${p.a} mm</td><td>${p.q}</td></tr>`)}${[['Correderas telescópicas (pares)',nCor,nCor*(+H5.cor||0),'hw|Corredera telescópica'],['Tiradores metálicos',nTir,nTir*(+H5.tir||0),'hw|Tirador'],['Bisagras cazoleta',nBis,nBis*(+H5.bis||0),'hw|Bisagra cazoleta'],['Rieles corredizos (m)',+mRie.toFixed(2),mRie*pRie,'hw|Riel corredizo'],['Tubo colgador metálico (m)',+mTub.toFixed(2),mTub*pTub,'hw|Tubo colgador'],['Tapacanto PVC (m)',+tapM.toFixed(2),tapM*(+H5.tap||0),null]].filter(r=>r[1]>0).map((r,i)=>html`<tr key=${'h'+i} className=${r[3]?'rrow'+(sel===r[3]?' sel':''):''} onClick=${r[3]?()=>pickRow(r[3]):null}><td>${r[0]}</td><td colSpan="2" className="mut">Herraje / Insumo (no se corta)</td><td>${r[1]} · ${money(r[2])}</td></tr>`)}${parts.some(p=>p.gl)?html`<tr className=${'rrow'+(sel==='gl|Espejo'?' sel':'')} onClick=${()=>pickRow('gl|Espejo')}><td>Espejo (vidrio, se cotiza aparte)</td><td colSpan="2" className="mut">no se corta</td><td>${parts.filter(p=>p.gl).length*qty}</td></tr>`:null}</tbody></table></div></div></div>`;
}
