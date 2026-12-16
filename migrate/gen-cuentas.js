/** Genera CUENTAS-USUARIOS.md: todas las cuentas del sistema agrupadas por persona. */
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
  // Usuarios
  const { data: users } = await s.from('usuarios').select('id, usuario, nombre, rol, activo').order('usuario');

  // Conteos de entregables (una sola pasada paginada)
  const respCount = new Map();
  const lidCount = new Map();
  let from = 0;
  while (true) {
    const { data } = await s.from('entregables').select('usuario_id, lider_id').range(from, from + 9999);
    if (!data || data.length === 0) break;
    for (const e of data) {
      respCount.set(e.usuario_id, (respCount.get(e.usuario_id) || 0) + 1);
      if (e.lider_id) lidCount.set(e.lider_id, (lidCount.get(e.lider_id) || 0) + 1);
    }
    if (data.length < 10000) break;
    from += 10000;
  }
  // Asignaciones de clientes
  const asigCount = new Map();
  from = 0;
  while (true) {
    const { data } = await s.from('usuario_clientes').select('usuario_id').range(from, from + 9999);
    if (!data || data.length === 0) break;
    for (const a of data) asigCount.set(a.usuario_id, (asigCount.get(a.usuario_id) || 0) + 1);
    if (data.length < 10000) break;
    from += 10000;
  }

  // Clustering por raíz de usuario (sin sufijos -L/-A, case-insensitive)
  const raiz = (x) => x.toLowerCase().replace(/-(l|a)$/, '');
  const clusters = new Map();
  for (const u of users) {
    const k = raiz(u.usuario);
    if (!clusters.has(k)) clusters.set(k, []);
    clusters.get(k).push(u);
  }
  // Casos conocidos de misma persona con raíz distinta
  const FUSIONES = [
    ['lgarcia', 'lgarcias'],                    // Lizeth García
    ['rarambulo', 'ricardo'],                   // Ricardo Arambulo
  ];
  for (const grupo of FUSIONES) {
    const keys = grupo.filter((g) => clusters.has(g));
    if (keys.length < 2) continue;
    const merged = keys.flatMap((k) => clusters.get(k));
    clusters.set(keys[0], merged);
    for (const k of keys.slice(1)) clusters.delete(k);
  }

  const fmt = (u) => ({
    usuario: u.usuario, rol: u.rol, activa: u.activo,
    resp: respCount.get(u.id) || 0, lid: lidCount.get(u.id) || 0, asig: asigCount.get(u.id) || 0,
  });

  const multi = [...clusters.entries()]
    .filter(([, arr]) => arr.length > 1)
    .sort((a, b) => (a[1][0].nombre || '').localeCompare(b[1][0].nombre || ''));
  const singles = [...clusters.values()].filter((arr) => arr.length === 1).map((a) => a[0])
    .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));

  const hoy = new Date().toISOString().slice(0, 10);
  let md = `# Inventario de cuentas de usuarios\n\n`;
  md += `Generado: ${hoy} · Fuente: tabla \`usuarios\` + conteos de \`entregables\` / \`usuario_clientes\`.\n\n`;
  md += `Columnas: **Eje.** = entregables donde es responsable (ejecuta) · **Líd.** = entregables donde es líder · **Cli.** = clientes asignados.\n\n`;

  md += `## Personas con múltiples cuentas (${multi.length})\n\n`;
  for (const [, arr] of multi) {
    const nombres = [...new Set(arr.map((u) => u.nombre))].join(' / ');
    md += `### ${nombres}\n\n`;
    md += `| Usuario | Rol | Estado | Eje. | Líd. | Cli. |\n|---|---|---|---|---|---|\n`;
    for (const u of arr) {
      const f = fmt(u);
      md += `| \`${f.usuario}\` | ${f.rol} | ${f.activa ? 'activa' : '**inactiva**'} | ${f.resp} | ${f.lid} | ${f.asig} |\n`;
    }
    md += `\n`;
  }

  md += `## Cuentas individuales (${singles.length})\n\n`;
  md += `| Nombre | Usuario | Rol | Estado | Eje. | Líd. | Cli. |\n|---|---|---|---|---|---|---|\n`;
  for (const u of singles) {
    const f = fmt(u);
    md += `| ${u.nombre} | \`${f.usuario}\` | ${f.rol} | ${f.activa ? 'activa' : 'inactiva'} | ${f.resp} | ${f.lid} | ${f.asig} |\n`;
  }
  md += `\n## Notas de saneamiento\n\n`;
  md += `- **Lizeth García**: \`lgarcia-L\` (líder) y \`lgarcia\` (analista) son las cuentas con uso; \`lgarcia-A\` y \`lgarcias-a\` no tienen ninguna referencia — dejar inactivas.\n`;
  md += `- **Ricardo Arambulo**: renombrar en orden → \`rarambulo\`(líder) pasa a \`rarambulo-L\`, y \`RICARDO\`(analista) pasa a \`rarambulo\`. Mapeos del scraper ya agregados.\n`;
  md += `- **Patricia Osorio**: \`posorio\` es su única cuenta con uso; \`posorio-A\` (Analista duplicada) sin referencias — inactiva.\n`;
  md += `- **Eduard Forero**: \`eforero\` y \`Eforero-L\` sin ningún uso ni en la BD ni en la legada — inactivar/borrar ambas.\n`;
  md += `- **Diana Casas**: ambas cuentas con uso histórico (111 líder / 59 ejecuta); inactividad intencional (ya no opera).\n`;
  md += `- **German Hincapie / Jenny Chavarro / Marco Castiblanco / Nathalie Vaquiro**: la cuenta base es LÍDER y la alterna \`-A\` es analista (patrón invertido pero consistente con la legada: ahí ejecutaban con la base).\n`;

  const out = path.join(__dirname, '..', 'CUENTAS-USUARIOS.md');
  fs.writeFileSync(out, md, 'utf8');
  console.log('Escrito:', out, `(${users.length} usuarios, ${multi.length} personas multi-cuenta, ${singles.length} individuales)`);
})();
