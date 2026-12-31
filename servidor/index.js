/* API de la web para Cloudflare Workers + D1.
   Todas las llamadas van a /api/?r=accion y responden en JSON. Las tablas se crean solas la primera vez. */
const SESION = 'ajz_sesion', DIAS = 60, MAX_CUERPO = 2e6, MAX_CORTO = 1e4, MAX_VALOR = 2e5, MAX_CLAVES = 60, MAX_PARTIDAS = 3000, MAX_CUENTA = 4e7;
const TABLAS = [
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, nombre_clave TEXT NOT NULL UNIQUE, sal TEXT NOT NULL, clave TEXT NOT NULL, recuperacion TEXT NOT NULL, mascota TEXT NOT NULL DEFAULT 'buho', chesscom TEXT NOT NULL DEFAULT '', xp INTEGER NOT NULL DEFAULT 0, publico INTEGER NOT NULL DEFAULT 0, creado INTEGER NOT NULL, correo TEXT)`,
  `CREATE TABLE IF NOT EXISTS sesiones (ficha TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, caduca INTEGER NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS datos (usuario_id INTEGER NOT NULL, clave TEXT NOT NULL, valor TEXT NOT NULL, cambiado INTEGER NOT NULL, PRIMARY KEY (usuario_id, clave))`,
  `CREATE TABLE IF NOT EXISTS partidas (usuario_id INTEGER NOT NULL, partida TEXT NOT NULL, jugada_en INTEGER NOT NULL, modalidad TEXT NOT NULL, color TEXT NOT NULL, resultado TEXT NOT NULL, rival TEXT NOT NULL, elo INTEGER NOT NULL DEFAULT 0, elo_rival INTEGER NOT NULL DEFAULT 0, apertura TEXT NOT NULL, jugadas INTEGER NOT NULL DEFAULT 0, precision_media REAL, brillantes INTEGER NOT NULL DEFAULT 0, errores_graves INTEGER NOT NULL DEFAULT 0, analisis TEXT NOT NULL, revisada_en INTEGER NOT NULL, PRIMARY KEY (usuario_id, partida))`,
  `CREATE TABLE IF NOT EXISTS presencia (visitante TEXT PRIMARY KEY, pais TEXT NOT NULL DEFAULT '', visto INTEGER NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS conectados (hora INTEGER PRIMARY KEY, maximo INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS intentos (quien TEXT NOT NULL, momento INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS contadores (nombre TEXT PRIMARY KEY, valor INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS ajustes (nombre TEXT PRIMARY KEY, valor TEXT NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS identidades (proveedor TEXT NOT NULL, externo TEXT NOT NULL, usuario_id INTEGER NOT NULL, creado INTEGER NOT NULL, PRIMARY KEY (proveedor, externo)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS enlaces (ficha TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, caduca INTEGER NOT NULL) WITHOUT ROWID`,
  `CREATE UNIQUE INDEX IF NOT EXISTS i_ide ON identidades(usuario_id, proveedor)`,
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
/* Cabeceras de toda respuesta de la API. No hay ninguna de CORS a propósito: así ninguna otra web puede leer lo que responde. */
const CABECERAS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains', 'X-Robots-Tag': 'noindex' };
const CORREO = /^[^\s@<>"'(),:;\\]{1,64}@[^\s@<>"'(),:;\\]{1,180}\.[^\s@<>"'(),:;\\.]{2,60}$/;
const correoDe = v => { const c = txt(v, 300).normalize('NFKC').toLowerCase(); if (!CORREO.test(c)) falla('Escribe un correo válido.'); return c; };
const nombreClave = n => { if (!/^[\p{L}\p{N}_.\- ]{3,24}$/u.test(n)) falla('El nombre necesita entre 3 y 24 letras, números, espacios, puntos o guiones.'); return n.toLowerCase(); };

/* Se conserva mientras el Worker siga vivo, para gastar menos consultas */
let secreto = null, pimienta = null, directoMem = null;
async function prepara(env) {
  const db = env.DB;
  if (!db) falla('Falta conectar la base de datos. Revisa el ID en wrangler.jsonc.', 500);
  if (secreto) return;
  let s = null;
  try { s = await db.prepare(`SELECT valor, (SELECT COUNT(*) FROM sqlite_master WHERE name IN ('i_correo','enlaces'))=2 al_dia FROM ajustes WHERE nombre='secreto'`).first(); }
  catch (e) { if (!/no such table/i.test(String(e))) throw e; }
  if (s?.al_dia) secreto = s.valor;
  /* base de datos nueva, o de una versión anterior a la que le faltan tablas o columnas */
  else {
    await db.batch(TABLAS.map(s => db.prepare(s)));
    await db.prepare('SELECT correo FROM usuarios LIMIT 1').first().catch(() => db.prepare('ALTER TABLE usuarios ADD COLUMN correo TEXT').run()).catch(e => { if (!/duplicate column/i.test(String(e))) throw e; });
    await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS i_correo ON usuarios(correo)').run();
    secreto = (await db.prepare(`SELECT valor FROM ajustes WHERE nombre='secreto'`).first()).valor;
  }
  // La llave que protege correos e identidades vive fuera de la base de datos, como secreto del Worker: quien copie la base no la tiene
  pimienta = env.PIMIENTA || secreto;
}

class Peticion {
  constructor(req, env, url, ctx) { this.req = req; this.env = env; this.ctx = ctx; this.db = env.DB; this.url = url; this.cab = new Headers(CABECERAS); this.https = url.protocol === 'https:'; this.b = {}; }
  q(sql, ...a) { return this.db.prepare(sql).bind(...a); }
  json(d, st = 200) { return new Response(typeof d === 'string' ? d : JSON.stringify(d), { status: st, headers: this.cab }); }
  ip() { const i = this.req.headers.get('CF-Connecting-IP') || ''; return i.includes(':') ? i.split(':').slice(0, 4).join(':') : i; }   // en IPv6 cuenta la red entera, que es de una sola persona
  /* sesiones abiertas antes de que la cookie llevara prefijo: siguen valiendo hasta que caduquen */
  vieja() { const m = (this.req.headers.get('Cookie') || '').match(/(?:^|;\s*)ajz_sesion=([a-f0-9]{64})(?:;|$)/); return m ? m[1] : ''; }
  lee(n) { n = this.gn(n); for (const c of (this.req.headers.get('Cookie') || '').split(';')) { const i = c.indexOf('='); if (c.slice(0, i).trim() === n) return c.slice(i + 1).trim(); } return ''; }
  gn(n) { return this.https ? `__Host-${n}` : n; }   // con ese prefijo el navegador solo acepta la cookie de este dominio y por HTTPS
  cookie() { const t = this.lee(SESION) || this.vieja(); return HEX64.test(t) ? t : ''; }
  galleta(v, seg, n = SESION) { this.cab.append('Set-Cookie', `${this.gn(n)}=${v}; Path=/; Max-Age=${seg}; HttpOnly; SameSite=Lax${this.https ? '; Secure' : ''}`); }
  async leer(max) {
    // Solo se aceptan peticiones hechas por esta misma web (CSRF): cabecera propia, origen propio y SameSite.
    const h = this.req.headers, o = h.get('Origin'), sitio = h.get('Sec-Fetch-Site');
    if (h.get('X-Ajedrez') !== '1' || (o && o !== this.url.origin) || (sitio && sitio !== 'same-origin') || !/^application\/json\b/i.test(h.get('Content-Type') || '')) falla('Petición no válida.', 403);
    if (Number(h.get('Content-Length') || 0) > max) falla('Son demasiados datos.', 413);
    const trozos = []; let n = 0;
    if (this.req.body) for await (const t of this.req.body) { n += t.byteLength; if (n > max) falla('Son demasiados datos.', 413); trozos.push(t); }
    try { this.b = JSON.parse(await new Blob(trozos).text() || '{}'); } catch { falla('Datos mal formados.'); }
    if (!this.b || typeof this.b !== 'object' || Array.isArray(this.b)) falla('Datos mal formados.');
  }
  /* Frena los intentos repetidos, por conexión o por cuenta. Se guarda un resumen, nunca la IP. Se apunta antes de contar para que no se cuelen peticiones a la vez. */
  async freno(que, max, seg, quien = this.ip()) {
    const k = await resumen(`${que}|${quien}|${secreto}`), t = ahora();
    const [, , c] = await this.db.batch([this.q('DELETE FROM intentos WHERE momento<?', t - 3600), this.q('INSERT INTO intentos (quien,momento) VALUES (?,?)', k, t), this.q('SELECT COUNT(*) n FROM intentos WHERE quien=? AND momento>?', k, t - seg)]);
    if (c.results[0].n > max) falla('Demasiados intentos. Espera unos minutos.', 429);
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
  /* Por nombre o por correo. Un nombre no puede llevar @, así que no se confunden */
  async usuario(n) { n = txt(n, 300); return (n.includes('@') ? this.q('SELECT * FROM usuarios WHERE correo=?', await ocultaCorreo(n)) : this.q('SELECT * FROM usuarios WHERE nombre_clave=?', n.toLowerCase())).first(); }
  /* El navegador ya ha pasado la contraseña por PBKDF2 (600 000 vueltas); aquí se guarda otro resumen de ese resultado. */
  async clave(prefijo = '') { const sal = this.b['sal' + prefijo], c = this.b['clave' + prefijo]; if (!es(HEX32, sal) || !es(HEX64, c)) falla('Datos mal formados.'); return [sal, await resumen(`${sal}:${c}`)]; }
  async comprueba(u) { const c = es(HEX64, this.b.clave) ? this.b.clave : ''; return igual(await resumen(`${u?.sal || 'x'}:${c}`), u?.clave || '0'.repeat(64)); }
}

/* Entrar con Google o con Lichess. Se pide lo mínimo (un identificador, nunca el correo) y se guarda solo un resumen suyo.
   Google aparece en la web cuando sus claves están en el Worker como secretos; Lichess no necesita ninguna. */
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), deb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const b64t = t => b64(new TextEncoder().encode(t)), abreJson = t => JSON.parse(new TextDecoder().decode(deb64(t)));
const llave = () => crypto.subtle.importKey('raw', new TextEncoder().encode(pimienta), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const firma = async (uso, t) => b64(await crypto.subtle.sign('HMAC', await llave(), new TextEncoder().encode(`${uso}|${t}`)));
const sella = async (uso, d, seg) => { const t = b64t(JSON.stringify({ ...d, hasta: ahora() + seg })); return `${t}.${await firma(uso, t)}`; };
const abreSello = async (uso, v) => { const [t, f = ''] = String(v).split('.'); if (!t || !igual(f, await firma(uso, t))) return null; const d = abreJson(t); return d.hasta > ahora() ? d : null; };
const pide = async (u, o = {}) => { const r = await fetch(u, { ...o, headers: { Accept: 'application/json', ...o.headers }, signal: AbortSignal.timeout(10000) }); if (!r.ok) throw Error(`${new URL(u).host} ${r.status}`); return r.json(); };
const canjea = (u, d) => pide(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d).toString() });
/* La ficha llega directamente del proveedor por HTTPS; se comprueba que es para esta web, para este intento y que no ha caducado */
const identidad = (ficha, emisores, id, reto) => { const d = abreJson(ficha.split('.')[1]); if (!emisores.includes(d.iss) || d.aud !== id || d.nonce !== reto || !(d.exp > ahora()) || !d.sub) throw Error('ficha no válida'); return { id: d.sub }; };
const PROVEEDORES = {
  google: {
    pide: ['GOOGLE_ID', 'GOOGLE_SECRET'],
    ir: (e, d) => ['https://accounts.google.com/o/oauth2/v2/auth', { client_id: e.GOOGLE_ID, scope: 'openid', nonce: d.nonce, code_challenge: d.reto, code_challenge_method: 'S256', prompt: 'select_account' }],
    async quien(e, d) { const r = await canjea('https://oauth2.googleapis.com/token', { grant_type: 'authorization_code', code: d.code, redirect_uri: d.vuelta, client_id: e.GOOGLE_ID, client_secret: e.GOOGLE_SECRET, code_verifier: d.verifica }); return identidad(r.id_token, ['https://accounts.google.com', 'accounts.google.com'], e.GOOGLE_ID, d.nonce); },
  },
  lichess: {
    pide: [],
    ir: (e, d) => ['https://lichess.org/oauth', { client_id: d.host, code_challenge: d.reto, code_challenge_method: 'S256' }],
    async quien(e, d) {
      const r = await canjea('https://lichess.org/api/token', { grant_type: 'authorization_code', code: d.code, redirect_uri: d.vuelta, client_id: d.host, code_verifier: d.verifica }), h = { Authorization: `Bearer ${r.access_token}` };
      const u = await pide('https://lichess.org/api/account', { headers: h }); await fetch('https://lichess.org/api/token', { method: 'DELETE', headers: h }).catch(() => {}); return { id: u.id, nombre: u.username };
    },
  },
};
const disponibles = e => Object.keys(PROVEEDORES).filter(k => PROVEEDORES[k].pide.every(c => e[c]));
const externo = (k, id) => firma('identidad', `${k}|${id}`);
/* Del correo se guarda solo esta huella: sirve para reconocerlo cuando lo escribes, no para leerlo ni para escribirte */
const ocultaCorreo = c => firma('correo', c.normalize('NFKC').toLowerCase());
const IDAVUELTA = 'ajz_oauth', NUEVO = 'ajz_nuevo', LENGUAS = ['en', 'fr', 'de', 'zh', 'ar'];
/* /api/entrar/google manda al proveedor y /api/vuelta/google recibe la respuesta */
async function conCuenta(p, paso, k) {
  const e = p.env, q = p.url.searchParams, pr = PROVEEDORES[k], a = u => { p.cab.set('Location', u); p.cab.delete('Content-Type'); return new Response(null, { status: 302, headers: p.cab }); };
  const web = (l, h) => a(`/${LENGUAS.includes(l) ? l + '/' : ''}#${h}`), vuelta = `${p.url.origin}/api/vuelta/${k}`, host = p.url.host;
  if (paso === 'entrar') {
    const l = q.get('l'); if (!disponibles(e).includes(k)) return web(l, 'entrar-no');
    const estado = azar(16), verifica = azar(32), d = { reto: b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifica))), nonce: await resumen(verifica), host };
    p.galleta(await sella('ida', { k, estado, verifica, l, une: q.has('une') ? 1 : 0 }, 900), 900, IDAVUELTA);
    const [u, x] = pr.ir(e, d); return a(`${u}?${new URLSearchParams({ response_type: 'code', redirect_uri: vuelta, state: estado, ...x })}`);
  }
  const ida = await abreSello('ida', p.lee(IDAVUELTA)); p.galleta('', 0, IDAVUELTA);
  if (!ida || ida.k !== k || !igual(q.get('state') || '', ida.estado)) return web(ida?.l, 'entrar-no');
  if (!q.get('code')) return web(ida.l, ida.une ? 'perfil' : 'entrar-cancelado');
  let quien;
  try { await p.freno('externa', 20, 600); quien = await pr.quien(e, { code: q.get('code'), verifica: ida.verifica, nonce: await resumen(ida.verifica), vuelta, host }); if (!quien?.id) throw Error('sin identificador'); }
  catch (x) { console.error('entrar', k, x?.message || x); return web(ida.l, 'entrar-no'); }
  const ex = await externo(k, quien.id), f = await p.q('SELECT usuario_id FROM identidades WHERE proveedor=? AND externo=?', k, ex).first();
  if (ida.une) {
    const u = await p.yo(false); if (!u) return web(ida.l, 'entrar-no');
    if (f && f.usuario_id !== u.id) return web(ida.l, 'entrar-usada');
    if (!f) await p.q('INSERT INTO identidades (proveedor,externo,usuario_id,creado) VALUES (?,?,?,?) ON CONFLICT(usuario_id,proveedor) DO UPDATE SET externo=excluded.externo', k, ex, u.id, ahora()).run();
    return web(ida.l, 'entrar-unida');
  }
  if (f) { await p.abre(f.usuario_id); return web(ida.l, 'inicio'); }
  p.galleta(await sella('nuevo', { k, ex, nombre: txt(quien.nombre, 24) }, 1800), 1800, NUEVO); return web(ida.l, 'entrar-nuevo');
}
/* Correo para recuperar la contraseña. Se envía a la dirección que acaba de escribir la persona, porque aquí solo se guarda su huella */
const CARTA = {
  es: ['Recupera tu cuenta de CastlingLab', 'Has pedido una contraseña nueva. Este enlace sirve una vez y caduca en 30 minutos:', 'Elegir contraseña', 'Si no has sido tú, no hagas nada: tu cuenta sigue igual.'],
  en: ['Recover your CastlingLab account', 'You asked for a new password. This link works once and expires in 30 minutes:', 'Choose a password', "If this wasn't you, do nothing: your account stays the same."],
  fr: ['Récupère ton compte CastlingLab', 'Tu as demandé un nouveau mot de passe. Ce lien fonctionne une seule fois et expire dans 30 minutes :', 'Choisir un mot de passe', "Si ce n'était pas toi, ne fais rien : ton compte reste inchangé."],
  de: ['Dein CastlingLab-Konto wiederherstellen', 'Du hast ein neues Passwort angefordert. Dieser Link funktioniert einmal und läuft in 30 Minuten ab:', 'Passwort wählen', 'Wenn du das nicht warst, tu nichts: Dein Konto bleibt unverändert.'],
  zh: ['找回你的 CastlingLab 账户', '你申请了新密码。此链接只能使用一次，30 分钟后失效：', '设置密码', '如果不是你本人操作，请忽略，你的账户不会有任何变化。'],
  ar: ['استعد حسابك في CastlingLab', 'طلبت كلمة مرور جديدة. يعمل هذا الرابط مرة واحدة وتنتهي صلاحيته خلال 30 دقيقة:', 'اختيار كلمة مرور', 'إن لم تكن أنت فلا تفعل شيئًا: حسابك كما هو.'],
};
async function manda(env, para, l, url) {
  const [asunto, a, b, c] = CARTA[l], dir = l === 'ar' ? 'rtl' : 'ltr';
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${env.RESEND}`, 'Content-Type': 'application/json', 'User-Agent': 'castlinglab' }, body: JSON.stringify({ from: 'CastlingLab <cuenta@castlinglab.com>', to: [para], subject: asunto, text: `${a}\n\n${url}\n\n${c}`,
    html: `<div dir="${dir}" lang="${l}" style="font:16px/1.6 system-ui,sans-serif;color:#1a1b19;max-width:480px;margin:auto;padding:24px"><h1 style="font-size:22px;margin:0 0 14px">${asunto}</h1><p>${a}</p><p style="margin:24px 0"><a href="${url}" style="display:inline-block;background:#1a1b19;color:#fff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:8px">${b}</a></p><p style="color:#666">${c}</p></div>` }) });
  if (!r.ok) console.error('correo', r.status);
}
const ficha = u => ({ id: u.id, nombre: u.nombre, mascota: u.mascota, chesscom: u.chesscom, publico: !!u.publico, creado: u.creado, con_correo: !!u.correo });
const cogido = e => { if (/usuarios\.correo|i_correo/i.test(String(e))) falla('Ese correo ya tiene cuenta. Prueba a entrar.', 409); if (/UNIQUE/i.test(String(e))) falla('Ese nombre ya está cogido.', 409); throw e; };
/* Los valores ya están guardados como JSON válido: se unen sin volver a interpretarlos, que gasta mucha menos CPU. */
const une = (filas, k, v) => '{' + filas.map(f => `${JSON.stringify(f[k])}:${f[v]}`).join(',') + '}';

const GET = {
  async estado(p) {
    const u = await p.yo(false); if (!u) return p.json({ ok: 1, usuario: null, entrar: disponibles(p.env), correo: !!p.env.RESEND });
    const [d, a, r, c] = await p.db.batch([p.q('SELECT clave,valor FROM datos WHERE usuario_id=?', u.id), p.q('SELECT partida,analisis FROM partidas WHERE usuario_id=? ORDER BY revisada_en DESC LIMIT 40', u.id), p.q('SELECT partida FROM partidas WHERE usuario_id=?', u.id), p.q('SELECT proveedor FROM identidades WHERE usuario_id=?', u.id)]);
    return p.json(`{"ok":1,"entrar":${JSON.stringify(disponibles(p.env))},"correo":${!!p.env.RESEND},"usuario":${JSON.stringify({ ...ficha(u), sin_clave: !u.clave, con: c.results.map(x => x.proveedor) })},"datos":${une(d.results, 'clave', 'valor')},"analisis":${une(a.results, 'partida', 'analisis')},"revisadas":${JSON.stringify(r.results.map(x => x.partida))}}`);
  },
  async partida(p) {
    const u = await p.yo(), f = await p.q('SELECT analisis FROM partidas WHERE usuario_id=? AND partida=?', u.id, p.url.searchParams.get('id') || '').first();
    return f ? p.json(`{"ok":1,"analisis":${f.analisis}}`) : falla('No está.', 404);
  },
  async revisiones(p) {   // Las revisiones guardadas, de cuarenta en cuarenta
    const u = await p.yo(); await p.freno('revisiones', 300, 600);
    const { results: a } = await p.q('SELECT partida,analisis FROM partidas WHERE usuario_id=? ORDER BY revisada_en DESC, partida LIMIT 40 OFFSET ?', u.id, num(p.url.searchParams.get('desde'), 0, MAX_PARTIDAS)).all();
    return p.json(`{"ok":1,"analisis":${une(a, 'partida', 'analisis')}}`);
  },
  async exportar(p) {   // Todo lo que la web guarda de ti
    const u = await p.yo(), [d, g, c] = await p.db.batch([p.q('SELECT clave,valor FROM datos WHERE usuario_id=?', u.id), p.q('SELECT * FROM partidas WHERE usuario_id=? ORDER BY jugada_en', u.id), p.q('SELECT proveedor,creado FROM identidades WHERE usuario_id=?', u.id)]);
    return p.json(`{"cuenta":${JSON.stringify({ ...ficha(u), entra_con: c.results })},"datos":${une(d.results, 'clave', 'valor')},"partidas":${JSON.stringify(g.results)}}`);
  },
  async nuevo(p) {   // Quien vuelve de Google y compañía sin cuenta aquí: solo le falta elegir nombre
    const d = await abreSello('nuevo', p.lee(NUEVO)); if (!d) falla(CADUCADO, 401);
    return p.json({ ok: 1, con: d.k, nombre: d.nombre });
  },
  async clasificacion(p) {
    const u = await p.yo(false), { results: l } = await p.q('SELECT id,nombre,mascota,xp FROM usuarios WHERE publico=1 AND xp>0 ORDER BY xp DESC, id LIMIT 25').all();
    return p.json({ ok: 1, lista: l.map(x => ({ nombre: x.nombre, mascota: x.mascota, xp: x.xp, yo: u?.id === x.id })) });
  },
  async directo(p) { return p.json(await directo(p)); },
};
const CADUCADO = 'Has tardado demasiado. Vuelve a entrar.';
const POST = {
  async sal(p) {   // La sal de un nombre. Si no existe se responde con una inventada pero fija, para no revelar qué cuentas hay
    await p.freno('sal', 30, 600);
    const n = txt(p.b.nombre, 300).toLowerCase(), u = await p.usuario(n);
    return p.json({ ok: 1, sal: u ? u.sal : (await resumen(`sal|${n}|${secreto}`)).slice(0, 32) });
  },
  async registro(p) {
    const n = txt(p.b.nombre, 60), k = nombreClave(n), [sal, c] = await p.clave();
    await p.freno('registro', 8, 3600);
    const correo = await ocultaCorreo(correoDe(p.b.correo)), rec = codigo(), cc = es(CHESSCOM, p.b.chesscom) ? p.b.chesscom : '', m = es(MASCOTA, p.b.mascota) ? p.b.mascota : 'buho';
    const r = await p.q('INSERT INTO usuarios (nombre,nombre_clave,sal,clave,recuperacion,mascota,chesscom,creado,correo) VALUES (?,?,?,?,?,?,?,?,?)', n, k, sal, c, await resumen(rec + secreto), m, cc, ahora(), correo).run().catch(cogido);
    await p.abre(r.meta.last_row_id); return p.json({ ok: 1, codigo: rec });
  },
  async nuevo(p) {
    const d = await abreSello('nuevo', p.lee(NUEVO)); if (!d) falla(CADUCADO, 401);
    const n = txt(p.b.nombre, 60), k = nombreClave(n); await p.freno('registro', 8, 3600);
    const busca = () => p.q('SELECT usuario_id FROM identidades WHERE proveedor=? AND externo=?', d.k, d.ex).first(); let f = await busca();
    if (!f) {   // sin contraseña ni código: esas dos columnas vacías no coinciden nunca con nada
      await p.db.batch([p.q('INSERT INTO usuarios (nombre,nombre_clave,sal,clave,recuperacion,mascota,chesscom,creado) VALUES (?,?,?,?,?,?,?,?)', n, k, azar(16), '', '', es(MASCOTA, p.b.mascota) ? p.b.mascota : 'buho', es(CHESSCOM, p.b.chesscom) ? p.b.chesscom : '', ahora()),
        p.q('INSERT INTO identidades (proveedor,externo,usuario_id,creado) SELECT ?,?,id,? FROM usuarios WHERE nombre_clave=?', d.k, d.ex, ahora(), k)]).catch(cogido);
      f = await busca();
    }
    p.galleta('', 0, NUEVO); await p.abre(f.usuario_id); return p.json({ ok: 1 });
  },
  async entrar(p) {
    await p.freno('entrar', 10, 600); await p.freno('entrar-en', 40, 3600, txt(p.b.nombre, 300).toLowerCase());
    const u = await p.usuario(p.b.nombre), bien = await p.comprueba(u);
    if (!u || !bien) falla('El correo, el nombre o la contraseña no son correctos.', 401);
    await p.abre(u.id); return p.json({ ok: 1 });
  },
  async recuperar(p) {
    await p.freno('recuperar', 5, 1800); await p.freno('recuperar-en', 10, 3600, txt(p.b.nombre, 300).toLowerCase());
    const u = await p.usuario(p.b.nombre), x = (txt(p.b.codigo, 40).toUpperCase().replace(/[^A-Z0-9]/g, '').match(/.{1,4}/g) || []).join('-'), [sal, c] = await p.clave();
    if (!igual(await resumen(x + secreto), u?.recuperacion || '0'.repeat(64))) falla('El correo, el nombre o el código no son correctos.', 401);
    const rec = codigo();
    await p.db.batch([p.q('UPDATE usuarios SET sal=?, clave=?, recuperacion=? WHERE id=?', sal, c, await resumen(rec + secreto), u.id), p.q('DELETE FROM sesiones WHERE usuario_id=?', u.id)]);
    await p.abre(u.id); return p.json({ ok: 1, codigo: rec });
  },
  async olvido(p) {   // Responde siempre lo mismo y sin esperar al envío: así no se puede averiguar qué correos tienen cuenta
    if (!p.env.RESEND) falla('No existe esa acción.', 404);
    const c = correoDe(p.b.correo), l = Object.hasOwn(CARTA, p.b.idioma) ? p.b.idioma : 'en';
    await p.freno('olvido', 5, 3600); await p.freno('olvido-en', 3, 3600, c);
    p.ctx.waitUntil((async () => {
      const u = await p.usuario(c); if (!u) return;
      await p.freno('olvido-total', 40, 3600, 'todos');   // tope general, para no agotar los envíos del día
      const t = azar(32);
      await p.db.batch([p.q('DELETE FROM enlaces WHERE usuario_id=? OR caduca<?', u.id, ahora()), p.q('INSERT INTO enlaces (ficha,usuario_id,caduca) VALUES (?,?,?)', await resumen(t), u.id, ahora() + 1800)]);
      await manda(p.env, c, l, `${p.url.origin}/${l === 'es' ? '' : l + '/'}#clave-${t}`);
    })().catch(e => console.error('olvido', e?.message || e)));
    return p.json({ ok: 1 });
  },
  async renueva(p) {   // Contraseña nueva desde el enlace del correo
    await p.freno('renueva', 10, 1800);
    const [sal, c] = await p.clave(), t = es(HEX64, p.b.enlace) ? await resumen(p.b.enlace) : '';
    const f = await p.q('DELETE FROM enlaces WHERE ficha=? AND caduca>? RETURNING usuario_id', t, ahora()).first();   // se borra al usarlo: no vale dos veces
    if (!f) falla('Ese enlace ya no sirve. Pide otro.', 401);
    await p.db.batch([p.q('UPDATE usuarios SET sal=?, clave=? WHERE id=?', sal, c, f.usuario_id), p.q('DELETE FROM sesiones WHERE usuario_id=?', f.usuario_id), p.q('DELETE FROM enlaces WHERE usuario_id=?', f.usuario_id)]);
    await p.abre(f.usuario_id); return p.json({ ok: 1 });
  },
  async salir(p) { const t = p.cookie(); if (t) await p.q('DELETE FROM sesiones WHERE ficha=?', await resumen(t)).run(); p.galleta('', 0); if (p.https && p.vieja()) p.cab.append('Set-Cookie', 'ajz_sesion=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure'); return p.json({ ok: 1 }); },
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
    const [e, c] = await p.db.batch([p.q('SELECT 1 FROM partidas WHERE usuario_id=? AND partida=?', u.id, id), p.q('SELECT COUNT(*) n, SUM(LENGTH(analisis)) b FROM partidas WHERE usuario_id=?', u.id)]), nueva = !e.results.length, s = [];
    if (nueva && (c.results[0].n >= MAX_PARTIDAS || c.results[0].b + a.length > MAX_CUENTA)) s.push(p.q('DELETE FROM partidas WHERE usuario_id=? AND partida=(SELECT partida FROM partidas WHERE usuario_id=? ORDER BY revisada_en LIMIT 1)', u.id, u.id));
    s.push(p.q('INSERT OR REPLACE INTO partidas (usuario_id,partida,jugada_en,modalidad,color,resultado,rival,elo,elo_rival,apertura,jugadas,precision_media,brillantes,errores_graves,analisis,revisada_en) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', u.id, id, num(b.fecha, 0, 1e11), txt(b.modalidad, 12), b.color === 'b' ? 'b' : 'w', ['W', 'D', 'L'].includes(b.resultado) ? b.resultado : 'D', txt(b.rival, 40), num(b.elo, 0, 9999), num(b.elo_rival, 0, 9999), txt(b.apertura, 80), num(b.jugadas, 0, 9999), Math.max(0, Math.min(100, Number(b.precision) || 0)), num(b.brillantes, 0, 999), num(b.graves, 0, 999), a, ahora()));
    if (nueva) s.push(p.q(`UPDATE contadores SET valor=valor+1 WHERE nombre='analizadas'`));
    await p.db.batch(s); return p.json({ ok: 1 });
  },
  async cuenta(p) {   // Cambia nombre, contraseña o visibilidad
    const u = await p.yo(), b = p.b;
    if ('publico' in b) await p.q('UPDATE usuarios SET publico=? WHERE id=?', b.publico ? 1 : 0, u.id).run();
    if ('nombre' in b) { const n = txt(b.nombre, 60); await p.q('UPDATE usuarios SET nombre=?, nombre_clave=? WHERE id=?', n, nombreClave(n), u.id).run().catch(cogido); }
    if ('correo' in b) {
      await p.freno('cuenta', 10, 600);
      if (u.clave && !await p.comprueba(u)) falla('La contraseña actual no es correcta.', 401);
      await p.q('UPDATE usuarios SET correo=? WHERE id=?', await ocultaCorreo(correoDe(b.correo)), u.id).run().catch(cogido);
    }
    if ('claveNueva' in b) {
      await p.freno('cuenta', 10, 600);
      if (u.clave && !await p.comprueba(u)) falla('La contraseña actual no es correcta.', 401);
      const [sal, c] = await p.clave('Nueva'), rec = u.clave ? '' : codigo();   // la primera contraseña estrena código de recuperación
      await p.db.batch([p.q('UPDATE usuarios SET sal=?, clave=?, recuperacion=? WHERE id=?', sal, c, rec ? await resumen(rec + secreto) : u.recuperacion, u.id), p.q('DELETE FROM sesiones WHERE usuario_id=? AND ficha<>?', u.id, await resumen(p.cookie()))]);
      if (rec) return p.json({ ok: 1, codigo: rec });
    }
    if (typeof b.quitar === 'string') {
      const n = (await p.q('SELECT COUNT(*) n FROM identidades WHERE usuario_id=? AND proveedor<>?', u.id, b.quitar).first()).n;
      if (!u.clave && !n) falla('Pon antes una contraseña: ahora es tu única forma de entrar.');
      await p.q('DELETE FROM identidades WHERE usuario_id=? AND proveedor=?', u.id, b.quitar).run();
    }
    return p.json({ ok: 1 });
  },
  async borrar(p) {
    const u = await p.yo(); await p.freno('cuenta', 10, 600);
    if (u.clave && !await p.comprueba(u)) falla('La contraseña no es correcta.', 401);
    await p.db.batch([...['sesiones', 'datos', 'partidas', 'identidades', 'enlaces'].map(t => p.q(`DELETE FROM ${t} WHERE usuario_id=?`, u.id)), p.q('DELETE FROM usuarios WHERE id=?', u.id)]);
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
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = new Peticion(req, env, url, ctx);
    try {
      if (!['GET', 'HEAD', 'POST'].includes(req.method)) falla('Método no válido.', 405);
      if (env.LIMITE && !(await env.LIMITE.limit({ key: p.ip() })).success) falla('Demasiados intentos. Espera unos minutos.', 429);
      if (!url.pathname.startsWith('/api/')) return new Response('No encontrado', { status: 404 });
      const c = url.pathname.match(/^\/api\/(entrar|vuelta)\/([a-z]+)$/);
      if (c && req.method === 'GET' && Object.hasOwn(PROVEEDORES, c[2])) { await prepara(env); return await conCuenta(p, c[1], c[2]); }
      const r = url.searchParams.get('r') || '', post = req.method === 'POST', tabla = post ? POST : GET;
      if (!Object.hasOwn(tabla, r)) falla(Object.hasOwn(post ? GET : POST, r) ? 'Método no válido.' : 'No existe esa acción.', Object.hasOwn(post ? GET : POST, r) ? 405 : 404);
      if (post) await p.leer(r === 'datos' || r === 'partida' ? MAX_CUERPO : MAX_CORTO);
      await prepara(env);
      return await tabla[r](p);
    } catch (e) {
      if (e instanceof Fallo) return p.json({ error: e.message }, e.st);
      console.error('api', url.searchParams.get('r'), e?.message || e);
      return p.json({ error: 'El servidor ha tenido un problema. Prueba otra vez.' }, 500);
    }
  },
};
