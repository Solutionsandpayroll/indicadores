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
  const { data: users } = await s.from('usuarios').select('id, usuario, nombre, rol, activo').order('usuario');

  // 1) Mismo nombre exacto, varias cuentas
  const porNombre = new Map();
  for (const u of users) {
    const k = (u.nombre || '').trim().toLowerCase();
    if (!porNombre.has(k)) porNombre.set(k, []);
    porNombre.get(k).push(u);
  }
  console.log('══ Mismo nombre, múltiples cuentas ══');
  for (const [, arr] of [...porNombre.entries()].sort((a, b) => a[1][0].nombre.localeCompare(b[1][0].nombre))) {
    if (arr.length < 2) continue;
    const cuentas = arr.map((u) => `${u.usuario} (${u.rol}${u.activo ? '' : ', inactiva'})`).join(' · ');
    console.log(`  ${arr[0].nombre}: ${cuentas}`);
  }

  // 2) Raíz de usuario común (ignora sufijos -L / -A)
  const raiz = (x) => x.toLowerCase().replace(/-(l|a)$/, '');
  const porRaiz = new Map();
  for (const u of users) {
    const k = raiz(u.usuario);
    if (!porRaiz.has(k)) porRaiz.set(k, []);
    porRaiz.get(k).push(u);
  }
  console.log('\n══ Misma raíz de usuario (sin contar sufijos -L/-A) ══');
  for (const [k, arr] of [...porRaiz.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (arr.length < 2) continue;
    const cuentas = arr.map((u) => `${u.usuario} (${u.rol}${u.activo ? '' : ', inact.'})`).join(' · ');
    console.log(`  [${k}] ${arr[0].nombre}: ${cuentas}`);
  }
})();
