/* ---------- Plano SVG ---------- */
const Plan=({b,mode})=>{
  const W=b.W,H=b.H,fs=Math.max(W,H)/55,ps=fs*.8;
  const tx=(x,y,t,c,sz)=>html`<text x=${x} y=${y} fontSize=${sz||fs} fill=${c} fontFamily="sans-serif">${t}</text>`;
  const lbl=f=>{const wide=f.w>fs*20,dm=`${Math.round(f.w)}×${Math.round(f.h)} mm`,c='#14532d';
    return html`<g>${mode==='terceros'?html`<g>${tx(f.x+fs*.6,f.y+fs*1.6,wide?'Sobrante para entregar al cliente':'Sobrante cliente',c)}${wide?tx(f.x+fs*.6,f.y+fs*3,`(No ingresa a stock) · ${dm}`,c):null}</g>`:html`<g>${tx(f.x+fs*.6,f.y+fs*1.6,wide?`Retazo: ${f.code||'—'} · ${dm}`:(f.code||'Retazo'),c)}${wide?tx(f.x+fs*.6,f.y+fs*3,'Retazo aprovechable',c):null}</g>`}</g>`};
  return html`<svg viewBox=${`0 0 ${W} ${H}`} className="w-full" style=${{maxWidth:760,border:'1px solid var(--bd)',background:'#fff'}}>
    <defs><pattern id="hat" width=${ps} height=${ps} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=${ps} height=${ps} fill="#e2e8f0"/><line x1="0" y1="0" x2="0" y2=${ps} stroke="#94a3b8" strokeWidth=${fs*.18}/></pattern></defs>
    <rect width=${W} height=${H} fill="url(#hat)"/>
    ${b.free.map((f,i)=>{const ok=reusable(f);
      return html`<g key=${'f'+i}>
        <rect x=${f.x} y=${f.y} width=${f.w} height=${f.h} fill=${ok?'#bbf7d0':'url(#hat)'} stroke=${ok?'#16a34a':'#94a3b8'} strokeWidth=${fs*.15} strokeDasharray=${`${fs} ${fs*.5}`}/>
        ${ok&&f.w>fs*8&&f.h>fs*3.5?lbl(f):null}
        ${!ok&&f.w>fs*11&&f.h>fs*3?html`<g>${tx(f.x+fs*.6,f.y+fs*1.6,'Desperdicio / Merma','#334155')}</g>`:null}
      </g>`})}
    ${b.placed.map((p,i)=>html`<g key=${'p'+i}>
      <rect x=${p.x} y=${p.y} width=${p.w} height=${p.h} fill=${`hsl(${hue(p.name)},65%,72%)`} stroke="#334155" strokeWidth=${fs*.12}/>
      ${p.w>fs*4&&p.h>fs*2?tx(p.x+fs*.5,p.y+fs*1.4,p.name.slice(0,Math.max(3,Math.floor(p.w/(fs*.62)))),'#0f172a'):null}
      ${p.w>fs*6&&p.h>fs*3.4?tx(p.x+fs*.5,p.y+fs*2.7,`${p.w}×${p.h}${p.r?' ↻':''}`,'#0f172a',fs*.9):null}
      ${p.irr&&p.w>fs*8&&p.h>fs*5?tx(p.x+fs*.5,p.y+fs*4,'Requiere calado','#7f1d1d',fs*.9):null}
    </g>`)}
  </svg>`;
};

