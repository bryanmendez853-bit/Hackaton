function App(){
  const [S,setS]=useState(load),[tab,setTab]=useState('dis'),[msg,setMsg]=useState(''),[qrM,setQrM]=useState(null),[dbs,setDbs]=useState('load'),ready=React.useRef(false);
  const up=p=>setS(s=>({...s,...(typeof p==='function'?p(s):p)}));
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},[S]);
  /* Supabase: al abrir carga lo guardado; luego sincroniza los cambios */
  useEffect(()=>{DB.hydrate(S).then(r=>{if(r.state)setS(s=>migrate({...s,...r.state}));ready.current=r.status==='ok';setDbs(r.status)})},[]);
  useEffect(()=>{if(!ready.current)return;setDbs('sync');const t=setTimeout(()=>DB.saveSnapshot(S).then(ok=>setDbs(ok?'ok':'off')),800);return()=>clearTimeout(t)},[S.mats,S.retazos,S.cnt,S.kerf,S.herr,S.mode,S.design]);
  const flash=m=>{setMsg(m);setTimeout(()=>setMsg(''),4000)};
  const blankM={name:'',c:'',l:2440,a:2140,e:18,stock:0,precio:0},blankR={c:'',e:18,l:'',a:''};
  const blankP={name:'',l:'',a:'',q:1,e:18,c:'Roble',rot:'no',irr:'no'};
  const [mf,setMf]=useState(blankM),[rf,setRf]=useState(blankR),[pf,setPf]=useState(blankP);
  const colors=[...new Set(S.mats.map(m=>m.c))];

  const saveM=()=>{
    if(!mf.name||!mf.c||!(+mf.l>0)||!(+mf.a>0))return flash('Completa nombre, color y medidas del tablero.');
    const m={...mf,l:+mf.l,a:+mf.a,e:+mf.e,stock:+mf.stock,precio:+mf.precio};
    DB.log(m.id?'tablero_actualizado':'tablero_agregado',{name:m.name,color:m.c,espesor:m.e,stock:m.stock,precio:m.precio});
    up(s=>({mats:m.id?s.mats.map(x=>x.id===m.id?m:x):[...s.mats,{...m,id:uid()}]}));setMf(blankM);
  };
  const saveR=()=>{
    if(!rf.c||!(+rf.l>0)||!(+rf.a>0))return flash('Completa color y medidas del retazo.');
    const r={...rf,l:+rf.l,a:+rf.a,e:+rf.e};
    DB.log(r.id?'retazo_actualizado':'retazo_agregado',{color:r.c,espesor:r.e,largo:r.l,ancho:r.a});
    up(s=>{if(r.id){const o=s.retazos.find(x=>x.id===r.id)||{};if(o.c===r.c&&+o.e===r.e)return {retazos:s.retazos.map(x=>x.id===r.id?{...r,code:o.code}:x)}}
      const [code,cnt]=mkCode(s.cnt,r.c,r.e);return {cnt,retazos:r.id?s.retazos.map(x=>x.id===r.id?{...r,code}:x):[...s.retazos,{...r,id:uid(),code}]}});setRf(blankR);
  };
  const addP=()=>{
    if(!pf.name||!(+pf.l>0)||!(+pf.a>0)||!(+pf.q>0))return flash('Completa nombre, medidas y cantidad de la pieza.');
    const p={id:uid(),name:pf.name,l:Math.round(+pf.l),a:Math.round(+pf.a),q:Math.round(+pf.q),e:+pf.e,c:pf.c,rot:pf.rot==='si'&&pf.irr!=='si',irr:pf.irr==='si'};
    up(s=>({pieces:[...s.pieces,p]}));setPf({...pf,name:'',l:'',a:''});
  };
  const setMode=m=>{DB.log('modalidad_cambiada',{modo:m});up({mode:m});if(S.pieces.length&&S.result)run(S.pieces,'plano',m)};
  const run=(pieces,dest,mo)=>{
    if(!pieces.length)return flash('Agrega al menos una pieza.');
    const mode=mo||S.mode||'propia',r=optimize(S.mats,mode==='terceros'?[]:S.retazos,pieces,+S.kerf||0);r.mode=mode;
    if(mode==='propia'){let cnt={...S.cnt};r.bins.forEach(b=>b.free.forEach(f=>{if(reusable(f)){const [code,c2]=mkCode(cnt,b.c,b.e);cnt=c2;f.code=code}}));r.cnt=cnt}
    DB.log('cortes_optimizados',{modo:mode,piezas:pieces.reduce((n,p)=>n+p.q,0),tableros:r.bins.length,sin_ubicar:r.unplaced.length,origen:dest||'plano'});
    up({result:r});setTab(dest||'plano');
    if(r.unplaced.length)flash(`${r.unplaced.length} pieza(s) no se pudieron ubicar (sin material compatible o medida mayor a la plancha).`);
  };
  const sim=()=>{
    if(!S.mats.some(m=>m.c==='Roble'&&m.e===18))return flash('Se necesita un material con color "Roble" y espesor 18 mm en el inventario.');
    const P=[{name:'Tapa',l:1200,a:600,q:20,rot:false},{name:'Lateral',l:730,a:580,q:40,rot:true},{name:'Faldón',l:1160,a:300,q:20,rot:false}]
      .map(p=>({...p,id:uid(),e:18,c:'Roble',irr:false}));
    DB.log('simulacion_cargada',{piezas:P.reduce((n,p)=>n+p.q,0)});up({pieces:P});run(P);
  };
  const confirmar=()=>{
    const r=S.result;if(!r||r.confirmed)return;
    const st=stats(r),ter=r.mode==='terceros',usedR=ter?[]:r.bins.filter(b=>b.kind==='retazo').map(b=>b.refId),nN=ter?0:r.bins.reduce((n,b)=>n+b.free.filter(reusable).length,0);
    const oid=uid(),nPz=r.bins.reduce((n,b)=>n+b.placed.length,0),ahorro=st.mc-st.cost;
    DB.saveOrder({id:oid,mode:r.mode||'propia',pieces:nPz,sheets:st.sheets,retN:st.retN,ahorro},{costo:Math.round(st.cost*100)/100,merma_pct:Math.round(st.wS*10)/10,retazos_nuevos:nN,tableros:r.bins.length});
    DB.log('produccion_confirmada',{orden:oid,modo:r.mode||'propia',piezas:nPz,planchas:st.sheets,retazos_usados:st.retN,ahorro:Math.round(ahorro*100)/100});
    up(s=>{const keep=s.retazos.filter(x=>!usedR.includes(x.id)),nuevos=[];let cnt={...s.cnt};
      if(!ter)r.bins.forEach(b=>b.free.forEach(f=>{if(!reusable(f))return;let code=f.code;
        if(!code||keep.some(x=>x.code===code)||nuevos.some(x=>x.code===code)){const z=mkCode(cnt,b.c,b.e);code=z[0];cnt=z[1]}
        else{const m=/^(.+)-(\d+)$/.exec(code);if(m&&(cnt[m[1]]||0)<+m[2])cnt={...cnt,[m[1]]:+m[2]}}
        nuevos.push({id:uid(),code,c:b.c,e:b.e,l:Math.round(Math.max(f.w,f.h)),a:Math.round(Math.min(f.w,f.h))})}));
      return {mats:s.mats.map(m=>({...m,stock:Math.max(0,(+m.stock||0)-(st.use[m.id]||0))})),retazos:[...keep,...nuevos],cnt,orders:[{id:oid,ts:Date.now(),pieces:r.bins.reduce((n,b)=>n+b.placed.length,0),sheets:st.sheets,retN:st.retN,ahorro:st.mc-st.cost,mode:r.mode||'propia'},...(s.orders||[])].slice(0,50),result:{...r,confirmed:true}}});
    flash(ter?`Corte para terceros confirmado: −${st.sheets} plancha(s) vendida(s). El sobrante no ingresa al stock del taller.`:`Producción confirmada: −${st.sheets} plancha(s), −${usedR.length} retazo(s) consumido(s) y +${nN} retazo(s) nuevo(s) con código correlativo en Inventario.`);
  };
  const reset=()=>{if(confirm('¿Restaurar los datos iniciales? Se borrará todo lo guardado.')){DB.log('datos_restaurados',{});setS(migrate(DEF))}};

  const tabs=[['dis','Diseñador 3D','box'],['panel','Panel','layout-dashboard'],['inv','Inventario','package'],['opt','Optimización','scissors'],['plano','Plano 2D','ruler'],['rep','Reporte','circle-dollar-sign'],['hist','Operaciones','check-circle']];
  const st=S.result?stats(S.result):null;

  const Panel=()=>{
    const mats=S.mats,maxS=Math.max(20,...mats.map(m=>+m.stock||0)),crit=mats.filter(m=>(+m.stock||0)<=5);
    const capP=mats.reduce((a,m)=>a+(+m.stock||0)*(+m.precio||0),0),nP=mats.reduce((a,m)=>a+(+m.stock||0),0);
    const retVal=r=>{const m=mats.find(x=>x.c===r.c&&x.e===r.e);return m&&m.l*m.a?r.l*r.a/(m.l*m.a)*m.precio:0};
    const capR=S.retazos.reduce((a,r)=>a+retVal(r),0),tot=capP+capR,pR=tot?capR/tot*100:0,areaR=S.retazos.reduce((a,r)=>a+r.l*r.a,0)/1e6,ord=(S.orders||[]).slice(0,8);
    return html`<div className="grid gap-4">
    <div className="flex justify-end"><button className="btn2 text-xs mut" onClick=${reset}><${Ic} n="rotate-ccw" s=${14}/> Restaurar datos de fábrica</button></div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <${Kpi} i="package" tone=${crit.length?'':'ok'} l="Planchas disponibles" v=${nP} s=${'en '+mats.length+' tipos de tablero'}/>
      <${Kpi} i="circle-dollar-sign" l="Capital total en almacén" v=${money(tot)}/>
      <${Kpi} i="scissors" tone="ok" l="Retazos reutilizables" v=${S.retazos.length} s=${areaR.toFixed(2)+' m²'}/>
      <${Kpi} i="ruler" l="Órdenes confirmadas" v=${(S.orders||[]).length}/></div>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card"><div className="flex items-center justify-between mb-3"><div className="font-semibold">Estado y Alertas de Inventario</div>${crit.length?html`<span className="text-xs font-bold bad">⚠ ${crit.length} en stock crítico</span>`:html`<span className="text-xs ok">● Stock saludable</span>`}</div>
        ${mats.map(m=>{const st0=+m.stock||0,c=st0<=5,lo=st0<=10;return html`<div key=${m.id} className="mb-3"><div className="flex justify-between text-xs mb-1"><span>${m.name}</span><span style=${{color:c?'var(--bad)':lo?'var(--ac)':'var(--ok)'}}><b>${st0} pl.</b> · ${c?'CRÍTICO':lo?'Bajo':'OK'}</span></div><div className="bar"><div style=${{width:Math.max(2,Math.min(100,st0/maxS*100))+'%',background:c?'var(--bad)':lo?'var(--ac)':'var(--ok)'}}></div></div></div>`})}
        ${mats.length?null:html`<div className="mut text-sm">Sin tableros registrados.</div>`}</div>
      <div className="card"><div className="font-semibold mb-3">Capital en Planchas vs. Retazos</div>
        <div className="bar" style=${{height:16,display:'flex'}}><div style=${{width:(100-pR)+'%',background:'var(--ac)',height:'100%',borderRadius:0}}></div><div style=${{width:pR+'%',background:'var(--ok)',height:'100%',borderRadius:0}}></div></div>
        <div className="grid gap-2 text-sm mt-3"><div className="flex justify-between"><span><span style=${{color:'var(--ac)'}}>■</span> Tableros enteros (${nP} pl.)</span><b>${money(capP)}</b></div>
          <div className="flex justify-between"><span><span style=${{color:'var(--ok)'}}>■</span> Retazos reutilizables (${S.retazos.length})</span><b>${money(capR)}</b></div>
          <div className="flex justify-between text-lg pt-2" style=${{borderTop:'1px solid var(--bd)'}}><span>Capital total</span><b>${money(tot)}</b></div></div>
        <p className="text-xs mut mt-2">Los retazos se valoran por área, con el precio por m² de la plancha entera del mismo material y espesor (${pR.toFixed(1)}% del capital).</p></div></div>
    <div className="card overflow-x-auto"><div className="font-semibold mb-2">Últimas Órdenes Confirmadas</div>
      <table className="w-full text-sm"><thead><tr className="mut"><th>Fecha / hora</th><th>Modalidad</th><th>Piezas cortadas</th><th>Planchas usadas</th><th>Retazos usados</th><th>Ahorro obtenido</th></tr></thead><tbody>
        ${ord.length?ord.map(o=>html`<tr key=${o.id}><td>${new Date(o.ts).toLocaleString('es-PE',{dateStyle:'short',timeStyle:'short'})}</td><td>${o.mode==='terceros'?'Terceros':'Propia'}</td><td>${o.pieces}</td><td>${o.sheets}</td><td>${o.retN}</td><td className=${o.ahorro>=0?'ok':'bad'}><b>${money(o.ahorro)}</b></td></tr>`):html`<tr><td colSpan="6" className="mut">Aún no hay órdenes confirmadas. Confirma una producción desde el Plano 2D.</td></tr>`}
      </tbody></table></div></div>`};
  const Inv=()=>html`<div className="grid gap-4">
    <div className="card"><div className="font-semibold mb-2">Tableros (planchas enteras)</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <${In} l="Nombre" v=${mf.name} on=${v=>setMf({...mf,name:v})} c="col-span-2"/><${In} l="Color / textura" v=${mf.c} on=${v=>setMf({...mf,c:v})}/>
        <${In} l="Espesor (mm)" t="number" v=${mf.e} on=${v=>setMf({...mf,e:v})}/><${In} l="Largo (mm)" t="number" v=${mf.l} on=${v=>setMf({...mf,l:v})}/>
        <${In} l="Ancho (mm)" t="number" v=${mf.a} on=${v=>setMf({...mf,a:v})}/><${In} l="Stock (planchas)" t="number" v=${mf.stock} on=${v=>setMf({...mf,stock:v})}/>
        <${In} l="Precio por plancha (S/)" t="number" v=${mf.precio} on=${v=>setMf({...mf,precio:v})}/></div>
      <div className="mt-2 flex gap-2"><button className="btn" onClick=${saveM}><${Ic} n="save"/> ${mf.id?'Actualizar':'Agregar'} tablero</button>${mf.id?html`<button className="btn2" onClick=${()=>setMf(blankM)}>Cancelar</button>`:null}</div>
      <div className="overflow-x-auto mt-3"><table className="w-full text-sm"><thead><tr className="mut"><th>Nombre</th><th>Color</th><th>Medidas (mm)</th><th>Esp.</th><th>Stock</th><th>Precio</th><th></th></tr></thead><tbody>
        ${S.mats.map(m=>html`<tr key=${m.id}><td>${m.name}</td><td>${m.c}</td><td>${m.l}×${m.a}</td><td>${m.e} mm</td><td className=${m.stock<3?'bad font-semibold':''}>${m.stock}</td><td>${money(m.precio)}</td>
          <td className="flex gap-1"><button className="btn2" title="Editar" onClick=${()=>setMf(m)}>Editar</button><button className="btn2" title="Eliminar" onClick=${()=>{DB.log('tablero_eliminado',{name:m.name});up(s=>({mats:s.mats.filter(x=>x.id!==m.id)}))}}>Eliminar</button></td></tr>`)}
      </tbody></table></div></div>
    <div className="card"><div className="font-semibold mb-2">Retazos reutilizables</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2"><${In} l="Color" v=${rf.c} on=${v=>setRf({...rf,c:v})}/><${In} l="Espesor (mm)" t="number" v=${rf.e} on=${v=>setRf({...rf,e:v})}/><${In} l="Largo (mm)" t="number" v=${rf.l} on=${v=>setRf({...rf,l:v})}/><${In} l="Ancho (mm)" t="number" v=${rf.a} on=${v=>setRf({...rf,a:v})}/></div>
      <div className="mt-2 flex gap-2"><button className="btn" onClick=${saveR}><${Ic} n="save"/> ${rf.id?'Actualizar':'Agregar'} retazo</button>${rf.id?html`<button className="btn2" onClick=${()=>setRf(blankR)}>Cancelar</button>`:null}</div>
      <div className="overflow-x-auto mt-3"><table className="w-full text-sm"><thead><tr className="mut"><th>Código</th><th>Color</th><th>Medidas (mm)</th><th>Esp.</th><th></th></tr></thead><tbody>
        ${S.retazos.length?S.retazos.map(r=>html`<tr key=${r.id}><td><b style=${{color:"var(--ac)"}}>${r.code}</b></td><td>${r.c}</td><td>${r.l}×${r.a}</td><td>${r.e} mm</td><td className="flex gap-1"><button className="btn2" title="Etiqueta QR" onClick=${()=>setQrM(r)}>Etiqueta QR</button><button className="btn2" title="Editar" onClick=${()=>setRf(r)}>Editar</button><button className="btn2" title="Eliminar" onClick=${()=>{DB.log('retazo_eliminado',{code:r.code,color:r.c});up(s=>({retazos:s.retazos.filter(x=>x.id!==r.id)}))}}>Eliminar</button></td></tr>`):html`<tr><td colSpan="5" className="mut">Sin retazos guardados.</td></tr>`}
      </tbody></table></div></div></div>`;

  const Opt=()=>html`<div className="grid gap-4">
    <div className="card flex flex-wrap items-end gap-3"><button className="btn text-base" onClick=${sim}><${Ic} n="zap"/> Cargar Simulación: 20 Escritorios</button>
      <${In} l="Grosor de disco / kerf (mm)" t="number" v=${S.kerf} on=${v=>up({kerf:v})} c="w-44"/><div><div className="text-xs mut mb-1">Modalidad</div><${ModeSel} v=${S.mode} on=${m=>up({mode:m})}/></div></div>
    <div className="card"><div className="font-semibold mb-2">Agregar pieza</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <${In} l="Nombre de pieza" v=${pf.name} on=${v=>setPf({...pf,name:v})}/><${In} l="Largo (mm)" t="number" v=${pf.l} on=${v=>setPf({...pf,l:v})}/><${In} l="Ancho (mm)" t="number" v=${pf.a} on=${v=>setPf({...pf,a:v})}/><${In} l="Cantidad" t="number" v=${pf.q} on=${v=>setPf({...pf,q:v})}/>
        <${In} l="Espesor (mm)" t="number" v=${pf.e} on=${v=>setPf({...pf,e:v})}/>
        <${Sel} l="Color" v=${pf.c} on=${v=>setPf({...pf,c:v})} o=${colors.map(c=>[c,c])}/>
        <${Sel} l="¿Permite rotación (veta)?" v=${pf.rot} on=${v=>setPf({...pf,rot:v})} o=${[['no','No'],['si','Sí']]}/>
        <${Sel} l="¿Forma irregular / curva?" v=${pf.irr} on=${v=>setPf({...pf,irr:v})} o=${[['no','No'],['si','Sí']]}/></div>
      <p className="text-xs mut mt-2">Si es irregular, ingresa su extensión máxima: se usa el rectángulo envolvente mínimo (sin rotación) y se etiqueta “Requiere calado”.</p>
      <div className="mt-2 flex gap-2 flex-wrap"><button className="btn" onClick=${addP}><${Ic} n="plus"/> Agregar pieza</button><button className="btn" onClick=${()=>run(S.pieces)}><${Ic} n="cpu"/> Optimizar cortes</button><button className="btn2" onClick=${()=>up({pieces:[],result:null})}><${Ic} n="trash-2"/> Vaciar lista</button></div></div>
    ${S.result&&st?html`<div className="card flex flex-wrap gap-3 items-center justify-between" style=${{borderColor:"var(--ok)"}}><div className="text-sm"><b className="ok">Cálculo de cortes ejecutado:</b> ${S.result.bins.length} tableros · ${st.sheets} planchas nuevas (${money(st.costP)}) + ${st.retN} retazos (${money(st.costR)}) · merma ${st.wS.toFixed(1)}% · ${money(st.cost)}</div><button className="btn" onClick=${()=>setTab("plano")}><${Ic} n="ruler"/> Ver Plano 2D</button></div>`:null}
    <div className="card"><div className="font-semibold mb-2">Lista de despiece (${S.pieces.reduce((s,p)=>s+p.q,0)} piezas)</div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="mut"><th>Pieza</th><th>Medidas</th><th>Cant.</th><th>Material</th><th>Veta</th><th></th></tr></thead><tbody>
      ${S.pieces.length?S.pieces.map(p=>html`<tr key=${p.id}><td>${p.name}${p.irr?html` <span className="bad text-xs">· Requiere calado</span>`:''}</td><td>${p.l}×${p.a}</td><td>${p.q}</td><td>${p.c} ${p.e}mm</td><td>${p.rot?'Rotable':'Fija'}</td><td><button className="btn2" title="Eliminar" onClick=${()=>up(s=>({pieces:s.pieces.filter(x=>x.id!==p.id)}))}>Eliminar</button></td></tr>`):html`<tr><td colSpan="6" className="mut">Aún no hay piezas.</td></tr>`}
      </tbody></table></div></div></div>`;

  const Plano=()=>!S.result?html`<div className="card mut">Aún no hay optimización. Ve a “Optimización” y ejecuta los cortes.</div>`:html`<div className="grid gap-4">
    <div className="card flex flex-wrap gap-3 items-center justify-between"><div><div className="font-semibold">${S.result.bins.length} tablero(s) utilizados · kerf ${S.result.kerf} mm</div><div className="text-xs mut">${S.result.ts}${S.result.confirmed?' · Producción confirmada':''}</div></div><div className="noprint"><${ModeSel} v=${S.result.mode||S.mode} on=${setMode}/></div>
      <button className="btn2 noprint" onClick=${()=>window.print()}><${Ic} n="printer"/> Imprimir Orden de Corte</button><button className="btn noprint" disabled=${S.result.confirmed} style=${{opacity:S.result.confirmed?.5:1}} onClick=${confirmar}><${Ic} n="check-circle"/> ${S.result.confirmed?'Producción confirmada':'Confirmar Producción'}</button></div>
    <div className="onlyprint"><h2 style=${{fontSize:18,fontWeight:800}}>ORDEN DE CORTE · MADERA SMART VES</h2><div style=${{fontSize:12}}>${S.result.ts} · ${S.result.mode==='terceros'?'Corte para Terceros':'Fabricación Propia'} · kerf ${S.result.kerf} mm · ${(()=>{const g={};S.result.bins.forEach(b=>b.placed.forEach(p=>{const k=p.name+' '+p.w+'×'+p.h;g[k]=(g[k]||0)+1}));return Object.entries(g).map(([k,n])=>n+'× '+k).join(' · ')})()}</div></div>
    ${S.result.unplaced.length?html`<div className="card bad text-sm"><b>Piezas sin ubicar:</b> ${S.result.unplaced.map(p=>`${p.name} (${p.l}×${p.a}, ${p.c} ${p.e}mm)`).join('; ')}. Revisa el inventario o las medidas.</div>`:null}
    <div className="flex flex-wrap gap-3 text-xs"><span>🟦 Piezas útiles</span><span className="ok">${S.result.mode==='terceros'?'🟩 Sobrante para el cliente (≥500×400)':'🟩 Retazo aprovechable (≥500×400)'}</span><span className="mut">▨ Desperdicio / Merma</span></div>
    ${S.result.bins.map((b,i)=>html`<div className="card" key=${i}><div className="text-sm font-semibold mb-2">#${i+1} · ${b.label} (${b.c} ${b.e}mm) · ${b.W}×${b.H} mm · ${b.placed.length} piezas · aprovechamiento ${(b.placed.reduce((s,x)=>s+x.w*x.h,0)/(b.W*b.H)*100).toFixed(1)}%</div><${Plan} b=${b} mode=${S.result.mode}/></div>`)}
    ${S.result.mode!=='terceros'?(()=>{const Ls=[];S.result.bins.forEach(b=>b.free.forEach(f=>{if(reusable(f)&&f.code)Ls.push({code:f.code,c:b.c,e:b.e,l:Math.round(Math.max(f.w,f.h)),a:Math.round(Math.min(f.w,f.h))})}));return Ls.length?html`<div className="onlyprint"><div style=${{fontWeight:700,margin:'8px 0'}}>Etiquetas de retazos · recortar y pegar en el tablero sobrante</div>${Ls.map(x=>html`<${Lbl} key=${x.code} r=${x}/>`)}</div>`:null})():null}</div>`;

  const Rep=()=>!st?html`<div className="card mut">Ejecuta una optimización para ver el reporte económico.</div>`:html`<div className="grid gap-4">
    <div className="grid md:grid-cols-2 gap-3">
      <div className="card"><div className="font-semibold mb-2">Método Manual Tradicional</div><div className="text-sm grid gap-1"><div>Planchas estimadas: <b>${st.ms}</b></div><div>m² de material: <b>${(st.ma/1e6).toFixed(2)}</b></div><div>% desperdicio: <b className="bad">${st.wM.toFixed(1)}%</b></div><div>Costo total: <b>${money(st.mc)}</b></div></div><p className="text-xs mut mt-2">Estimado con 25% adicional de merma por cálculo empírico, sin uso de retazos.</p></div>
      <div className="card" style=${{borderColor:'var(--ac)'}}><div className="font-semibold mb-2">MADERA SMART VES</div><div className="text-sm grid gap-1"><div>Planchas nuevas usadas: <b>${st.sheets}</b></div><div>Retazos aprovechados: <b>${st.retN}</b> (${money(st.costR)})</div><div>m² aprovechados en piezas: <b>${(st.pa/1e6).toFixed(2)}</b></div><div>% desperdicio (merma real): <b className="ok">${st.wS.toFixed(1)}%</b></div><div>Costo total: <b>${money(st.cost)}</b></div><div>${S.result.mode==='terceros'?'Sobrante para el cliente':'Retazos aprovechables generados'}: <b>${st.reuN}</b> (${(st.reu/1e6).toFixed(2)} m²)</div></div></div></div>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3"><${Kpi} i="circle-dollar-sign" tone="ok" l="Ahorro neto" v=${money(st.mc-st.cost)} s=${st.mc?((st.mc-st.cost)/st.mc*100).toFixed(1)+'% menos costo':''}/><${Kpi} i="package" tone="ok" l="Planchas ahorradas" v=${st.ms-st.sheets}/><${Kpi} i="zap" tone="ok" l="Reducción de merma" v=${(st.wM-st.wS).toFixed(1)+' pts'}/></div>
    <div className="card"><div className="font-semibold mb-3">Impacto económico comparado</div><div className="grid md:grid-cols-3 gap-5">
      <div><div className="text-xs mut mb-2">Costo de material</div><${Bar} l="Taller Tradicional (Manual)" v=${st.mc} max=${Math.max(st.mc,st.cost)} col="#ef4444" t=${money(st.mc)}/><${Bar} l="MADERA SMART VES" v=${st.cost} max=${Math.max(st.mc,st.cost)} col="#10b981" t=${money(st.cost)}/></div>
      <div><div className="text-xs mut mb-2">Planchas necesarias</div><${Bar} l="Taller Tradicional (Manual)" v=${st.ms} max=${Math.max(st.ms,st.sheets)} col="#ef4444" t=${st.ms}/><${Bar} l="MADERA SMART VES" v=${st.sheets} max=${Math.max(st.ms,st.sheets)} col="#10b981" t=${st.sheets}/></div>
      <div><div className="text-xs mut mb-2">% de desperdicio</div><${Bar} l="Taller Tradicional (Manual)" v=${st.wM} max=${Math.max(st.wM,st.wS,1)} col="#ef4444" t=${st.wM.toFixed(1)+"%"}/><${Bar} l="MADERA SMART VES" v=${st.wS} max=${Math.max(st.wM,st.wS,1)} col="#10b981" t=${st.wS.toFixed(1)+"%"}/></div></div></div>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="mut"><th>Indicador</th><th>Manual</th><th>SMART VES</th></tr></thead><tbody>
      <tr><td>Planchas usadas</td><td>${st.ms}</td><td>${st.sheets}</td></tr><tr><td>m² aprovechados</td><td>${(st.pa/1e6).toFixed(2)}</td><td>${(st.pa/1e6).toFixed(2)}</td></tr>
      <tr><td>% desperdicio</td><td>${st.wM.toFixed(1)}%</td><td>${st.wS.toFixed(1)}%</td></tr><tr><td>Costo total</td><td>${money(st.mc)}</td><td>${money(st.cost)}</td></tr>
      <tr><td><b>Ahorro neto</b></td><td></td><td className="ok font-bold">${money(st.mc-st.cost)}</td></tr></tbody></table></div>
    ${S.mats.filter(m=>(st.use[m.id]||0)>m.stock&&!S.result.confirmed).map(m=>html`<div className="card bad text-sm" key=${m.id}>⚠ Stock insuficiente de ${m.name}: se requieren ${st.use[m.id]} y hay ${m.stock}.</div>`)}</div>`;

  const modal=qrM?html`<div className="modal" onClick=${()=>setQrM(null)}><div className="mcard" onClick=${e=>e.stopPropagation()}><div className="lblbig"><${QR} text=${qrText(qrM)} size=${200}/><div><div style=${{fontSize:30,fontWeight:800,letterSpacing:1}}>${qrM.code}</div><div>${qrM.c} · ${qrM.e} mm</div><div>${qrM.l}×${qrM.a} mm</div><div style=${{fontSize:11,marginTop:6}}>MADERA SMART VES</div></div></div>
    <div className="flex gap-2 justify-end noprint" style=${{marginTop:12}}><button className="btn" onClick=${()=>{document.body.classList.add('pl');window.addEventListener('afterprint',()=>document.body.classList.remove('pl'),{once:true});window.print()}}>Imprimir etiqueta</button><button className="btn2" style=${{color:'#000'}} onClick=${()=>setQrM(null)}>Cerrar</button></div></div></div>`:null;
  return html`<${React.Fragment}><div className="app max-w-7xl mx-auto p-3 md:p-5 grid gap-4">
    <header className="noprint flex flex-wrap items-center gap-3 justify-between"><div className="flex items-center gap-3">
      <svg width="46" height="46" viewBox="0 0 48 48"><polygon points="24,4 44,15 24,26 4,15" fill="#fbbf24"/><polygon points="4,15 24,26 24,46 4,35" fill="#b45309"/><polygon points="24,26 44,15 44,35 24,46" fill="#78350f"/><path d="M10 15.5l14 7.5M16 12.5l14 7.5M8 22l16 9M8 28l16 9M30 29v14M36 26v14" stroke="#09090b" strokeWidth="1" opacity=".35" fill="none"/></svg>
      <div><h1 className="text-xl md:text-2xl font-extrabold tracking-tight">MADERA <span style=${{color:"var(--ac)"}}>SMART VES</span></h1><p className="text-xs mut">Sistema inteligente para optimizar el aprovechamiento de madera</p></div></div>
    <span className="tag"><i className="dot"></i> Sistema activo · Parque Industrial VES · ${dbs==='ok'?'Base de datos conectada':dbs==='sync'?'Guardando…':dbs==='off'?'Modo local (sin base de datos)':'Conectando…'}</span></header>
    <nav className="noprint flex gap-1 overflow-x-auto pb-1">${tabs.map(([k,l,i])=>html`<button key=${k} className=${'tab '+(tab===k?'on':'')} onClick=${()=>setTab(k)}><${Ic} n=${i} s=${16}/> ${l}</button>`)}</nav>
    ${msg?html`<div className="card text-sm noprint" style=${{borderColor:'var(--ac)'}}>${msg}</div>`:null}
    ${tab==='dis'?html`<${Designer} S=${S} up=${up} run=${run} flash=${flash}/>`:tab==='panel'?Panel():tab==='inv'?Inv():tab==='opt'?Opt():tab==='plano'?Plano():tab==='hist'?html`<${Hist}/>`:Rep()}
  </div>${modal}<//>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
