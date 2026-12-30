/* API de la web para Cloudflare Workers + D1.
   Todas las llamadas van a /api/?r=accion y responden en JSON. Las tablas se crean solas la primera vez. */
const SESION = 'ajz_sesion', DIAS = 60, MAX_CUERPO = 2e6, MAX_VALOR = 2e5, MAX_CLAVES = 60;
const TABLAS = [
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, nombre_clave TEXT NOT NULL UNIQUE, sal TEXT NOT NULL, clave TEXT NOT NULL, recuperacion TEXT NOT NULL, mascota TEXT NOT NULL DEFAULT 'buho', chesscom TEXT NOT NULL DEFAULT '', xp INTEGER NOT NULL DEFAULT 0, publico INTEGER NOT NULL DEFAULT 0, creado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sesiones (ficha TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, caduca INTEGER NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS datos (usuario_id INTEGER NOT NULL, clave TEXT NOT NULL, valor TEXT NOT NULL, cambiado INTEGER NOT NULL, PRIMARY KEY (usuario_id, clave))`,
  `CREATE TABLE IF NOT EXISTS partidas (usuario_id INTEGER NOT NULL, partida TEXT NOT NULL, jugada_en INTEGER NOT NULL, modalidad TEXT NOT NULL, color TEXT NOT NULL, resultado TEXT NOT NULL, rival TEXT NOT NULL, elo INTEGER NOT NULL DEFAULT 0, elo_rival INTEGER NOT NULL DEFAULT 0, apertura TEXT NOT NULL, jugadas INTEGER NOT NULL DEFAULT 0, precision_media REAL, brillantes INTEGER NOT NULL DEFAULT 0, errores_graves INTEGER NOT NULL DEFAULT 0, analisis TEXT NOT NULL, revisada_en INTEGER NOT NULL, PRIMARY KEY (usuario_id, partida))`,
  `CREATE TABLE IF NOT EXISTS presencia (visitante TEXT PRIMARY KEY, pais TEXT NOT NULL DEFAULT '', visto INTEGER NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS conectados (hora INTEGER PRIMARY KEY, maximo INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS intentos (quien TEXT NOT NULL, momento INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS contadores (nombre TEXT PRIMARY KEY, valor INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS ajustes (nombre TEXT PRIMARY KEY, valor TEXT NOT NULL) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS i_ses ON sesiones(usuario_id)`,
  `CREATE INDEX IF NOT EXISTS i_par ON partidas(usuario_id, revisada_en)`,
  `CREATE INDEX IF NOT EXISTS i_int ON intentos(quien, momento)`,
  `CREATE INDEX IF NOT EXISTS i_xp ON usuarios(publico, xp)`,
  `INSERT OR IGNORE INTO contadores (nombre,valor) VALUES ('analizadas',0),('problemas',0)`,
  `INSERT OR IGNORE INTO ajustes (nombre,valor) VALUES ('secreto', lower(hex(randomblob(32))))`,
];

class Fallo extends Error { constructor(m, st = 400) { super(m); this.st = st; } }
const falla = (m, st) => { throw new Fallo(m, st); };
const ahora = () => Math.floor(Date.now() / 1000);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const resumen = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const azar = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const igual = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const txt = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const num = (v, min, max) => Math.max(min, Math.min(max, Math.trunc(Number(v)) || 0));
const codigo = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; while (s.length < 16) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 248 && s.length < 16) s += a[x % 31]; return s.match(/.{4}/g).join('-'); };
const HEX32 = /^[a-f0-9]{32}$/, HEX64 = /^[a-f0-9]{64}$/, MASCOTA = /^[a-z]{1,16}$/, CHESSCOM = /^[\w-]{1,40}$/, CLAVE = /^[a-zA-Z0-9:_-]{1,40}$/;
const es = (re, v) => typeof v === 'string' && re.test(v);
const nombreClave = n => { if (!/^[\p{L}\p{N}_.\- ]{3,24}$/u.test(n)) falla('El nombre necesita entre 3 y 24 letras, números, espacios, puntos o guiones.'); return n.toLowerCase(); };

/* Se conserva mientras el Worker siga vivo, para gastar menos consultas */
let secreto = null, directoMem = null;
async function prepara(db) {
  if (!db) falla('Falta conectar la base de datos. Revisa el ID en wrangler.jsonc.', 500);
  if (secreto) return;
  try { secreto = (await db.prepare(`SELECT valor FROM ajustes WHERE nombre='secreto'`).first())?.valor; }
  catch (e) { if (!/no such table/i.test(String(e))) throw e; }
  if (!secreto) { await db.batch(TABLAS.map(s => db.prepare(s))); secreto = (await db.prepare(`SELECT valor FROM ajustes WHERE nombre='secreto'`).first()).valor; }
}

class Peticion {
  constructor(req, env, url) { this.req = req; this.db = env.DB; this.url = url; this.cab = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); this.b = {}; }
  q(sql, ...a) { return this.db.prepare(sql).bind(...a); }
  json(d, st = 200) { return new Response(typeof d === 'string' ? d : JSON.stringify(d), { status: st, headers: this.cab }); }
  cookie() { const t = (this.req.headers.get('Cookie') || '').match(/(?:^|;\s*)ajz_sesion=([a-f0-9]{64})(?:;|$)/); return t ? t[1] : ''; }
  galleta(v, seg) { this.cab.append('Set-Cookie', `${SESION}=${v}; Path=/; Max-Age=${seg}; HttpOnly; SameSite=Lax${this.url.protocol === 'https:' ? '; Secure' : ''}`); }
  async leer() {
    // La cabecera propia obliga a que la petición venga de esta misma web (protección CSRF junto a SameSite).
    if (this.req.headers.get('X-Ajedrez') !== '1') falla('Petición no válida.', 403);
    if (Number(this.req.headers.get('Content-Length') || 0) > MAX_CUERPO) falla('Son demasiados datos.', 413);
    const t = await this.req.text(); if (t.length > MAX_CUERPO) falla('Son demasiados datos.', 413);
    try { this.b = JSON.parse(t || '{}'); } catch { falla('Datos mal formados.'); }
    if (!this.b || typeof this.b !== 'object' || Array.isArray(this.b)) falla('Datos mal formados.');
  }
  /* Frena los intentos repetidos. Se guarda un resumen de la IP, nunca la IP. */
  async freno(que, max, seg) {
    const k = await resumen(`${que}|${this.req.headers.get('CF-Connecting-IP') || ''}|${secreto}`), t = ahora();
    const [, c] = await this.db.batch([this.q('DELETE FROM intentos WHERE momento<?', t - 3600), this.q('SELECT COUNT(*) n FROM intentos WHERE quien=? AND momento>?', k, t - seg)]);
    if (c.results[0].n >= max) falla('Demasiados intentos. Espera unos minutos.', 429);
    await this.q('INSERT INTO intentos (quien,momento) VALUES (?,?)', k, t).run();
  }
  async abre(id) {
    const t = azar(32), s = DIAS * 86400;
    await this.db.batch([this.q('DELETE FROM sesiones WHERE caduca<?', ahora()), this.q('INSERT INTO sesiones (ficha,usuario_id,caduca) VALUES (?,?,?)', await resumen(t), id, ahora() + s)]);
    this.galleta(t, s);
  }
  async yo(obliga = true) {
    const t = this.cookie(), u = t ? await this.q('SELECT u.* FROM sesiones s JOIN usuarios u ON u.id=s.usuario_id WHERE s.ficha=? AND s.caduca>?', await resumen(t), ahora()).first() : null;
    if (!u && obliga) falla('Tienes que iniciar sesión.', 401);
    return u;
  }
  usuario(n) { return this.q('SELECT * FROM usuarios WHERE nombre_clave=?', txt(n, 60).toLowerCase()).first(); }
  /* El navegador ya ha pasado la contraseña por PBKDF2 (600 000 vueltas); aquí se guarda otro resumen de ese resultado. */
  async clave(prefijo = '') { const sal = this.b['sal' + prefijo], c = this.b['clave' + prefijo]; if (!es(HEX32, sal) || !es(HEX64, c)) falla('Datos mal formados.'); return [sal, await resumen(`${sal}:${c}`)]; }
  async comprueba(u) { const c = es(HEX64, this.b.clave) ? this.b.clave : ''; return igual(await resumen(`${u?.sal || 'x'}:${c}`), u?.clave || '0'.repeat(64)); }
}
const ficha = u => ({ id: u.id, nombre: u.nombre, mascota: u.mascota, chesscom: u.chesscom, publico: !!u.publico, creado: u.creado });
const cogido = e => { if (/UNIQUE/i.test(String(e))) falla('Ese nombre ya está cogido.', 409); throw e; };
/* Los valores ya están guardados como JSON válido: se unen sin volver a interpretarlos, que gasta mucha menos CPU. */
const une = (filas, k, v) => '{' + filas.map(f => `${JSON.stringify(f[k])}:${f[v]}`).join(',') + '}';

const GET = {
  async estado(p) {
    const u = await p.yo(false); if (!u) return p.json({ ok: 1, usuario: null });
    const [d, a, r] = await p.db.batch([p.q('SELECT clave,valor FROM datos WHERE usuario_id=?', u.id), p.q('SELECT partida,analisis FROM partidas WHERE usuario_id=? ORDER BY revisada_en DESC LIMIT 40', u.id), p.q('SELECT partida FROM partidas WHERE usuario_id=?', u.id)]);
    return p.json(`{"ok":1,"usuario":${JSON.stringify(ficha(u))},"datos":${une(d.results, 'clave', 'valor')},"analisis":${une(a.results, 'partida', 'analisis')},"revisadas":${JSON.stringify(r.results.map(x => x.partida))}}`);
  },
  async partida(p) {
    const u = await p.yo(), f = await p.q('SELECT analisis FROM partidas WHERE usuario_id=? AND partida=?', u.id, p.url.searchParams.get('id') || '').first();
    return f ? p.json(`{"ok":1,"analisis":${f.analisis}}`) : falla('No está.', 404);
  },
  async exportar(p) {   // Todo lo que la web guarda de ti
    const u = await p.yo(), [d, g] = await p.db.batch([p.q('SELECT clave,valor FROM datos WHERE usuario_id=?', u.id), p.q('SELECT * FROM partidas WHERE usuario_id=? ORDER BY jugada_en', u.id)]);
    return p.json(`{"cuenta":${JSON.stringify(ficha(u))},"datos":${une(d.results, 'clave', 'valor')},"partidas":${JSON.stringify(g.results)}}`);
  },
  async clasificacion(p) {
    const u = await p.yo(false), { results: l } = await p.q('SELECT id,nombre,mascota,xp FROM usuarios WHERE publico=1 AND xp>0 ORDER BY xp DESC, id LIMIT 25').all();
    return p.json({ ok: 1, lista: l.map(x => ({ nombre: x.nombre, mascota: x.mascota, xp: x.xp, yo: u?.id === x.id })) });
  },
  async directo(p) { return p.json(await directo(p)); },
};
const POST = {
  async sal(p) {   // La sal de un nombre. Si no existe se responde con una inventada pero fija, para no revelar qué cuentas hay
    await p.freno('sal', 30, 600);
    const n = txt(p.b.nombre, 60).toLowerCase(), u = await p.usuario(n);
    return p.json({ ok: 1, sal: u ? u.sal : (await resumen(`sal|${n}|${secreto}`)).slice(0, 32) });
  },
  async registro(p) {
    const n = txt(p.b.nombre, 60), k = nombreClave(n), [sal, c] = await p.clave();
    await p.freno('registro', 8, 3600);
    const rec = codigo(), cc = es(CHESSCOM, p.b.chesscom) ? p.b.chesscom : '', m = es(MASCOTA, p.b.mascota) ? p.b.mascota : 'buho';
    const r = await p.q('INSERT INTO usuarios (nombre,nombre_clave,sal,clave,recuperacion,mascota,chesscom,creado) VALUES (?,?,?,?,?,?,?,?)', n, k, sal, c, await resumen(rec + secreto), m, cc, ahora()).run().catch(cogido);
    await p.abre(r.meta.last_row_id); return p.json({ ok: 1, codigo: rec });
  },
  async entrar(p) {
    await p.freno('entrar', 10, 600);
    const u = await p.usuario(p.b.nombre), bien = await p.comprueba(u);
    if (!u || !bien) falla('El nombre o la contraseña no son correctos.', 401);
    await p.abre(u.id); return p.json({ ok: 1 });
  },
  async recuperar(p) {
    await p.freno('recuperar', 5, 1800);
    const u = await p.usuario(p.b.nombre), x = (txt(p.b.codigo, 40).toUpperCase().replace(/[^A-Z0-9]/g, '').match(/.{1,4}/g) || []).join('-'), [sal, c] = await p.clave();
    if (!igual(await resumen(x + secreto), u?.recuperacion || '0'.repeat(64))) falla('El nombre o el código no son correctos.', 401);
    const rec = codigo();
    await p.db.batch([p.q('UPDATE usuarios SET sal=?, clave=?, recuperacion=? WHERE id=?', sal, c, await resumen(rec + secreto), u.id), p.q('DELETE FROM sesiones WHERE usuario_id=?', u.id)]);
    await p.abre(u.id); return p.json({ ok: 1, codigo: rec });
  },
  async salir(p) { const t = p.cookie(); if (t) await p.q('DELETE FROM sesiones WHERE ficha=?', await resumen(t)).run(); p.galleta('', 0); return p.json({ ok: 1 }); },
  async datos(p) {   // Guarda progreso y ajustes: {cambios:{clave:valor}}
    const u = await p.yo(), x = p.b.cambios; if (!x || typeof x !== 'object' || Array.isArray(x) || Object.keys(x).length > MAX_CLAVES) falla('Datos mal formados.');
    const hay = (await p.q('SELECT clave FROM datos WHERE usuario_id=?', u.id).all()).results.map(f => f.clave);
    if (new Set([...hay, ...Object.keys(x)]).size > MAX_CLAVES) falla('No caben más datos en esta cuenta.', 413);
    const s = [];
    for (const [k, v] of Object.entries(x)) {
      const j = JSON.stringify(v); if (!es(CLAVE, k) || j === undefined || j.length > MAX_VALOR) continue;
      s.push(p.q('INSERT INTO datos (usuario_id,clave,valor,cambiado) VALUES (?,?,?,?) ON CONFLICT(usuario_id,clave) DO UPDATE SET valor=excluded.valor, cambiado=excluded.cambiado', u.id, k, j, ahora()));
      if (k === 'xp') s.push(p.q('UPDATE usuarios SET xp=? WHERE id=?', num(v?.n, 0, 1e7), u.id));
      if (k === 'cfg' && es(MASCOTA, v?.ms) && v.ms !== u.mascota) s.push(p.q('UPDATE usuarios SET mascota=? WHERE id=?', v.ms, u.id));
      if (k === 'user' && es(CHESSCOM, v) && v !== u.chesscom) s.push(p.q('UPDATE usuarios SET chesscom=? WHERE id=?', v, u.id));
    }
    if (s.length) await p.db.batch(s); return p.json({ ok: 1 });
  },
  async partida(p) {
    const u = await p.yo(), b = p.b, id = txt(b.id, 120), a = JSON.stringify(b.analisis ?? null);
    if (!id || !b.analisis || typeof b.analisis !== 'object' || a.length > MAX_VALOR) falla('Datos mal formados.');
    const [e, c] = await p.db.batch([p.q('SELECT 1 FROM partidas WHERE usuario_id=? AND partida=?', u.id, id), p.q('SELECT COUNT(*) n FROM partidas WHERE usuario_id=?', u.id)]), nueva = !e.results.length, s = [];
    if (nueva && c.results[0].n >= 3000) s.push(p.q('DELETE FROM partidas WHERE usuario_id=? AND partida=(SELECT partida FROM partidas WHERE usuario_id=? ORDER BY revisada_en LIMIT 1)', u.id, u.id));
    s.push(p.q('INSERT OR REPLACE INTO partidas (usuario_id,partida,jugada_en,modalidad,color,resultado,rival,elo,elo_rival,apertura,jugadas,precision_media,brillantes,errores_graves,analisis,revisada_en) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', u.id, id, num(b.fecha, 0, 1e11), txt(b.modalidad, 12), b.color === 'b' ? 'b' : 'w', ['W', 'D', 'L'].includes(b.resultado) ? b.resultado : 'D', txt(b.rival, 40), num(b.elo, 0, 9999), num(b.elo_rival, 0, 9999), txt(b.apertura, 80), num(b.jugadas, 0, 9999), Math.max(0, Math.min(100, Number(b.precision) || 0)), num(b.brillantes, 0, 999), num(b.graves, 0, 999), a, ahora()));
    if (nueva) s.push(p.q(`UPDATE contadores SET valor=valor+1 WHERE nombre='analizadas'`));
    await p.db.batch(s); return p.json({ ok: 1 });
  },
  async cuenta(p) {   // Cambia nombre, contraseña o visibilidad
    const u = await p.yo(), b = p.b;
    if ('publico' in b) await p.q('UPDATE usuarios SET publico=? WHERE id=?', b.publico ? 1 : 0, u.id).run();
    if ('nombre' in b) { const n = txt(b.nombre, 60); await p.q('UPDATE usuarios SET nombre=?, nombre_clave=? WHERE id=?', n, nombreClave(n), u.id).run().catch(cogido); }
    if ('claveNueva' in b) {
      await p.freno('cuenta', 10, 600);
      if (!await p.comprueba(u)) falla('La contraseña actual no es correcta.', 401);
      const [sal, c] = await p.clave('Nueva');
      await p.db.batch([p.q('UPDATE usuarios SET sal=?, clave=? WHERE id=?', sal, c, u.id), p.q('DELETE FROM sesiones WHERE usuario_id=? AND ficha<>?', u.id, await resumen(p.cookie()))]);
    }
    return p.json({ ok: 1 });
  },
  async borrar(p) {
    const u = await p.yo(); await p.freno('cuenta', 10, 600);
    if (!await p.comprueba(u)) falla('La contraseña no es correcta.', 401);
    await p.db.batch([...['sesiones', 'datos', 'partidas'].map(t => p.q(`DELETE FROM ${t} WHERE usuario_id=?`, u.id)), p.q('DELETE FROM usuarios WHERE id=?', u.id)]);
    p.galleta('', 0); return p.json({ ok: 1 });
  },
  async latido(p) {   // Visitantes en directo. El país lo da Cloudflare; no se guarda la IP
    if (!es(HEX32, p.b.v)) falla('Datos mal formados.');
    const c = p.req.cf?.country || txt(p.b.pais, 2).toUpperCase(), pais = /^[A-Z]{2}$/.test(c) && c !== 'XX' ? c : '', t = ahora(), n = num(p.b.problemas, 0, 60);
    const s = [p.q('INSERT INTO presencia (visitante,pais,visto) VALUES (?,?,?) ON CONFLICT(visitante) DO UPDATE SET pais=excluded.pais, visto=excluded.visto', p.b.v, pais, t)];
    if (n) s.push(p.q(`UPDATE contadores SET valor=valor+? WHERE nombre='problemas'`, n));
    if (Math.random() < .05) s.push(p.q('DELETE FROM presencia WHERE visto<?', t - 600), p.q('DELETE FROM conectados WHERE hora<?', Math.floor(t / 3600) - 48));
    await p.db.batch(s); return p.json(await directo(p));
  },
};
async function directo(p) {
  const t = ahora(), h = Math.floor(t / 3600), v = t - VENTANA; if (directoMem && t - directoMem.t < 8) return directoMem.d;
  const [a, b, c, u] = await p.db.batch([p.q('SELECT pais, COUNT(*) n FROM presencia WHERE visto>? GROUP BY pais ORDER BY n DESC', v), p.q('SELECT hora,maximo FROM conectados WHERE hora>?', h - 24), p.q('SELECT nombre,valor FROM contadores'), p.q('SELECT COUNT(*) n FROM usuarios')]);
  const n = a.results.reduce((s, x) => s + x.n, 0), horas = Array(24).fill(0), k = Object.fromEntries(c.results.map(x => [x.nombre, x.valor]));
  for (const x of b.results) if (x.hora <= h) horas[x.hora - h + 23] = x.maximo;
  if (n > horas[23]) { horas[23] = n; await p.q('INSERT INTO conectados (hora,maximo) VALUES (?,?) ON CONFLICT(hora) DO UPDATE SET maximo=MAX(maximo,excluded.maximo)', h, n).run(); }
  const d = { ok: 1, conectados: n, paises: a.results.filter(x => x.pais), horas, analizadas: k.analizadas || 0, problemas: k.problemas || 0, jugadores: u.results[0].n };
  directoMem = { t, d }; return d;
}
const VENTANA = 160;   // segundos desde el último latido (se envía uno cada 70)

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = new Peticion(req, env, url);
    try {
      if (!url.pathname.startsWith('/api/')) return new Response('No encontrado', { status: 404 });
      const r = url.searchParams.get('r') || '', post = req.method === 'POST', tabla = post ? POST : GET;
      if (!Object.hasOwn(tabla, r)) falla(Object.hasOwn(post ? GET : POST, r) ? 'Método no válido.' : 'No existe esa acción.', Object.hasOwn(post ? GET : POST, r) ? 405 : 404);
      if (post) await p.leer();
      await prepara(p.db);
      return await tabla[r](p);
    } catch (e) {
      if (e instanceof Fallo) return p.json({ error: e.message }, e.st);
      console.error('api', e?.message || e);
      return p.json({ error: 'El servidor ha tenido un problema. Prueba otra vez.' }, 500);
    }
  },
};
