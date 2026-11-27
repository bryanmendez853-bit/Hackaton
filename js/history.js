/* Pestaña "Operaciones": historial guardado en Supabase */
const OPS = {
  tablero_agregado: 'Tablero agregado', tablero_actualizado: 'Tablero actualizado', tablero_eliminado: 'Tablero eliminado',
  retazo_agregado: 'Retazo agregado', retazo_actualizado: 'Retazo actualizado', retazo_eliminado: 'Retazo eliminado',
  cortes_optimizados: 'Cortes optimizados', simulacion_cargada: 'Simulación cargada', despiece_enviado: 'Despiece enviado al optimizador',
  produccion_confirmada: 'Producción confirmada', modalidad_cambiada: 'Modalidad cambiada', datos_restaurados: 'Datos restaurados'
};
const Hist = () => {
  const [rows, setRows] = useState(null), [err, setErr] = useState('');
  const load = () => { setRows(null); setErr(''); DB.listOps(150).then(r => { if (r.error) setErr(r.error); else setRows(r.data) }) };
  useEffect(load, []);
  const fmt = d => Object.entries(d || {}).map(([k, v]) => k + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v)).join(' · ');
  return html`<div className="card overflow-x-auto">
    <div className="flex items-center justify-between mb-2"><div className="font-semibold">Historial de operaciones (guardado en la base de datos)</div><button className="btn2 text-xs" onClick=${load}><${Ic} n="rotate-ccw" s=${14}/> Actualizar</button></div>
    ${err ? html`<div className="bad text-sm">${err}</div>` : rows === null ? html`<div className="mut text-sm">Cargando…</div>` : html`<table className="w-full text-sm"><thead><tr className="mut"><th>Fecha / hora</th><th>Operación</th><th>Detalle</th></tr></thead><tbody>
      ${rows.length ? rows.map(x => html`<tr key=${x.id}><td>${new Date(x.created_at).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })}</td><td><b>${OPS[x.tipo] || x.tipo}</b></td><td className="mut" style=${{ whiteSpace: 'normal' }}>${fmt(x.detalle)}</td></tr>`) : html`<tr><td colSpan="3" className="mut">Aún no hay operaciones registradas.</td></tr>`}
    </tbody></table>`}</div>`;
};
