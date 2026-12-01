// Zona privada de descargas OEP. Cloudflare Access hace el login (código por email);
// el Worker verifica el JWT de Access, lista los archivos del manifest y los entrega desde R2.

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
let certs; // ponytail: JWKS cacheado por isolate; Access rota llaves rara vez y un isolate nuevo las vuelve a pedir

const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function accessEmail(request, env) {
  const jwt = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!jwt || !env.ACCESS_TEAM || !env.ACCESS_AUD) return null;
  const [h, p, sig] = jwt.split('.');
  const header = JSON.parse(new TextDecoder().decode(b64url(h)));
  const payload = JSON.parse(new TextDecoder().decode(b64url(p)));
  const aud = [].concat(payload.aud);
  if (!aud.includes(env.ACCESS_AUD) || payload.exp * 1000 < Date.now()) return null;
  if (payload.iss !== `https://${env.ACCESS_TEAM}.cloudflareaccess.com`) return null;
  certs ??= (await (await fetch(`${payload.iss}/cdn-cgi/access/certs`)).json()).keys;
  const jwk = certs.find((k) => k.kid === header.kid);
  if (!jwk) { certs = undefined; return null; }
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
  return ok ? payload.email : null;
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mb = (b) => `${(b / 1e6).toFixed(1).replace('.', ',')} MB`;
const fecha = (d) => (d ? d.split('-').reverse().join('-') : '');

// Marca OEP (components/Logo.tsx): caja abierta a un trazo, hereda currentColor.
const LOGO = `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<path d="M12,54 L60,30 L108,54 L108,96 L60,120 L12,96 Z"/><path d="M12,54 L60,78 L108,54"/><path d="M60,78 L60,120"/><path d="M60,30 L108,54 L84,26 L36,2 Z"/></svg>`;
const DL = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 2v8m-3.5-3.5L8 10l3.5-3.5M3 13.5h10"/></svg>`;

function rows(list) {
  return list.map((e) => `<li class="row">
  <div class="row-main"><h3>${esc(e.title)}</h3><p>${esc(e.desc)}</p></div>
  <dl class="row-meta"><div><dt>Corte</dt><dd>${fecha(e.corte)}</dd></div><div><dt>Filas</dt><dd>${Number(e.rows).toLocaleString('es-CL')}</dd></div><div><dt>Tamaño</dt><dd>${mb(e.bytes)}</dd></div></dl>
  <a class="btn" href="/f/${encodeURIComponent(e.key)}" download>${DL}<span>Descargar .xlsx</span></a></li>`).join('');
}
const listOf = (list) => `<ul class="rows">${rows(list)}</ul>`;

function section(n, kicker, title, body, content, tone) {
  return `<section class="block ${tone}"><h2><span class="num">${n}</span><span class="headline">${title}</span><span class="tag">${kicker}</span></h2>
<p class="lede">${body}</p>${content}</section>`;
}

function page(manifest, email) {
  const upd = manifest.filter((e) => e.line === 'actualizado');
  const informes = [...new Set(manifest.filter((e) => e.line === 'informe').map((e) => e.informe))].sort().reverse();
  const [last, ...older] = informes;
  const inf = (name) => manifest.filter((e) => e.informe === name);
  const updCorte = upd.map((e) => e.corte).sort().pop();
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Bases de datos · OEP</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#1b2233;--paper:#f7f8f5;--line:rgba(27,34,51,.12);--mut:rgba(27,34,51,.62);--copper:#c2703d;--copper-dark:#9a5830;--mist:#e9eeec;
--display:'Space Grotesk',system-ui,sans-serif;--body:Inter,system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font:16px/1.6 var(--body);-webkit-font-smoothing:antialiased}
a{color:inherit}::selection{background:#0e9f6e;color:#fff}:focus-visible{outline:2px solid #0e9f6e;outline-offset:2px}
.wrap{max-width:1320px;margin:0 auto;padding:0 40px}
header.top{position:sticky;top:0;z-index:5;background:var(--paper);border-bottom:1px solid var(--line)}
.top .wrap{display:flex;align-items:center;gap:24px;height:56px}
.lockup{display:flex;align-items:center;gap:12px;text-decoration:none}.lockup svg{width:28px;height:28px}
.lockup .rule{width:1px;height:20px;background:rgba(27,34,51,.25)}.lockup b{display:block;font:700 17px/1 var(--display);letter-spacing:-.02em}
.lockup small{display:block;font:600 9px/1 var(--body);letter-spacing:.2em;text-transform:uppercase;color:var(--mut);margin-top:3px}
.top nav{margin-left:auto;display:flex;align-items:center;gap:20px;font-size:14px;font-weight:500}
.top nav a{text-decoration:none;color:var(--mut)}.top nav a:hover{color:var(--ink)}
.who{font:12px var(--mono);color:var(--mut);border-left:1px solid var(--line);padding-left:20px}
main .wrap{max-width:1040px;padding-top:56px;padding-bottom:72px}
.kicker{font:500 12px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:rgba(27,34,51,.55)}
h1{font:600 clamp(30px,2.8vw,40px)/1.1 var(--display);letter-spacing:-.03em;margin-top:16px}
.intro{max-width:680px;margin-top:16px;color:rgba(27,34,51,.72)}
.how{display:grid;grid-template-columns:repeat(3,1fr);margin-top:32px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.how div{padding:18px 22px;border-left:1px solid var(--line)}.how div:first-child{border-left:0;padding-left:0}
.how dt{font:600 12px var(--body);letter-spacing:.08em;text-transform:uppercase;color:rgba(27,34,51,.55)}.how dd{font-size:14px;margin-top:6px;color:rgba(27,34,51,.78)}
.how code{font:13px var(--mono);background:rgba(27,34,51,.06);padding:1px 5px}
.block{margin-top:56px}
.block h2{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 14px;border-bottom:1px solid var(--line);padding-bottom:12px}
.num{font:13px var(--mono);color:var(--copper-dark)}.headline{font:600 23px/1.25 var(--display);letter-spacing:-.025em}
.tag{margin-left:auto;font:500 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;padding:5px 9px;border:1px solid}
.frozen .tag{color:var(--ink);border-color:rgba(27,34,51,.35)}.live .tag{color:var(--copper-dark);border-color:rgba(194,112,61,.55);background:rgba(194,112,61,.07)}
.live h2{border-bottom-color:rgba(194,112,61,.45)}
.lede{max-width:720px;font-size:15px;color:rgba(27,34,51,.72);margin-top:14px}.lede strong{color:var(--ink);font-weight:600}
.rows{list-style:none;margin-top:8px}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:28px;align-items:center;padding:20px 0;border-bottom:1px solid var(--line)}
.row h3{font:600 16px/1.3 var(--display);letter-spacing:-.01em}.row p{font-size:14px;color:rgba(27,34,51,.65);margin-top:4px}
.row-meta{display:flex;gap:24px}.row-meta dt{font-size:12px;color:rgba(27,34,51,.55)}.row-meta dd{font:14px var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap;margin-top:2px}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:9px 15px;background:var(--ink);color:#fff;text-decoration:none;font-size:13px;font-weight:500;white-space:nowrap;border-radius:2px}
.btn:hover{background:#2c3650}.live .btn{background:transparent;color:var(--ink);border:1px solid rgba(27,34,51,.3)}.live .btn:hover{background:rgba(27,34,51,.04)}
details{margin-top:20px;border-top:1px solid var(--line)}summary{cursor:pointer;padding:14px 0;font:13px var(--mono);color:var(--mut)}
footer{background:var(--mist);border-top:1px solid var(--line)}
footer .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 24px;padding-top:20px;padding-bottom:20px;font:12px var(--mono);color:rgba(27,34,51,.6)}
@media (max-width:900px){.row{grid-template-columns:1fr;gap:12px}.how{grid-template-columns:1fr}.how div{border-left:0;padding:14px 0;border-top:1px solid var(--line)}.how div:first-child{border-top:0}}
@media (max-width:640px){.wrap{padding:0 16px}main .wrap{padding-top:32px}.lockup small,.lockup .rule,.top nav a:not(.out){display:none}.who{border:0;padding:0}.tag{margin-left:0}.btn{width:100%;justify-content:center}}
</style></head><body>
<header class="top"><div class="wrap">
<a class="lockup" href="https://oep-chile.com" aria-label="OEP · Inicio">${LOGO}<span class="rule"></span><span><b>OEP</b><small>Observatorio Económico de Permisos</small></span></a>
<nav><a href="https://oep-chile.com/informes/">Informes</a><a href="https://oep-chile.com/datos-metodologia/">Datos y metodología</a>
<span class="who" title="Sesión iniciada">${esc(email)}</span><a class="out" href="/cdn-cgi/access/logout">Salir</a></nav>
</div></header>
<main><div class="wrap">
<p class="kicker">Panel de Expertos · Acceso privado</p>
<h1>Bases de datos</h1>
<p class="intro">Las bases detrás de los informes del Observatorio, en Excel y listas para cruzar. Hay dos líneas distintas: las bases <strong>congeladas</strong> de cada informe publicado y las bases <strong>actualizadas</strong> al último corte.</p>
<dl class="how">
<div><dt>Cada archivo</dt><dd>Abre con una hoja «Léeme»: fuente, fecha de corte, universo, advertencias y diccionario de columnas.</dd></div>
<div><dt>Para cruzar</dt><dd>Todas las bases comparten <code>id_expediente</code>, el ID del expediente en el SEIA.</dd></div>
<div><dt>Para citar</dt><dd>Use la línea del informe: coincide exactamente con las cifras publicadas.</dd></div>
</dl>
${last ? section('01', 'Cifras publicadas · no cambian', `Bases del ${esc(last)}`,
    'Exactamente las bases con que se calcularon las cifras del informe publicado. No se modifican: cada nuevo informe agrega su propia versión.',
    listOf(inf(last)) + older.map((o) => `<details><summary>${esc(o)} · versiones anteriores</summary>${listOf(inf(o))}</details>`).join(''), 'frozen') : ''}
${section(last ? '02' : '01', 'Último corte · se renueva sola', 'Bases actualizadas',
    `Último corte disponible${updCorte ? ` (al ${fecha(updCorte)})` : ''}. SEIA se renueva el día 1 de cada mes; SMA y empleo cuando llega un nuevo corte. <strong>Pueden diferir de las cifras del informe publicado</strong>: incluyen proyectos ingresados y correcciones posteriores.`,
    listOf(upd), 'live')}
</div></main>
<footer><div class="wrap"><p>OEP · Observatorio Económico de Permisos — una iniciativa de Paribus</p><p>Fuentes: SEA (SEIA), SMA y fuentes públicas integradas · Cálculos OEP</p></div></footer>
</body></html>`;
}

export default {
  async fetch(request, env) {
    const email = await accessEmail(request, env);
    if (!email) return new Response('No autorizado', { status: 403 });
    const obj = await env.FILES.get('manifest.json');
    const manifest = obj ? await obj.json() : [];
    const url = new URL(request.url);
    if (url.pathname === '/') {
      return new Response(page(manifest, email), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store' } });
    }
    const key = url.pathname.startsWith('/f/') && decodeURIComponent(url.pathname.slice(3));
    const entry = key && manifest.find((e) => e.key === key); // allow-list: solo lo que está en el manifest
    const file = entry && (await env.FILES.get(entry.key));
    if (!file) return new Response('No encontrado', { status: 404 });
    console.log(JSON.stringify({ event: 'download', email, key }));
    const name = entry.key.split('/').pop().replace('.xlsx', `_corte_${entry.corte}.xlsx`);
    return new Response(file.body, { headers: {
      'content-type': XLSX, 'content-disposition': `attachment; filename="${name}"`, 'content-length': String(file.size),
      'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
  },
};
