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
  const { data, error } = await s.from('entregables')
    .select('id, anio, mes, creado_en, cliente_id, usuario_id, lider_id, es_nuevo_modelo')
    .gte('creado_en', '2026-11-16').lt('creado_en', '2026-11-24')
    .limit(100000);
  if (error) { console.log('ERROR:', error.message); process.exit(1); }
  console.log('Entregables creados entre 16 y 23 nov 2026:', (data ?? []).length);

  const porDia = {}, porPeriodo = {};
  for (const e of data || []) {
    const d = (e.creado_en || '').slice(0, 10);
    porDia[d] = (porDia[d] || 0) + 1;
    const p = `${e.mes}/${e.anio}`;
    porPeriodo[p] = (porPeriodo[p] || 0) + 1;
  }
  console.log('\nPor día de creación:');
  for (const [d, n] of Object.entries(porDia).sort()) console.log(`  ${d}: ${n}`);
  console.log('\nPor período (mes/año del entregable):');
  for (const [p, n] of Object.entries(porPeriodo).sort((a, b) => b[1] - a[1])) console.log(`  ${p}: ${n}`);
})();
