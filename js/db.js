/* Capa de datos: guarda y lee en Supabase. Si no hay conexión, la app sigue en modo local (localStorage). */
const DB = (() => {
  const cfg = window.MSV_CONFIG || {};
  const sb = (cfg.SUPABASE_URL && cfg.SUPABASE_KEY && window.supabase)
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY) : null;
  const q = ids => '(' + ids.map(i => '"' + String(i).replace(/"/g, '') + '"').join(',') + ')';

  /* Reemplaza el contenido de una tabla por la lista actual (upsert + borrar los que ya no existen). */
  async function replaceTable(table, rows) {
    if (rows.length) {
      const { error } = await sb.from(table).upsert(rows);
      if (error) throw error;
    }
    const del = sb.from(table).delete();
    const { error } = rows.length ? await del.not('id', 'in', q(rows.map(r => r.id))) : await del.neq('id', '');
    if (error) throw error;
  }

  return {
    enabled: !!sb,

    /* Bitácora: cada operación importante queda registrada. No bloquea la interfaz. */
    log(tipo, detalle) {
      if (!sb) return;
      sb.from('operaciones').insert({ tipo, detalle: detalle || {} }).then(r => { if (r.error) console.warn('log', r.error.message) });
    },

    async saveOrder(o, detalle) {
      if (!sb) return;
      const { error } = await sb.from('ordenes').upsert({
        id: o.id, modo: o.mode, piezas: o.pieces, planchas: o.sheets,
        retazos_usados: o.retN, ahorro: Math.round(o.ahorro * 100) / 100, detalle: detalle || {}
      });
      if (error) console.warn('orden', error.message);
    },

    /* Guarda inventario, retazos y configuración. Devuelve true si todo salió bien. */
    async saveSnapshot(S) {
      if (!sb) return false;
      try {
        const now = new Date().toISOString();
        await replaceTable('tableros', S.mats.map(m => ({
          id: m.id, name: m.name, color: m.c, largo: Math.round(+m.l), ancho: Math.round(+m.a),
          espesor: Math.round(+m.e), stock: Math.round(+m.stock || 0), precio: +m.precio || 0, updated_at: now
        })));
        await replaceTable('retazos', S.retazos.map(r => ({
          id: r.id, code: r.code || null, color: r.c, espesor: Math.round(+r.e),
          largo: Math.round(+r.l), ancho: Math.round(+r.a), updated_at: now
        })));
        const cfg = ['kerf', 'herr', 'cnt', 'mode', 'design'].map(k => ({ key: k, value: S[k] === undefined ? null : S[k], updated_at: now }));
        const { error } = await sb.from('config').upsert(cfg);
        if (error) throw error;
        return true;
      } catch (e) { console.warn('snapshot', e.message || e); return false; }
    },

    /* Al abrir la app: si la base ya tiene datos los usa; si está vacía, la llena con lo local. */
    async hydrate(S) {
      if (!sb) return { status: 'off' };
      try {
        const [t, r, c, o] = await Promise.all([
          sb.from('tableros').select('*').order('id'),
          sb.from('retazos').select('*'),
          sb.from('config').select('*'),
          sb.from('ordenes').select('*').order('created_at', { ascending: false }).limit(50)
        ]);
        const err = t.error || r.error || c.error || o.error;
        if (err) throw err;
        if (!t.data.length && !r.data.length && !c.data.length) {
          const ok = await DB.saveSnapshot(S);
          return { status: ok ? 'ok' : 'off', seeded: ok };
        }
        const state = {};
        const naturalId = (a, b) => (parseInt(String(a.id).replace(/\D/g, '')) || 0) - (parseInt(String(b.id).replace(/\D/g, '')) || 0);
        state.mats = t.data.sort(naturalId).map(x => ({ id: x.id, name: x.name, c: x.color, l: x.largo, a: x.ancho, e: x.espesor, stock: x.stock, precio: +x.precio }));
        state.retazos = r.data.sort(naturalId).map(x => ({ id: x.id, code: x.code, c: x.color, e: x.espesor, l: x.largo, a: x.ancho }));
        c.data.forEach(x => { if (x.value !== null) state[x.key] = x.value; });
        state.orders = o.data.map(x => ({ id: x.id, ts: Date.parse(x.created_at), pieces: x.piezas, sheets: x.planchas, retN: x.retazos_usados, ahorro: +x.ahorro, mode: x.modo }));
        return { status: 'ok', state };
      } catch (e) { console.warn('hydrate', e.message || e); return { status: 'off' }; }
    },

    async listOps(limit = 100) {
      if (!sb) return { error: 'Sin conexión a la base de datos' };
      const { data, error } = await sb.from('operaciones').select('*').order('created_at', { ascending: false }).limit(limit);
      return error ? { error: error.message } : { data };
    }
  };
})();
