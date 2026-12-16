const fs = require('fs');
const path = require('path');
const { createClient } = require(path.join(__dirname, '..', 'backend', 'node_modules', '@supabase', 'supabase-js'));
function loadEnv() {
  const c = fs.readFileSync(path.join(__dirname, '..', 'backend', '.env'), 'utf8');
  for (const l of c.split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}
loadEnv();
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
(async () => {
  const { data: users } = await s.from('usuarios').select('id, usuario, nombre, rol, activo').in('usuario', ['jcante', 'jcante-L']);
  for (const u of users) {
    const { count: resp } = await s.from('entregables').select('*', { count: 'exact', head: true }).eq('usuario_id', u.id);
    const { count: lid } = await s.from('entregables').select('*', { count: 'exact', head: true }).eq('lider_id', u.id);
    const { count: asig } = await s.from('usuario_clientes').select('*', { count: 'exact', head: true }).eq('usuario_id', u.id);
    const { count: sv } = await s.from('salario_variable_valores').select('*', { count: 'exact', head: true }).eq('usuario_id', u.id);
    const { data: hist } = await s.from('entregables').select('anio, mes').eq('usuario_id', u.id).limit(100000);
    const perResp = new Set((hist || []).map((x) => `${x.mes}/${x.anio}`));
    console.log(`${u.usuario} (id ${u.id}, ${u.rol}${u.activo ? '' : ', inactiva'}) — ${u.nombre}`);
    console.log(`  responsable: ${resp} (períodos: ${perResp.size ? [...perResp].sort().length + ' meses' : '—'}) | líder: ${lid} | clientes asignados: ${asig} | valores SV: ${sv}`);
  }
})();
