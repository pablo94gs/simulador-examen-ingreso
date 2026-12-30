/* Aula interactiva: cursos de Fundamentos de Matemáticas y de Física (videos por ejercicio, avance y lección por capítulo)
   y simulador de lecciones libre con el banco del libro.
   El contenido (aula/indice.js y aula/<id>.js) está cifrado con AES-GCM. Desde el 21-dic-2026 el acceso es libre (pedido de Pablo):
   la llave viene en aula/llave.js («abierta») y nadie escribe usuario ni clave. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), cuerpo = $("aula-cuerpo");
  const LETRAS = "ABCDE", ANCHO = 915;
  // Dos cursos con el mismo motor: «mat» (Fundamentos de Matemáticas) y «fis» (Física, Bolívar Flores). Cada uno guarda su avance aparte.
  const CURSOS = {
    mat: { tit: "Fundamentos de Matemáticas", indice: "indice", txt: "txt_c", k: ["aula_hechos_v1", "aula_lecciones_v1", "curso_lecciones_v2", "curso_tarea_v1"] },
    fis: { tit: "Física", indice: "fis_indice", txt: "fis_txt_c", k: ["fis_hechos_v1", "fis_lecciones_v1", "fis_curso_lecciones_v1", "fis_curso_tarea_v1"] },
  };
  // Cursos de la Universidad de Guayaquil con la misma estructura (ug_cursos.js, generado por cifrar.py): lección de 30 minutos.
  for (const [m, c] of Object.entries(window.UG_CURSOS || {}))
    CURSOS["ug_" + m] = { tit: c.tit, indice: "ugc_" + m, txt: `ugc_${m}_c`, min: 30, pool: 15, ug: m, k: ["hechos", "lecciones", "curso_lecciones", "curso_tarea"].map(x => `ugc_${m}_${x}_v1`) };
  // Preparación ESPE (29-dic-2026): cursos armados con capítulos de otros cursos, recortados al temario (espe_cursos.js).
  for (const [k, c] of Object.entries(window.ESPE_CURSOS || {}))
    CURSOS["espe_" + k] = { tit: c.tit, espe: k, min: 50, pool: 30, k: ["hechos", "lecciones", "curso_lecciones", "curso_tarea"].map(x => `espe_${k}_${x}_v1`) };
  for (const [g, G] of Object.entries(window.ESPE_GRUPOS || {}))       // simulacro por grupo: todos los capítulos de sus materias
    CURSOS["espe_g" + g] = { tit: G.tit || `Simulacro ESPE · Grupo ${g}`, espeGrupo: g, min: G.min || 90, pool: 30, k: ["hechos", "lecciones", "curso_lecciones", "curso_tarea"].map(x => `espe_g${g}_${x}_v1`) };
  const LIBROS = {};
  let CUR = "mat", HECHOS, HISTL, CLEC, CTAR;
  let llave = null, LIBRO = null, lec = null, tic = null, vigia = null;
  const urls = new Map();
  const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };

  // ---------- cifrado ----------
  // Los archivos del aula son .js que llaman a window.__aula(nombre, contenido): se cargan con <script>, que
  // funciona igual en la página publicada y abriendo index.html con doble clic.
  const espera = new Map();
  window.__aula = (nombre, texto) => { const f = espera.get(nombre); espera.delete(nombre); f?.(texto); };
  function traer(nombre) {
    return new Promise((ok, mal) => {
      const s = document.createElement("script");
      espera.set(nombre, ok);
      s.src = `aula/${nombre}.js?v=${window.AULA_V || ""}`;
      s.onerror = () => { espera.delete(nombre); s.remove(); mal(new TypeError("no se pudo descargar " + nombre)); };
      s.onload = () => s.remove();
      document.head.append(s);
    });
  }
  const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  // Acceso libre: la llave del aula viene tal cual en llave.js («abierta»).
  async function llaveAbierta() {
    const a = JSON.parse(await traer("llave"));
    return crypto.subtle.importKey("raw", bytes(a.abierta), "AES-GCM", false, ["decrypt"]);
  }
  async function descifrar(nombre, k) {
    const b = bytes(await traer(nombre));
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12) }, k, b.subarray(12));
  }
  function ordenar(libro) {                       // los ejercicios anteriores al primer tema se agrupan en el primero
    for (const c of libro) { const primero = c.secciones[0][0]; for (const x of [...c.ejemplos, ...c.propuestos]) x.s ??= primero; }
    return libro;
  }
  /** Abre el aula (acceso libre). Devuelve "" si se abrió, o el mensaje de error. */
  async function abrir() {
    if (!window.crypto || !crypto.subtle) return "Este navegador no permite abrir el aula desde aquí. Entra por la página publicada en internet.";
    let k, datos;
    try { k = await llaveAbierta(); datos = await descifrar("indice", k); }
    catch (e) { return e instanceof TypeError ? "No se pudo descargar el aula. Revisa tu conexión e inténtalo de nuevo." : "No se pudo abrir el aula. Recarga la página e inténtalo de nuevo."; }
    llave = k; LIBROS.mat = JSON.parse(new TextDecoder().decode(datos));
    try { LIBROS.fis = JSON.parse(new TextDecoder().decode(await descifrar(CURSOS.fis.indice, k))); } catch { LIBROS.fis = null; }
    for (const l of [LIBROS.mat, LIBROS.fis || []]) ordenar(l);
    return "";
  }

  function usar(k) {
    if (!LIBROS[k]) k = "mat";
    CUR = k; LIBRO = LIBROS[k]; [HECHOS, HISTL, CLEC, CTAR] = CURSOS[k].k;
  }
  const TIT = () => CURSOS[CUR].tit;
  const numEj = (it, n) => String(it.n).includes(".") ? it.n : `${n}.${it.n}`;
  const etq = p => p.et || `Ejercicio propuesto ${p.n}`;

  // ---------- ejercicios escritos (texto + KaTeX), cifrados por capítulo ----------
  const TXT = new Map(), pedidos = new Map();
  function textos(n) {
    const c = cap(n);
    if (!c || !c.txt) return Promise.resolve();
    const clave = c.src || CURSOS[CUR].txt + n;          // capítulo prestado de otro curso (ESPE): su archivo de origen
    if (!pedidos.has(clave)) pedidos.set(clave, descifrar(clave, llave)
      .then(b => { for (const o of JSON.parse(new TextDecoder().decode(b))) TXT.set(o.id, o); })
      .catch(() => pedidos.delete(clave)));
    return pedidos.get(clave);
  }
  const formulasBase = el => window.renderMathInElement?.(el, { throwOnError: false,
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }] });
  /** Además de dibujar las fórmulas, a las que son más anchas que la pantalla les pone desplazamiento propio (celular). */
  const formulas = el => { const r = formulasBase(el);
    for (const k of el.querySelectorAll(".katex")) { if (k.closest(".katex-display")) continue;
      const caja = k.closest("li,p,td,.tar-op>span,div"), ancho = caja?.clientWidth || 0;
      if (ancho && [...k.querySelectorAll(".katex-html>.base")].some(b => b.offsetWidth > ancho)) k.classList.add("larga"); }
    return r; };
  /** Enunciado escrito si ya existe; si no, el recorte del libro. */
  function enunciado(it, alt) {
    const t = TXT.get(it.id);
    if (!t) return img(it.id, it.h, alt);
    return `<div class="texto">${t.enun}${t.figura ? `<div class="figura">${t.figura}</div>` : ""}</div>`
      + (t.usar_imagen ? `<p class="origen" style="margin:8px 0 4px">Figura:</p>${img(it.id, it.h, alt)}` : "")
      + ((t.ops || []).some(o => String(o).trim()) ? `<ol class="ops-txt">${t.ops.map(o => `<li>${o}</li>`).join("")}</ol>` : "");
  }
  const cuerpoSol = t => `<div class="texto">${t.sol}<p class="resp-final"><b>Respuesta:</b> ${t.resp}</p>${t.nota ? `<p class="origen">Nota: ${t.nota}</p>` : ""}</div>`;
  const verSol = (it, rotulo) => { const t = TXT.get(it.id); return t ? `<details class="sol"><summary>${rotulo || "Ver la solución"}</summary>${cuerpoSol(t)}</details>` : ""; };

  // ---------- imágenes cifradas ----------
  const img = (id, h, alt) => `<div class="lienzo"><img class="cif" data-a="${id}" width="${ANCHO}" height="${h}" alt="${esc(alt)}"></div>`;
  async function cargar(el) {
    const id = el.dataset.a;
    if (!id || el.dataset.ok) return;
    el.dataset.ok = "1";
    try {
      if (!urls.has(id)) urls.set(id, descifrar(id, llave).then(b => URL.createObjectURL(new Blob([b], { type: "image/webp" }))));
      el.src = await urls.get(id);
    } catch { urls.delete(id); delete el.dataset.ok; el.alt = "No se pudo cargar la imagen. Revisa tu conexión."; }
  }
  function activar() {
    vigia?.disconnect();
    vigia = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cargar(e.target); vigia.unobserve(e.target); } }), { rootMargin: "500px" });
    cuerpo.querySelectorAll("img.cif").forEach(i => vigia.observe(i));
  }
  function pintar(html, titulo) {
    cuerpo.classList.remove("ancho-curso"); cuerpo.innerHTML = html; $("aula-tit").textContent = titulo || "Aula interactiva";
    $("aula-reloj").hidden = $("aula-entregar").hidden = !((lec && !lec.fin) || (ugs && !ugs.fin) || clec);
    formulas(cuerpo); activar(); window.scrollTo(0, 0);
  }

  // ---------- datos ----------
  const cap = n => LIBRO.find(c => c.cap === n);
  const hechos = () => new Set(leer(HECHOS, []));
  const migas = partes => `<nav class="migas">${partes.map(([t, a]) => a ? `<button class="enlace" data-acc="${a}">${esc(t)}</button>` : `<b>${esc(t)}</b>`).join(" › ")}</nav>`;

  // ---------- curso interactivo (Matemáticas o Física, según CUR) ----------
  // Pedido de Pablo (9 y 10-dic-2026). Todos los capítulos están abiertos: en la portada se resalta el capítulo en curso
  // y los demás se ven apagados. Cada capítulo tiene tres pasos:
  //   1) Estudio: cada tema se recorre UN ejercicio por pantalla (primero los ejemplos, luego los ejercicios resueltos).
  //      Desde el 22-dic-2026 (pedido de Pablo) no hay espera ni bloqueo: se avanza o se salta a cualquier ejercicio cuando
  //      uno quiera. Igual queda registro (fecha, tiempo, video visto, respuesta) y cuenta como completado:
  //        · con video: ver al menos el 85 % del video (adelantarlo no cuenta);
  //        · ejercicio con clave: marcar la respuesta; recién ahí se muestra la solución;
  //        · los demás: al abrirlo.
  //   2) Tarea: 15 ejercicios. El estudiante sube su desarrollo (JPG o PDF) como respaldo y marca la respuesta final
  //      de cada uno; el sistema la compara con la clave y pone la nota. Los de opción múltiple del libro se marcan con
  //      su letra; los que tienen respuesta final escrita (rf) se eligen entre 5 opciones: la correcta y 4 respuestas
  //      de otros ejercicios del mismo capítulo.
  //   3) Lección: 10 preguntas al azar, 50 minutos (opción múltiple; si faltan, ejercicios de cuaderno con autoevaluación).
  // Las notas (tarea y lección) y el resumen de avance los lee el módulo de calificaciones (notas.js).
  const VID = window.AULA_VIDEOS || {};
  const PREG_LEC = 10, minLec = () => CURSOS[CUR].min || 50, maxPool = () => CURSOS[CUR].pool || 40, PREG_TAR = 15, MAX_MB = 20;
  let clec = null, ctic = null;                  // lección de capítulo en curso (número de capítulo)
  const lecciones = () => leer(CLEC, {});
  const tareaHecha = () => new Set(leer(CTAR, []));          // ejercicios resueltos que el estudiante marcó como estudiados
  const tareas = () => leer(CTAR + "_15", {});               // tarea calificable de cada capítulo
  // Registro de estudio por ejercicio: { n: capítulo, f: fecha, s: segundos, v: % del video, c: 1/0 acertó al primer intento }
  const registro = () => leer(CTAR + "_reg", {});
  const guardarTar = (n, t) => { const T = tareas(); if (t) T[n] = t; else delete T[n]; guardar(CTAR + "_15", T); };
  const repartir = (lista, k) => lista.length <= k ? lista.slice() : Array.from({ length: k }, (_, i) => lista[Math.floor(i * lista.length / k)]);
  // Estudio recortado (pedido de Pablo, 22-dic-2026): en Matemáticas ESPOL desde el capítulo 4, en Física ESPOL y en todas las materias
  // de la UG, cada capítulo muestra como máximo 50 ejercicios con video y 25 escritos (sin video); si tiene menos, van todos.
  // Los más importantes: todos los temas quedan cubiertos (cupo repartido según su tamaño, al menos uno por tema), primero los
  // ejemplos del libro y luego los ejercicios resueltos, tomados a lo largo del tema para ir de lo básico a lo más difícil.
  const MAX_VID = 50, MAX_ESC = 25;
  const limitado = n => CUR === "fis" || CUR.startsWith("ug_") || CUR.startsWith("espe_") || (CUR === "mat" && n >= 4);
  function elegir(temas, cumple, cupo) {
    const grupos = temas.map(t => t.pasos.filter(cumple)), total = grupos.reduce((a, g) => a + g.length, 0);
    if (total <= cupo) return grupos.flat().map(x => x.id);
    const q = grupos.map(g => Math.min(g.length, 1));
    let libre = cupo - q.reduce((a, b) => a + b, 0);
    while (libre > 0) {                            // reparte lo que queda según lo que le falta a cada tema
      const resto = grupos.map((g, i) => g.length - q[i]), suma = resto.reduce((a, b) => a + b, 0);
      if (!suma) break;
      const extra = resto.map(r => Math.floor(r * libre / suma)); let dado = extra.reduce((a, b) => a + b, 0);
      for (const i of resto.map((r, i) => [r * libre / suma - extra[i], i]).sort((a, b) => b[0] - a[0]).map(x => x[1])) { if (dado >= libre) break; if (resto[i] > extra[i]) { extra[i]++; dado++; } }
      extra.forEach((x, i) => q[i] += x); libre -= dado; if (!dado) break;
    }
    return grupos.flatMap((g, i) => { const e = g.filter(x => x.tipo === "e"), p = g.filter(x => x.tipo !== "e");
      return q[i] <= e.length ? repartir(e, q[i]) : [...e, ...repartir(p, q[i] - e.length)]; }).map(x => x.id);
  }
  function plan(n) {
    const c = cap(n);
    if (c._plan) return c._plan;
    const temas = c.secciones.map(([k, t]) => ({ k, t, items: c.ejemplos.filter(x => x.s === k).map(x => ({ ...x, tipo: "e" })) }));
    const orden = new Map(c.propuestos.map((p, i) => [p.id, i])), enOrden = l => l.sort((a, b) => orden.get(a.id) - orden.get(b.id));
    // Tarea: mezcla de respuestas escritas (rf) y de opción múltiple; si el capítulo tiene muchas de opción múltiple, 5 van a la tarea.
    // Los ejercicios con video se quedan en el estudio: en la tarea el video daría la respuesta y en la lección no se vería.
    const sinVid = c.propuestos.filter(p => !(p.id in VID)), base = sinVid.filter(p => p.r || p.rf).length >= PREG_TAR + PREG_LEC ? sinVid : c.propuestos;
    const R = base.filter(p => p.r), F = base.filter(p => !p.r && p.rf);
    let nR = R.length >= 2 * PREG_LEC ? Math.min(5, R.length) : 0;
    const nF = Math.min(F.length, PREG_TAR - nR); nR = Math.min(R.length, PREG_TAR - nF);
    const dada = new Set(tareas()[n]?.ids || []);      // tarea ya empezada: conserva sus ejercicios aunque el capítulo haya crecido
    const tarea = dada.size ? c.propuestos.filter(p => dada.has(p.id)) : enOrden([...repartir(F, nF), ...repartir(R, nR)]), enTar = new Set(tarea.map(p => p.id));
    let pool = repartir(R.filter(p => !enTar.has(p.id)), maxPool());
    if (pool.length < PREG_LEC) pool = pool.concat(repartir(base.filter(p => !p.r && !enTar.has(p.id) && (p.hr || p.cu || p.rf)), PREG_LEC - pool.length));
    if (pool.length < PREG_LEC) pool = pool.concat(repartir(tarea, PREG_LEC - pool.length));      // capítulo con pocos propuestos: la lección repasa la tarea
    const enLec = new Set(pool.map(p => p.id));
    const resueltos = c.propuestos.filter(p => !enTar.has(p.id) && !enLec.has(p.id)).map(x => ({ ...x, tipo: "p" }));
    for (const t of temas) t.pasos = [...t.items, ...resueltos.filter(x => x.s === t.k || (t === temas[0] && !temas.some(y => y.k === x.s)))];
    let res = resueltos;
    if (limitado(n)) {                             // pedido de Pablo (22-dic-2026): como máximo 50 con video y 25 escritos por capítulo
      const si = new Set([...elegir(temas, x => x.id in VID, MAX_VID), ...elegir(temas, x => !(x.id in VID), MAX_ESC)]);
      for (const t of temas) { t.items = t.items.filter(x => si.has(x.id)); t.pasos = t.pasos.filter(x => si.has(x.id)); }
      res = resueltos.filter(x => si.has(x.id));
    }
    return (c._plan = { temas, resueltos: res, tarea: tarea.map(x => ({ ...x, tipo: "p" })), pool: pool.map(x => ({ ...x, cap: n })) });
  }
  /** Avance de un capítulo: ejemplos vistos + ejercicios resueltos estudiados + la tarea entregada + la lección. */
  function avanceCap(n, h = hechos(), L = lecciones(), T = tareaHecha(), TT = tareas()) {
    const p = plan(n), ej = p.temas.flatMap(t => t.items), con = p.pool.length ? PREG_LEC : 0;
    const vistos = ej.filter(x => h.has(x.id)).length, res = p.resueltos.filter(x => T.has(x.id)).length, tarOk = !!TT[n]?.fin;
    return { hechos: vistos + res + (tarOk ? p.tarea.length : 0) + (L[n]?.fin ? con : 0), total: ej.length + p.resueltos.length + p.tarea.length + con,
      vistos, ej: ej.length, res, nres: p.resueltos.length, tarOk };
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const barra = (a, b, clara) => `<div class="barra-av${clara ? " clara" : ""}"><span class="pista"><i style="width:${pct(a, b)}%"></i></span><span>${pct(a, b)} %</span></div>`;
  const notaLec = (n, L = lecciones()) => { const l = L[n]; if (!l?.fin) return null; const r = calificar(n, l); return Math.round(r.ok / r.n * 100); };
  const notaTar = (n, TT = tareas()) => TT[n]?.fin ? TT[n].nota : null;
  /** Primer paso pendiente de un capítulo, o null si está completo. */
  function pendienteDe(n, h = hechos(), L = lecciones(), T = tareaHecha(), TT = tareas()) {
    const p = plan(n);
    for (const t of p.temas) if (t.pasos.some(x => !(x.tipo === "e" ? h : T).has(x.id))) return `tema:${n}:${t.k}`;
    if (p.tarea.length && !TT[n]?.fin) return `tarea:${n}`;
    if (p.pool.length && !L[n]?.fin) return `lec:${n}`;
    return null;
  }
  // Capítulo en curso: el último que abrió el estudiante, mientras no esté completo; si no, el primero con algo pendiente.
  const ULT = () => CTAR + "_ult";
  function actual(h = hechos(), L = lecciones(), T = tareaHecha(), TT = tareas()) {
    const u = leer(ULT(), null);
    if (u && cap(u) && pendienteDe(u, h, L, T, TT)) return u;
    const c = LIBRO.find(x => pendienteDe(x.cap, h, L, T, TT));
    return c ? c.cap : null;
  }
  const entrar = n => guardar(ULT(), n);
  /** Deja listo para el módulo de calificaciones el avance de cada capítulo y la nota de las lecciones entregadas. */
  function resumir() {
    const h = hechos(), L = lecciones(), T = tareaHecha(), TT = tareas(), R = registro(), A = leer("curso_avance_v1", {});
    let cambio = false;
    for (const [n, l] of Object.entries(L)) if (l?.fin && cap(+n)) {
      const ps = preguntasDe(+n, l), nota = notaLec(+n, L), pend = ps.filter(p => !p.r && l.auto?.[p.id] === undefined).length;
      if (l.nota !== nota || (l.pend || 0) !== pend) { l.nota = nota; l.pend = pend; cambio = true; }
    }
    if (cambio) guardar(CLEC, L);
    A[CUR] = Object.fromEntries(LIBRO.map(c => { const av = avanceCap(c.cap, h, L, T, TT), r = Object.values(R).filter(x => x.n === c.cap);
      return [c.cap, { a: av.hechos, b: av.total, e: av.vistos + av.res, te: av.ej + av.nres, s: r.reduce((x, y) => x + (y.s || 0), 0), ok: r.filter(x => x.c === 1).length, pr: r.filter(x => x.c !== undefined).length }]; }));
    guardar("curso_avance_v1", A);
  }
  function parar() { clec = null; clearInterval(ctic); soltarPaso(); }

  // ---------- vista del curso (pedido de Pablo, 28-dic-2026, como el reproductor de Udemy) ----------
  // Ya no hay portada ni lista de capítulos: al entrar al curso se abre directamente el ejercicio (o la tarea o la lección)
  // donde el estudiante se quedó; si es la primera vez, el capítulo 1. A la derecha, el panel «Contenido del curso» con
  // todos los capítulos desplegables (temas, ejercicios, tarea y lección, con su marca de completado) y arriba la barra
  // de avance de todo el curso.
  const POS = () => CTAR + "_pos";
  const primero = n => { const t = plan(n).temas.find(x => x.pasos.length) || plan(n).temas[0]; return `tema:${n}:${t.k}`; };
  function valida(acc) {
    const [q, a, c, d] = String(acc || "").split(":"), n = +a;
    if (!cap(n)) return false;
    if (q === "tarea" || q === "lec") return true;
    const t = plan(n).temas.find(x => x.k === c);
    return !!t && (q === "tema" || (q === "paso" && +d >= 0 && +d < t.pasos.length));
  }
  function ir(acc) {
    const [q, a, c, d] = acc.split(":");
    return q === "paso" ? paso(+a, c, +d) : q === "tema" ? tema(+a, c) : q === "tarea" ? tareaCap(+a) : leccionCap(+a);
  }
  /** Entrada al curso: donde se quedó el estudiante, o el primer pendiente, o el capítulo 1. */
  function portada() {
    lec = null; clearInterval(tic); parar(); resumir();
    const pos = leer(POS(), null);
    if (valida(pos)) return ir(pos);
    const act = actual();
    return ir(act ? pendienteDe(act) || primero(act) : primero(LIBRO[0].cap));
  }
  /** Un capítulo desde el panel o un enlace: su primer pendiente o su primer tema. */
  function capitulo(n) {
    return ir(pendienteDe(n) || primero(n));
  }
  const rotulo = (x, n) => x.tipo === "e" ? `Ejemplo ${numEj(x, n)}` : etq(x);
  function panelCap(n, acc, h, T, TT, L) {
    const p = plan(n), [q, , ck, ci] = acc.split(":"), esteCap = +acc.split(":")[1] === n;
    const temas = p.temas.filter(t => t.pasos.length).map(t => {
      const ok = t.pasos.filter(x => listo(x, h, T)).length, aqui = esteCap && (q === "paso" || q === "tema") && ck === t.k;
      const items = t.pasos.map((x, j) => { const ya = listo(x, h, T), act = aqui && (q === "tema" ? j === 0 : +ci === j);
        const tipo = VID[x.id] ? "🎬 Video" : !(x.tipo === "e") && (x.r || x.rf) ? "✏️ Para resolver" : "📖 Lectura";
        return `<button class="pc-it${act ? " act" : ""}${ya ? " ya" : ""}" data-acc="paso:${n}:${t.k}:${j}"><span class="pc-chk" aria-hidden="true">${ya ? "✓" : ""}</span>
          <span class="pc-txt">${j + 1}. ${esc(rotulo(x, n))}${x.t ? ` · ${esc(x.t)}` : ""}<small>${tipo}</small></span></button>`; }).join("");
      return `<details class="pc-tema"${aqui ? " open" : ""}><summary><span>${esc(t.k)} ${esc(t.t)}</span><small>${ok} / ${t.pasos.length}</small></summary>${items}</details>`; }).join("");
    const nt = notaTar(n, TT), nl = notaLec(n, L);
    const ev = (a, ico, txt, nota, hay) => !hay ? "" : `<button class="pc-it pc-ev${esteCap && q === a ? " act" : ""}${nota !== null ? " ya" : ""}" data-acc="${a}:${n}"><span class="pc-chk" aria-hidden="true">${nota !== null ? "✓" : ""}</span>
      <span class="pc-txt">${ico} ${txt}<small>${nota !== null ? `Tu nota: ${nota}/100` : a === "tarea" ? `${p.tarea.length} ejercicios` : `${PREG_LEC} preguntas · ${minLec()} min`}</small></span></button>`;
    return temas + ev("tarea", "📝", `Tarea del capítulo ${n}`, nt, p.tarea.length) + ev("lec", "⏱️", `Lección del capítulo ${n}`, nl, p.pool.length);
  }
  function envolver(html, acc) {
    const h = hechos(), L = lecciones(), T = tareaHecha(), TT = tareas(), n = +acc.split(":")[1];
    let a = 0, b = 0;
    const caps = LIBRO.map(c => { const av = avanceCap(c.cap, h, L, T, TT); a += av.hechos; b += av.total;
      return `<details class="pc-cap" data-pcap="${c.cap}"${c.cap === n ? " open" : ""}><summary><span><b>Capítulo ${c.cap}: ${esc(c.titulo)}</b>
        <small>${av.hechos} / ${av.total} · ${pct(av.hechos, av.total)} %</small></span></summary><div class="pc-in">${c.cap === n ? panelCap(c.cap, acc, h, T, TT, L) : ""}</div></details>`; }).join("");
    return `<section class="curso-top"><div class="ct-tit"><small>Curso</small><b>${esc(TIT())}</b></div>
        <div class="barra-av ct-barra"><span>Avance del curso</span><span class="pista"><i style="width:${pct(a, b)}%"></i></span><span>${pct(a, b)} %</span></div>
        <div class="ct-acc"><button class="btn" data-ir="notas">Mis calificaciones</button><button class="btn" data-acc="leccion">Simulador de lecciones</button></div></section>
      <div class="curso-vista${leer("aula_panel_oculto", false) ? " sin-panel" : ""}"><div class="curso-main">${html}</div>
        <aside class="curso-panel" aria-label="Contenido del curso"><h3><span>Contenido del curso</span><button class="pc-plegar" data-panel="0" title="Ocultar el contenido del curso" aria-label="Ocultar el contenido del curso">»</button></h3>${caps}</aside></div>
      <button class="pc-abrir" data-panel="1" title="Mostrar el contenido del curso" aria-label="Mostrar el contenido del curso">« Contenido</button>`;
  }
  function pintarC(acc, html, titulo) {
    if (acc.startsWith("paso:") || acc.startsWith("tarea:") || acc.startsWith("lec:")) guardar(POS(), acc);
    pintar(envolver(html, acc), titulo);
    cuerpo.classList.add("ancho-curso");
    const pn = cuerpo.querySelector(".curso-panel"), act = pn?.querySelector(".pc-it.act");
    if (pn && act && getComputedStyle(pn).overflowY === "auto") pn.scrollTop = act.offsetTop - pn.clientHeight / 3;
  }
  cuerpo.addEventListener("toggle", e => {           // el contenido de cada capítulo del panel se arma al desplegarlo
    const d = e.target; if (!d.matches?.(".pc-cap") || !d.open) return;
    const box = d.querySelector(".pc-in"); if (box.childElementCount) return;
    const n = +d.dataset.pcap, sx = String(leer(POS(), "") || "");
    box.innerHTML = panelCap(n, sx.split(":")[1] == n ? sx : `x:${n}`, hechos(), tareaHecha(), tareas(), lecciones());
  }, true);

  function cajaTarea(n, TT = tareas()) {
    const p = plan(n), t = TT[n], nt = notaTar(n, TT);
    if (!p.tarea.length) return `<div class="lec-cap"><div><h3>2️⃣ Tarea del capítulo ${n}</h3><span class="origen" style="margin:0">En preparación: este capítulo
      todavía no tiene ejercicios con respuesta final para calificar.</span></div></div>`;
    return `<div class="lec-cap"><div><h3>${nt !== null ? "✅" : "2️⃣"} Tarea del capítulo ${n}</h3><span class="origen" style="margin:0">${p.tarea.length} ejercicios. Resuélvelos en tu cuaderno,
      sube tu desarrollo (JPG o PDF) y marca la respuesta final de cada uno: el sistema la compara con la clave y te pone la nota.${nt !== null ? ` <b>Tu nota: ${nt}/100.</b>` : t?.ids ? " <b>Tienes la tarea empezada.</b>" : ""}</span></div>
      <button class="btn ${nt === null && pendienteDe(n) === `tarea:${n}` ? "ambar" : ""}" data-acc="tarea:${n}">${nt !== null ? "Ver mi tarea" : t?.ids ? "Continuar la tarea" : "Hacer la tarea"} →</button></div>`;
  }
  function cajaLeccion(n, nota = notaLec(n)) {
    const p = plan(n), l = lecciones()[n];
    if (!p.pool.length) return `<div class="lec-cap"><div><h3>3️⃣ Lección del capítulo ${n}</h3><span class="origen" style="margin:0">En preparación: este capítulo todavía no tiene
      respuestas para la lección.</span></div></div>`;
    const enCurso = l?.ids && !l.fin;
    return `<div class="lec-cap"><div><h3>${nota !== null ? "✅" : "3️⃣"} Lección del capítulo ${n}</h3><span class="origen" style="margin:0">${PREG_LEC} preguntas al azar · ${minLec()} minutos.
      Al entregarla ves tu nota y el solucionario.${nota !== null ? ` <b>Tu nota: ${nota}/100.</b>` : enCurso ? " <b>Tienes una lección en curso: el tiempo sigue corriendo.</b>" : ""}</span></div>
      <button class="btn ${nota === null && pendienteDe(n) === `lec:${n}` ? "ambar" : ""}" data-acc="lec:${n}">${nota !== null ? "Ver mi lección" : enCurso ? "Continuar la lección" : "Ir a la lección"} →</button></div>`;
  }

  const videoDe = (it, nombre) => !(it.id in VID) ? "" : `<div class="video-clase">${VID[it.id]
    ? `<button class="marco" data-yt="${esc(VID[it.id])}" aria-label="Reproducir el video del ${esc(nombre)}"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(VID[it.id])}/hqdefault.jpg" alt=""></button>`
    : `<div class="sin-video"><span>🎬</span><b>Video en preparación</b><small>Aquí estará la explicación paso a paso del ${esc(nombre)}.</small></div>`}</div>`;
  // ---------- recorrido de un tema: un ejercicio por pantalla ----------
  const listo = (x, h = hechos(), T = tareaHecha()) => (x.tipo === "e" ? h : T).has(x.id);
  let pas = null;                                // ejercicio en pantalla: { n, k, i, x, seg, min, visto:Set, dur, tic, jugador, modo }
  function soltarPaso() { if (!pas) return; clearInterval(pas.tic); try { pas.jugador?.destroy?.(); } catch {} pas = null; }
  function completar(datos = {}) {
    const { x, n } = pas, R = registro(), clave = x.tipo === "e" ? HECHOS : CTAR, S = new Set(leer(clave, []));
    if (!S.has(x.id)) { S.add(x.id); guardar(clave, [...S]); }
    R[x.id] = { n, f: R[x.id]?.f || Date.now(), s: Math.max(R[x.id]?.s || 0, Math.round(pas.seg)), ...(R[x.id]?.c !== undefined ? { c: R[x.id].c } : {}), ...datos };
    guardar(CTAR + "_reg", R); resumir(); pas.ok = true; estadoPaso();
  }
  /** API de YouTube para saber cuánto del video se vio de verdad; si no carga, se usa el tiempo mínimo. */
  let yt = null;
  const apiYT = () => yt ??= new Promise((ok, mal) => {
    if (window.YT?.Player) return ok(window.YT);
    const falla = () => { yt = null; mal(new Error("sin API de YouTube")); }, t = setTimeout(falla, 10000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(t); ok(window.YT); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { clearTimeout(t); falla(); }; document.head.append(s);
  });
  async function ponerVideo(p) {
    const aTiempo = () => { if (pas === p && !p.ok) { p.modo = "leer"; estadoPaso(); } };
    try {
      const Y = await apiYT();
      if (pas !== p || !$("yt-paso")) return;
      p.jugador = new Y.Player("yt-paso", { videoId: VID[p.x.id], host: "https://www.youtube-nocookie.com", playerVars: { rel: 0, playsinline: 1 }, events: { onError: aTiempo } });
    } catch { if (pas === p && $("yt-paso")) $("yt-paso").innerHTML = `<p class="origen" style="padding:20px">No se pudo cargar el video. Revisa tu conexión; mientras tanto, estudia la solución escrita.</p>`; aTiempo(); }
  }
  function latido() {
    const p = pas; if (!p) return;
    if (document.visibilityState === "visible") p.seg += .5;
    if (p.modo === "video") {
      try {
        const j = p.jugador, t = j?.getCurrentTime?.(), d = j?.getDuration?.();
        if (d) p.dur = d;
        if (j?.getPlayerState?.() === 1 && t !== undefined) {          // solo cuenta lo reproducido: un salto hacia adelante no suma
          if (p.ult !== undefined && t >= p.ult && t - p.ult < 2.5) for (let q = Math.floor(p.ult); q <= Math.floor(t); q++) p.visto.add(q);
          p.ult = t;
        } else p.ult = undefined;
        if (p.dur && !p.ok && pctVideo(p) >= 85) completar({ v: pctVideo(p) });
      } catch {}
    } else if (p.modo === "leer" && !p.ok && p.seg >= p.min) completar();
    estadoPaso();
  }
  const pctVideo = p => p.dur ? Math.min(100, Math.round(p.visto.size / Math.max(1, Math.floor(p.dur)) * 100)) : 0;
  function estadoPaso() {
    const p = pas, b = $("paso-sig"), a = $("paso-aviso"); if (!p || !b) return;
    b.disabled = false; b.classList.toggle("ambar", p.ok);
    const txt = p.ok ? "✓ Ejercicio completado" : p.modo === "video" ? `🎬 Video · llevas ${Math.min(100, Math.round(pctVideo(p) / .85))} % · avanza cuando quieras`
      : p.modo === "marcar" ? "✏️ Marca tu respuesta para ver la solución, o avanza cuando quieras" : "📖 Estudia la solución a tu ritmo";
    if (a.textContent !== txt) { a.textContent = txt; a.classList.toggle("listo", !!p.ok); }
    const m = cuerpo.querySelector(`.mapa-paso [data-acc="paso:${p.n}:${p.k}:${p.i}"]`); if (m && p.ok) m.classList.add("ya");
  }
  function tema(n, k) {                          // entra al primer ejercicio pendiente del tema
    const t = plan(n).temas.find(x => x.k === k), h = hechos(), T = tareaHecha(), i = t.pasos.findIndex(x => !listo(x, h, T));
    return paso(n, k, i < 0 ? 0 : i);
  }
  async function paso(n, k, i) {
    parar(); entrar(n);
    await textos(n);
    const p = plan(n), it = p.temas.findIndex(t => t.k === k), t = p.temas[it], h = hechos(), T = tareaHecha(), N = t.pasos.length;
    const cab = `<div class="mini2" style="margin-bottom:4px">Capítulo ${n} · ${esc(cap(n).titulo)}</div>`;
    const antTema = p.temas.slice(0, it).reverse().find(x => x.pasos.length), sigCap = LIBRO[LIBRO.findIndex(c => c.cap === n) + 1];
    const atras = i ? [`paso:${n}:${k}:${i - 1}`, "Anterior"] : antTema ? [`paso:${n}:${antTema.k}:${antTema.pasos.length - 1}`, "Anterior"] : null;
    const sigTema = p.temas.slice(it + 1).find(x => x.pasos.length);
    if (!N) return pintarC(`tema:${n}:${k}`, cab + `<h2 class="titulo">${k} ${esc(t.t)}</h2><p class="origen">Este tema todavía no tiene ejercicios.</p>
      <div class="nav-tema"><button class="btn" data-acc="cap:${n}">← Capítulo ${n}</button>${sigTema ? `<button class="btn fuerte" data-acc="tema:${n}:${sigTema.k}">${sigTema.k} ${esc(sigTema.t)} →</button>` : ""}</div>`, `Capítulo ${n} · ${cap(n).titulo}`);
    i = Math.max(0, Math.min(i, N - 1));          // se puede ir a cualquier ejercicio, sin esperas
    const x = t.pasos[i], ej = x.tipo === "e", tx = TXT.get(x.id), ok = listo(x, h, T), reg = registro()[x.id];
    const nombre = ej ? `Ejemplo ${numEj(x, n)}` : etq(x), conVideo = !!VID[x.id], practica = !ej && (x.r || x.rf) ? opcionesTar(n, x) : null;
    pas = { n, k, i, x, seg: 0, visto: new Set(), dur: 0, ok, modo: practica ? "marcar" : conVideo ? "video" : "leer",
      min: 0 };
    const video = conVideo ? `<div class="video-clase"><div class="marco puesto"><div id="yt-paso"></div></div></div>` : videoDe(x, nombre);
    const solucion = ej ? (tx ? cuerpoSol(tx) : x.hs ? img(x.id + "s", x.hs, "Solución del " + nombre) : "") : solucionDe(x);
    const bloqueSol = solucion ? `<div class="sol-lec" id="paso-sol"><h4>Solución paso a paso</h4>${solucion}</div>` : "";
    let contenido;
    if (practica) {
      const l = ok ? reg?.l : null;
      contenido = `${enunciado(x, nombre)}${ok ? marcasTar(practica, l) : `<p class="tar-pide">Resuélvelo en tu cuaderno y marca tu respuesta:</p>${botonesTar(n, x, practica, null).replaceAll("data-tresp", "data-paso")}`}
        ${ok ? video + bloqueSol : ""}`;
    } else contenido = `${video}${enunciado(x, nombre)}${conVideo && bloqueSol ? `<details class="sol"><summary>Ver la solución escrita</summary>${solucion}</details>` : bloqueSol}`;
    const mapa = t.pasos.map((y, j) => { const hecho = listo(y, h, T);
      return `<button data-acc="paso:${n}:${k}:${j}" class="${j === i ? "act" : ""}${hecho ? " ya" : ""}" title="${esc(y.tipo === "e" ? `Ejemplo ${numEj(y, n)}` : etq(y))}">${j + 1}</button>`; }).join("");
    const ult = i === N - 1;
    pintarC(`paso:${n}:${k}:${i}`, `<div class="paso-cab"><h2 class="titulo">Capítulo ${n} · ${esc(cap(n).titulo)}</h2></div>
      <article class="revision clase"><header><span class="num">${esc(nombre)}</span><span class="etq ${conVideo ? "vid" : "lee"}">${practica ? "✏️ Para resolver" : conVideo ? "🎬 Con video" : "📖 Para estudiar"}</span>${x.t ? `<span class="tema">${esc(x.t)}</span>` : ""}</header>
        <div class="cuerpo">${contenido}</div></article>
      <div class="paso-pie">${atras ? `<button class="btn" data-acc="${atras[0]}">← ${atras[1]}</button>` : "<span></span>"}
        <span id="paso-aviso" role="status"></span>
        <button class="btn" id="paso-sig" data-acc="${!ult ? `paso:${n}:${k}:${i + 1}` : sigTema ? `paso:${n}:${sigTema.k}:0` : p.tarea.length ? `tarea:${n}` : p.pool.length ? `lec:${n}` : sigCap ? `cap:${sigCap.cap}` : `paso:${n}:${k}:${i}`}">${!ult ? "Siguiente ejercicio" : sigTema ? `Tema ${sigTema.k}` : p.tarea.length ? "Ir a la tarea" : p.pool.length ? "Ir a la lección" : sigCap ? `Capítulo ${sigCap.cap}` : "Fin del curso"} →</button></div>`, `Capítulo ${n} · ${cap(n).titulo}`);
    estadoPaso();
    if (conVideo && $("yt-paso")) ponerVideo(pas);
    pas.tic = setInterval(latido, 500);
  }
  const marcasTar = (o, tuya) => o.ops
    ? `<div class="tar-ops">${o.ops.map((y, j) => `<div class="tar-op ${LETRAS[j] === o.r ? "correcta" : LETRAS[j] === tuya ? "tuya-mal" : ""}"><b>${LETRAS[j].toLowerCase()})</b><span>${y}</span></div>`).join("")}</div>`
    : `<div class="letras">${[...LETRAS.slice(0, o.o)].map(y => `<span class="${y === o.r ? "correcta" : y === tuya ? "tuya-mal" : ""}">${y.toLowerCase()})</span>`).join("")}</div>`;
  /** El estudiante marcó su respuesta en un ejercicio del recorrido: se registra el primer intento y se muestra la solución. */
  async function responderPaso(l) {
    if (!pas || pas.ok || pas.modo !== "marcar") return;
    const { n, k, i, x } = pas, o = opcionesTar(n, x), bien = l === o.r;
    completar({ c: bien ? 1 : 0, l });
    await paso(n, k, i);
    const a = document.createElement("p"); a.className = "veredicto " + (bien ? "bien" : "mal");
    a.textContent = bien ? "✓ ¡Correcto! Compara tu procedimiento con la solución." : `✗ No es esa. La correcta es ${o.r.toLowerCase()}). Revisa la solución paso a paso.`;
    (cuerpo.querySelector(".clase .tar-ops, .clase .letras"))?.after(a); a.scrollIntoView({ block: "center" });
  }

  // ---------- solución de un ejercicio propuesto ----------
  function solucionDe(p) {
    const t = TXT.get(p.id), nombre = etq(p).toLowerCase();
    let s = "";
    if (p.r && !t?.resp) s += `<p class="resp-final"><b>Respuesta correcta:</b> ${p.r.toLowerCase()})</p>`;
    if (t) s += cuerpoSol(t);
    else if (!p.r && p.hr) s += `<p class="origen">La respuesta de este ejercicio empieza en el número resaltado.</p>${img(p.id + "r", p.hr, "Respuesta del " + nombre)}`;
    else if (!p.r) s += `<p class="origen">Este ejercicio no tiene respuesta final.</p>`;
    return s;
  }
  // ---------- tarea calificable: 15 ejercicios, desarrollo en JPG/PDF + respuesta final ----------
  // El archivo queda guardado en este dispositivo (IndexedDB) como respaldo del desarrollo; la nota sale de comparar
  // la respuesta final marcada con la clave. Se guarda { ids, resp, archivos, fin, nota } por capítulo.
  const hash = s => { let x = 2166136261; for (const ch of s) x = Math.imul(x ^ ch.codePointAt(0), 16777619) >>> 0; return x; };
  const normal = s => String(s).replace(/\s+/g, "").toLowerCase();
  const OPS = new Map();
  /** Hasta 4 respuestas falsas con la misma forma que la correcta: se cambia un solo número cada vez (nunca exponentes, subíndices ni índices de raíz). */
  function parecidas(mia, id) {
    const nums = [...mia.matchAll(/\d+(?:\.\d+)?/g)].filter(m => {
      const antes = mia.slice(0, m.index), sig = mia.slice(m.index + m[0].length);
      return !/(\^|_|\^\{|_\{|\[|\\(?:[dt]?frac|sqrt)|&#|=")$/.test(antes) && !/\^\{[^}]*$|_\{[^}]*$|<[^>]*$|\\begin\{[^}]*$/.test(antes) && !/^(pt|em|px)/.test(sig) && !(m[0] === "10" && sig[0] === "^") && !/\d(\\,|\\ )$/.test(antes) && m[0].length < 7; });
    const paso = t => {                                  // diferencia clara (15–20 %): otro redondeo no debe llevar a una respuesta falsa
      const v = +t, dec = (t.split(".")[1] || "").length, z = 10 ** (/[1-9](0+)$/.exec(t)?.[1].length || 0);
      return dec ? Math.max(10 ** -dec, +(v * .2).toFixed(dec)) : v < 10 ? 1 : v < 20 ? 2 : Math.max(z, Math.round(v * .15 / z) * z); };
    const tengo = new Set(nums.map(m => m[0])), salen = [], usadas = new Set([normal(mia)]);
    const deltas = /k/.test(mia.replace(/\\[a-zA-Z]+/g, "")) ? [1, -1] : [1, 2, -1, 3];     // con «+ kπ», sumar 2 podría dar la misma familia de ángulos
    const todas = nums.flatMap((m, i) => deltas.map((d, j) => ({ m, v: +m[0] + d * paso(m[0]), o: j * 1000 + hash(id + i + ":" + j) % 1000 })))
      .filter(x => x.v > 0 && !(x.m[0] === "1" && x.v < 1)).sort((x, y) => x.o - y.o);
    for (const estricto of [true, false]) for (const { m, v } of todas) {
      if (salen.length === 4) break;
      const dec = (m[0].split(".")[1] || "").length, t = dec ? v.toFixed(dec) : String(v);
      if (estricto && tengo.has(t)) continue;                                                // no repetir un número que ya está en la respuesta
      const r = mia.slice(0, m.index) + t + mia.slice(m.index + m[0].length);
      if (/frac\{(\d+)(\\pi)?\}\{\1\}/.test(r) || usadas.has(normal(r))) continue;
      usadas.add(normal(r)); salen.push(r);
    }
    return salen;
  }
  /** Opciones de un ejercicio de la tarea: { ops: [html] | null (letras del libro), r: letra correcta, o: cuántas }. */
  function opcionesTar(n, p) {
    if (p.r) return { ops: null, r: p.r, o: p.o || 5 };
    if (OPS.has(p.id)) return OPS.get(p.id);
    const t = TXT.get(p.id), mia = t?.resp || "", vistas = new Set([normal(mia)]);
    const cand = cap(n).propuestos.filter(q => q.rf && q.id !== p.id).map(q => ({ q, r: TXT.get(q.id)?.resp || "" })).filter(x => x.r)
      .sort((a, b) => (a.q.s !== p.s) - (b.q.s !== p.s) || Math.abs(a.r.length - mia.length) - Math.abs(b.r.length - mia.length) || hash(p.id + a.q.id) - hash(p.id + b.q.id));
    const otras = parecidas(mia, p.id); otras.forEach(x => vistas.add(normal(x)));
    for (const x of cand) { if (otras.length === 4) break; if (!vistas.has(normal(x.r))) { vistas.add(normal(x.r)); otras.push(x.r); } }
    otras.sort((a, b) => hash(p.id + a) - hash(p.id + b));
    const k = hash(p.id) % (otras.length + 1);
    otras.splice(k, 0, mia);
    const o = { ops: otras, r: LETRAS[k], o: otras.length };
    OPS.set(p.id, o); return o;
  }
  const preguntasTar = (n, t) => { const m = new Map(cap(n).propuestos.map(p => [p.id, p])); return (t.ids || []).map(id => m.get(id)).filter(Boolean); };
  function califTar(n, t) {
    const ps = preguntasTar(n, t), ok = ps.filter(p => t.resp[p.id] === opcionesTar(n, p).r).length;
    return { ok, n: ps.length || 1 };
  }
  // archivos en IndexedDB (clave «curso:capítulo:número»)
  let BD = null;
  const bd = () => BD ??= new Promise((ok, mal) => { const r = indexedDB.open("aula_tareas", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("archivos"); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
  async function almacen(modo, f) {
    const db = await bd();
    return new Promise((ok, mal) => { const tx = db.transaction("archivos", modo), q = f(tx.objectStore("archivos")); tx.oncomplete = () => ok(q?.result); tx.onerror = () => mal(tx.error); });
  }
  const tamano = b => b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
  const listaArch = (n, t, quitar) => (t.archivos || []).length ? `<ul class="archivos">${t.archivos.map((a, i) => `<li><span>${a.tipo === "application/pdf" ? "📄" : "🖼️"}</span>
      <a data-arch="${esc(a.k)}" target="_blank" rel="noopener">${esc(a.nombre)}</a><small>${tamano(a.tam)}</small>${quitar ? `<button class="enlace" data-acc="tquitar:${n}:${i}">Quitar</button>` : ""}</li>`).join("")}</ul>`
    : `<p class="origen" style="margin:6px 0 0">Todavía no has subido ningún archivo.</p>`;
  async function enlazarArchivos() {
    for (const a of cuerpo.querySelectorAll("a[data-arch]")) {
      try { const b = await almacen("readonly", s => s.get(a.dataset.arch)); if (b) a.href = URL.createObjectURL(b); else a.removeAttribute("data-arch"); } catch {}
    }
  }
  async function subir(n, files) {
    const T = tareas(), t = T[n];
    if (!t || t.fin) return;
    const malos = [];
    t.archivos ??= [];
    for (const f of files) {
      const tipo = /\.pdf$/i.test(f.name) ? "application/pdf" : /\.jpe?g$/i.test(f.name) ? "image/jpeg" : f.type;
      if (tipo !== "image/jpeg" && tipo !== "application/pdf") { malos.push(`${f.name}: solo se aceptan JPG o PDF`); continue; }
      if (f.size > MAX_MB * 1048576) { malos.push(`${f.name}: pesa más de ${MAX_MB} MB`); continue; }
      const k = `${CUR}:${n}:${Date.now()}${t.archivos.length}`;
      try { await almacen("readwrite", s => s.put(f, k)); } catch {}
      t.archivos.push({ k, nombre: f.name, tam: f.size, tipo });
    }
    guardarTar(n, t);
    if (malos.length) alert("No se subieron estos archivos:\n" + malos.join("\n"));
    const sy = window.scrollY; await tareaCap(n); window.scrollTo(0, sy);
  }
  async function quitarArch(n, i) {
    const t = tareas()[n];
    if (!t || t.fin || !t.archivos?.[i]) return;
    const [a] = t.archivos.splice(i, 1);
    try { await almacen("readwrite", s => s.delete(a.k)); } catch {}
    guardarTar(n, t);
    const sy = window.scrollY; await tareaCap(n); window.scrollTo(0, sy);
  }
  const botonesTar = (n, p, o, marca) => o.ops
    ? `<div class="tar-ops" role="radiogroup" aria-label="Respuesta final">${o.ops.map((x, j) => `<button class="tar-op" role="radio" data-tresp="${n}:${p.id}:${LETRAS[j]}" aria-checked="${marca === LETRAS[j]}"><b>${LETRAS[j].toLowerCase()})</b><span>${x}</span></button>`).join("")}</div>`
    : `<div class="opciones" role="radiogroup" aria-label="Respuesta final">${[...LETRAS.slice(0, o.o)].map(x => `<button class="opcion" role="radio" data-tresp="${n}:${p.id}:${x}" aria-checked="${marca === x}">${x.toLowerCase()})</button>`).join("")}</div>`;
  async function tareaCap(n) {
    parar(); entrar(n);
    await textos(n);
    const c = cap(n), p = plan(n);
    let t = tareas()[n];
    if (!t?.ids) { t = { ...(t?.prev ? { prev: t.prev } : {}), ids: p.tarea.map(x => x.id), resp: {}, archivos: [], inicio: Date.now(), fin: null }; if (t.ids.length) guardarTar(n, t); }
    const ps = preguntasTar(n, t);
    if (!ps.length) return pintarC(`tarea:${n}`, migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Tarea"]]) + `<h2 class="titulo">Tarea del capítulo ${n}</h2>
      <p class="origen">En preparación: este capítulo todavía no tiene ejercicios con respuesta final para calificar.</p>
      <div class="nav-tema"><button class="btn" data-acc="cap:${n}">← Capítulo ${n}</button></div>`, `Tarea · Capítulo ${n}`);
    if (!t.fin) {
      const hoja = ps.map((x, k) => { const o = opcionesTar(n, x);
        return `<article class="revision" id="tq-${x.id}"><header><span class="num">Ejercicio ${k + 1} de ${ps.length}</span><span class="tema">${esc(etq(x))}</span></header>
          <div class="cuerpo">${enunciado(x, "Ejercicio " + (k + 1))}<p class="tar-pide">${o.ops ? "Marca tu respuesta final:" : "Marca la opción que obtuviste:"}</p>${botonesTar(n, x, o, t.resp[x.id])}</div></article>`; }).join("");
      pintarC(`tarea:${n}`, migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Tarea"]]) + `<h2 class="titulo" style="margin-bottom:6px">Tarea del capítulo ${n}: ${esc(c.titulo)}</h2>
        <div class="instrucciones"><ul>
          <li>Resuelve los <b>${ps.length} ejercicios</b> en tu cuaderno, con todo el desarrollo.</li>
          <li>Toma foto de tus hojas (<b>JPG</b>) o escanéalas en <b>PDF</b> y súbelas abajo. Puedes subir varios archivos.</li>
          <li>En cada ejercicio marca tu <b>respuesta final</b>. Al entregar, el sistema la compara con la clave, te pone la nota y te muestra la solución de cada uno.</li>
          <li>No hay límite de tiempo: tus respuestas se guardan solas y puedes volver cuando quieras.</li></ul></div>
        <section class="subida"><h3>📎 Tu desarrollo</h3>
          <label class="btn fuerte">Subir fotos o PDF<input type="file" accept=".jpg,.jpeg,.pdf,image/jpeg,application/pdf" multiple data-subir="${n}" hidden></label>
          <small>JPG o PDF, hasta ${MAX_MB} MB cada uno. Los archivos se guardan en este dispositivo como respaldo de tu tarea.</small>
          ${listaArch(n, t, true)}</section>
        ${hoja}
        <div class="acciones" style="justify-content:space-between;align-items:center"><span class="tar-avance"></span><button class="btn ambar" data-acc="tentregar:${n}" style="font-size:1.05rem;padding:13px 24px">Entregar la tarea</button></div>`, `Tarea · Capítulo ${n}`);
      avanceTar(n); enlazarArchivos();
      return;
    }
    const r = califTar(n, t);
    const hoja = ps.map((x, k) => {
      const o = opcionesTar(n, x), tuya = t.resp[x.id], e = !tuya ? "nada" : tuya === o.r ? "ok" : "mal";
      const sello = { ok: "✓ Correcta", mal: "✗ Incorrecta", nada: "— En blanco" }[e];
      const marcas = marcasTar(o, tuya);
      return `<article class="revision ${e}" id="tq-${x.id}"><header><span class="num">${k + 1}</span><span class="sello">${sello}</span>
          <span>${e === "mal" ? `Marcaste <b>${tuya.toLowerCase()})</b> · ` : ""}Respuesta correcta: <b>${o.r.toLowerCase()})</b></span><span class="tema" style="margin-left:auto">${esc(etq(x))}</span></header>
        <div class="cuerpo">${enunciado(x, "Ejercicio " + (k + 1))}${marcas}
          <div class="sol-lec"><h4>Solución</h4>${videoDe(x, etq(x).toLowerCase())}${solucionDe(x)}</div></div></article>`; }).join("");
    pintarC(`tarea:${n}`, migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Tarea"]]) + `<section class="nota" style="margin-bottom:18px"><div class="grande"><span>${t.nota}</span><small>/100</small></div>
        <div><h2>Tarea del capítulo ${n}</h2><p>${r.ok} de ${ps.length} respuestas finales correctas · entregada el ${new Date(t.fin).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}</p>
        <p>Revisa abajo la solución de cada ejercicio y compárala con tu desarrollo.</p></div></section>
      <section class="subida"><h3>📎 Tu desarrollo</h3>${listaArch(n, t, false)}</section>
      <div class="acciones">${p.pool.length ? `<button class="btn fuerte" data-acc="lec:${n}">Ir a la lección del capítulo →</button>` : ""}<button class="btn" data-acc="cap:${n}">Volver al capítulo</button><button class="btn" data-acc="trehacer:${n}">Rehacer la tarea</button></div>
      <h3 style="margin-bottom:12px">Solucionario de la tarea</h3>${hoja}`, `Tarea · Capítulo ${n}`);
    enlazarArchivos();
  }
  function avanceTar(n) {
    const t = tareas()[n] || { resp: {} }, ps = preguntasTar(n, t), hechas = ps.filter(p => t.resp[p.id]).length;
    for (const el of cuerpo.querySelectorAll(".tar-avance")) el.innerHTML = `<b>${hechas}</b> de ${ps.length} respuestas marcadas · ${(t.archivos || []).length} archivo${(t.archivos || []).length === 1 ? "" : "s"} subido${(t.archivos || []).length === 1 ? "" : "s"}`;
  }
  function entregarTar(n) {
    const t = tareas()[n];
    if (!t || t.fin) return;
    if (!(t.archivos || []).length) { alert("Antes de entregar, sube tu desarrollo: una foto (JPG) o un PDF de tus hojas."); cuerpo.querySelector(".subida")?.scrollIntoView({ behavior: "smooth" }); return; }
    const faltan = preguntasTar(n, t).filter(p => !t.resp[p.id]).length;
    if (!confirm((faltan ? `Te falta${faltan === 1 ? "" : "n"} ${faltan} respuesta${faltan === 1 ? "" : "s"} por marcar. ` : "") + "¿Entregar la tarea? Ya no podrás cambiar tus respuestas.")) return;
    t.fin = Date.now();
    const r = califTar(n, t); t.nota = Math.round(r.ok / r.n * 100);
    guardarTar(n, t); resumir(); tareaCap(n);
  }
  async function rehacerTar(n) {
    const t = tareas()[n];
    if (!t || !confirm("¿Rehacer la tarea? Se borran tus respuestas y tus archivos, y cuenta la nota nueva. La nota anterior queda en el historial de calificaciones.")) return;
    for (const a of t.archivos || []) { try { await almacen("readwrite", s => s.delete(a.k)); } catch {} }
    guardarTar(n, { prev: [...(t.prev || []), ...(t.fin ? [{ f: t.fin, nota: t.nota }] : [])] }); tareaCap(n);
  }

  // ---------- lección del capítulo: 10 preguntas al azar, 50 minutos ----------
  // Se guarda en localStorage (preguntas, respuestas, hora de inicio): si cierra la página, el tiempo sigue corriendo
  // y al volver continúa; si ya se acabó, se entrega sola. Sus preguntas se buscan en todo el capítulo, no en la lista
  // de donde se sortean: así la nota no cambia cuando se agregan ejercicios.
  const preguntasDe = (n, l) => { const m = new Map(cap(n).propuestos.map(p => [p.id, { ...p, cap: n }])); return (l.ids || []).map(id => m.get(id)).filter(Boolean); };
  function calificar(n, l) {
    const ps = preguntasDe(n, l);
    let ok = 0;
    for (const p of ps) if (p.r ? l.resp[p.id] === p.r : l.auto?.[p.id] === 1) ok++;
    return { ok, n: ps.length || 1 };
  }
  function guardarLec(n, l) { const L = lecciones(); if (l) L[n] = l; else delete L[n]; guardar(CLEC, L); }
  const quedaCap = l => minLec() * 60 - (Date.now() - l.inicio) / 1000;
  function relojCap() {
    const l = clec && lecciones()[clec];
    if (!l || l.fin) { parar(); return; }
    const r = quedaCap(l);
    $("aula-reloj").textContent = mmss(r); $("aula-reloj").classList.toggle("poco", r <= 300);
    if (r <= 0) entregarCap(clec, true);
  }
  function empezarCap(n) {
    const pool = plan(n).pool.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const prev = lecciones()[n]?.prev;
    guardarLec(n, { ...(prev ? { prev } : {}), ids: pool.slice(0, PREG_LEC).map(p => p.id), resp: {}, auto: {}, inicio: Date.now(), fin: null });
    leccionCap(n);
  }
  async function leccionCap(n) {
    parar(); entrar(n);
    await textos(n);
    const c = cap(n), l = lecciones()[n];
    if (!l || !l.ids) {
      pintarC(`lec:${n}`, migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Lección"]]) + `<h2 class="titulo">Lección del capítulo ${n}: ${esc(c.titulo)}</h2>
        <div class="instrucciones"><ul>
          <li><b>${PREG_LEC} preguntas</b> elegidas al azar de los ejercicios del capítulo.</li>
          <li>Tienes <b>${minLec()} minutos</b>. El tiempo empieza al tocar «Empezar» y sigue corriendo aunque cierres la página; al terminarse, la lección se entrega sola.</li>
          <li>En las de opción múltiple marca tu respuesta. Las de «resolver en el cuaderno» márcalas cuando las tengas y, al entregar, compara con la solución.</li>
          <li>Al entregar verás tu nota y el solucionario.</li></ul></div>
        <div class="acciones"><button class="btn ambar" data-acc="cempezar:${n}" style="font-size:1.05rem;padding:13px 24px">Empezar la lección</button>
          <button class="btn" data-acc="cap:${n}">Volver al capítulo</button></div>`, `Lección · Capítulo ${n}`);
      return;
    }
    if (!l.fin && quedaCap(l) <= 0) { l.fin = l.inicio + minLec() * 60000; l.porTiempo = true; guardarLec(n, l); }
    const ps = preguntasDe(n, l);
    if (!l.fin) {
      clec = n;
      const hoja = ps.map((p, k) => `<article class="revision" id="cl-${p.id}"><header><span class="num">Pregunta ${k + 1} de ${ps.length}</span>
          <span class="etq ${p.r ? "lec" : "lee"}">${p.r ? "Opción múltiple" : "Resolver en el cuaderno"}</span></header>
        <div class="cuerpo">${enunciado(p, "Pregunta " + (k + 1))}${p.r
          ? `<div class="opciones" role="radiogroup" aria-label="Tu respuesta a la pregunta ${k + 1}">${[...LETRAS.slice(0, p.o || 5)].map(x => `<button class="opcion" role="radio" data-cresp="${n}:${p.id}:${x}" aria-checked="${l.resp[p.id] === x}">${x.toLowerCase()})</button>`).join("")}</div>`
          : `<button class="hice" data-cresp="${n}:${p.id}:hecho" aria-pressed="${l.resp[p.id] === "hecho"}">✓ Ya lo resolví en mi cuaderno</button>`}</div></article>`).join("");
      pintarC(`lec:${n}`, `<h2 class="titulo" style="margin-bottom:6px">Lección del capítulo ${n}: ${esc(c.titulo)}</h2>
        <p class="origen lec-avance" style="margin:0 0 14px;font-size:.95rem"></p>${hoja}
        <div class="acciones" style="justify-content:space-between;align-items:center"><span class="lec-avance"></span><button class="btn ambar" data-acc="centregar:${n}" style="font-size:1.05rem;padding:13px 24px">Entregar la lección</button></div>`, `Lección · Capítulo ${n}`);
      avanceLec(n); relojCap(); ctic = setInterval(relojCap, 500);
      return;
    }
    resumir();
    const r = calificar(n, l), pendientes = ps.filter(p => !p.r && l.auto?.[p.id] === undefined).length;
    const hoja = ps.map((p, k) => {
      const tuya = l.resp[p.id], e = p.r ? (!tuya ? "nada" : tuya === p.r ? "ok" : "mal") : l.auto?.[p.id] === 1 ? "ok" : l.auto?.[p.id] === 0 ? "mal" : "nada";
      const sello = p.r ? { ok: "✓ Correcta", mal: "✗ Incorrecta", nada: "— En blanco" }[e] : { ok: "✓ Me salió bien", mal: "✗ No me salió", nada: "Compara con la solución" }[e];
      const sol = solucionDe(p);
      return `<article class="revision ${e}" id="cl-${p.id}"><header><span class="num">${k + 1}</span><span class="sello">${sello}</span>
          ${p.r ? `<span>${e === "mal" ? `Marcaste <b>${tuya.toLowerCase()})</b> · ` : ""}Respuesta correcta: <b>${p.r.toLowerCase()})</b></span>` : ""}<span class="tema" style="margin-left:auto">${esc(etq(p))}</span></header>
        <div class="cuerpo">${enunciado(p, "Pregunta " + (k + 1))}
          ${p.r ? `<div class="letras">${[...LETRAS.slice(0, p.o || 5)].map(x => `<span class="${x === p.r ? "correcta" : x === tuya ? "tuya-mal" : ""}">${x.toLowerCase()})</span>`).join("")}</div>` : ""}
          ${sol ? `<div class="sol-lec"><h4>Solución</h4>${videoDe(p, etq(p).toLowerCase())}${sol}</div>` : ""}
          ${p.r ? "" : `<div class="autoeval"><span>¿Tu resultado coincide con la solución?</span>
            <button class="btn chico verde" data-auto="${n}:${p.id}:1" aria-pressed="${l.auto?.[p.id] === 1}">✓ Me salió bien</button>
            <button class="btn chico roja" data-auto="${n}:${p.id}:0" aria-pressed="${l.auto?.[p.id] === 0}">✗ No me salió</button></div>`}</div></article>`; }).join("");
    pintarC(`lec:${n}`, migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Lección"]]) + `<section class="nota" style="margin-bottom:18px"><div class="grande"><span>${Math.round(r.ok / r.n * 100)}</span><small>/100</small></div>
        <div><h2>Lección del capítulo ${n}</h2><p>${r.ok} de ${ps.length} bien resueltas${l.porTiempo ? " · se entregó al terminarse el tiempo" : ""} · tiempo usado ${mmss((l.fin - l.inicio) / 1000)}</p>
        ${pendientes ? `<p>Te falta comparar ${pendientes} ejercicio${pendientes === 1 ? "" : "s"} de cuaderno con su solución: márcalos abajo y la nota se actualiza.</p>` : ""}
        ${n === LIBRO.length ? `<p>🎉 <b>¡Terminaste la lección del último capítulo del curso!</b></p>` : ""}</div></section>
      <div class="acciones">${n < LIBRO.length ? `<button class="btn fuerte" data-acc="cap:${n + 1}">Ir al capítulo ${n + 1} →</button>` : ""}<button class="btn" data-acc="cap:${n}">Volver al capítulo</button><button class="btn" data-acc="crepetir:${n}">Repetir la lección (otras preguntas)</button></div>
      <h3 style="margin-bottom:12px">Solucionario de la lección</h3>${hoja}`, `Lección · Capítulo ${n}`);
  }
  function avanceLec(n) {
    const l = lecciones()[n] || { resp: {} }, ps = preguntasDe(n, l), hechas = ps.filter(p => l.resp[p.id]).length;
    for (const el of cuerpo.querySelectorAll(".lec-avance")) el.innerHTML = `<b>${hechas}</b> de ${ps.length} respondidas`;
  }
  function entregarCap(n, porTiempo) {
    const l = lecciones()[n];
    if (!l || l.fin) return;
    if (!porTiempo) {
      const faltan = preguntasDe(n, l).filter(p => !l.resp[p.id]).length;
      if (!confirm((faltan ? `Te falta${faltan === 1 ? "" : "n"} ${faltan} por responder. ` : "") + "¿Entregar la lección? Ya no podrás cambiar tus respuestas.")) return;
    }
    parar();
    l.fin = Math.min(Date.now(), l.inicio + minLec() * 60000); l.porTiempo = !!porTiempo; l.auto = {};
    guardarLec(n, l); leccionCap(n);
  }

  // ---------- simulador de lecciones: configuración ----------
  // Las lecciones usan solo ejercicios de opción múltiple (los que el libro responde con una letra): se contestan
  // marcando una opción y se califican solos.
  const deOpcion = (c, k) => c.propuestos.filter(p => p.r && (k === undefined || p.s === k));
  function configurar() {
    lec = null; clearInterval(tic);
    const caps = LIBRO.map(c => { const total = deOpcion(c).length;
      return `<details class="cap-sel"><summary><label><input type="checkbox" data-cap="${c.cap}"${total ? "" : " disabled"}> <b>Capítulo ${c.cap}.</b> ${esc(c.titulo)} <small class="cuenta">${total ? total + " preguntas" : "sin preguntas de opción múltiple"}</small></label></summary>
      <div class="temas-sel">${c.secciones.map(([k, t]) => { const n = deOpcion(c, k).length;
        return `<label${n ? "" : ' class="apagado"'}><input type="checkbox" data-tema="${c.cap}:${k}"${n ? "" : " disabled"}> ${k} ${esc(t)} <small class="cuenta">${n}</small></label>`; }).join("")}</div></details>`; }).join("");
    const hist = leer(HISTL, []);
    pintar(migas([["Curso", "portada"], ["Simulador de lecciones"]]) + `<h2 class="titulo">Arma tu lección</h2>
      <div class="config"><section class="panel"><h3>1. Temas</h3>
          <p class="acciones" style="margin:0 0 10px"><button class="btn chico" data-acc="sel:todo">Marcar todo</button><button class="btn chico" data-acc="sel:nada">Quitar todo</button></p>${caps}</section>
        <section class="panel"><h3>2. Preguntas y tiempo</h3>
          <label class="campo">Cantidad de preguntas<input type="number" id="lec-n" min="1" max="100" value="10"></label>
          <label class="campo">Tiempo (minutos)<input type="number" id="lec-min" min="1" max="300" value="30"></label>
          <p class="origen" id="lec-disp"></p>
          <button class="btn fuerte" data-acc="empezar" id="lec-ir" style="width:100%;margin-top:6px">Empezar la lección</button>
          <p class="origen">Todas las preguntas son de opción múltiple, tomadas al azar de los ejercicios del curso. Al entregar ves tu calificación y el solucionario de la lección.</p></section></div>
      ${hist.length ? `<section class="seccion"><h3>Tus últimas lecciones</h3><table class="intentos"><thead><tr><th>Fecha</th><th>Temas</th><th>Aciertos</th><th>Calificación</th><th>Tiempo</th></tr></thead><tbody>
        ${hist.slice(0, 8).map(i => `<tr><td>${new Date(i.f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</td><td>${i.temas}</td><td>${i.a} de ${i.n}</td><td><b>${Math.round(i.a / i.n * 100)}</b>/100</td><td>${mmss(i.t)}</td></tr>`).join("")}</tbody></table></section>` : ""}`, "Simulador de lecciones");
    disponibles();
  }
  function bolsa() {
    const temas = new Set([...cuerpo.querySelectorAll("[data-tema]:checked")].map(i => i.dataset.tema)), out = [];
    for (const c of LIBRO) for (const p of c.propuestos) if (p.r && temas.has(`${c.cap}:${p.s}`)) out.push({ ...p, cap: c.cap });
    return { out, temas };
  }
  function disponibles() {
    if (!$("lec-disp")) return;
    const { out, temas } = bolsa();
    for (const c of cuerpo.querySelectorAll("[data-cap]")) {
      const hijos = [...c.closest("details").querySelectorAll("[data-tema]:not(:disabled)")], n = hijos.filter(h => h.checked).length;
      c.checked = n > 0 && n === hijos.length; c.indeterminate = n > 0 && n < hijos.length;
    }
    $("lec-disp").textContent = !temas.size ? "Elige al menos un tema." : `Con lo elegido hay ${out.length} pregunta${out.length === 1 ? "" : "s"} disponible${out.length === 1 ? "" : "s"}.`;
    $("lec-ir").disabled = !out.length;
  }
  function empezar() {
    const { out, temas } = bolsa();
    if (!out.length) return;
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    const n = Math.max(1, Math.min(out.length, parseInt($("lec-n").value, 10) || 10)), min = Math.max(1, Math.min(300, parseInt($("lec-min").value, 10) || 30));
    let ps = out.slice(0, n);
    if (CURSOS[CUR].espeGrupo) {                   // simulacro ESPE: mitad y mitad entre las materias del grupo
      const materia = p => cap(p.cap).titulo.split(" · ")[0], por = new Map();
      for (const p of out) { const m = materia(p); if (!por.has(m)) por.set(m, []); por.get(m).push(p); }
      const cuota = Math.ceil(n / por.size), ya = new Set();
      ps = [...por.values()].flatMap(l => l.slice(0, cuota)).slice(0, n); ps.forEach(p => ya.add(p.id));
      ps = ps.concat(out.filter(p => !ya.has(p.id)).slice(0, n - ps.length));
      ps.sort((x, y) => x.cap - y.cap);
    }
    lec = { ps, resp: {}, inicio: Date.now(), dur: min * 60, fin: null, temas: temas.size };
    hoja(); reloj(); clearInterval(tic); tic = setInterval(reloj, 500);
  }

  // ---------- lección en curso: todas las preguntas en una sola hoja ----------
  const nombreDe = p => `Capítulo ${p.cap} · ${etq(p).toLowerCase()}`;
  const temaDe = p => { const s = cap(p.cap).secciones.find(x => x[0] === p.s); return s ? `${s[0]} ${s[1]}` : ""; };
  const restante = () => lec.dur - (Date.now() - lec.inicio) / 1000;
  function reloj() {
    if (!lec || lec.fin) return;
    const r = restante();
    $("aula-reloj").textContent = mmss(r); $("aula-reloj").classList.toggle("poco", r <= 60);
    if (r <= 0) entregar(true);
  }
  const letras = (p, k) => [...LETRAS.slice(0, p.o || 5)].map(l => `<button class="opcion" role="radio" data-resp="${k}:${l}" aria-checked="${lec.resp[k] === l}">${l.toLowerCase()})</button>`).join("");
  function avance() {
    const N = lec.ps.length, hechas = Object.keys(lec.resp).length;
    for (const el of cuerpo.querySelectorAll(".lec-avance")) el.innerHTML = `<b>${hechas}</b> de ${N} respondidas`;
  }
  async function hoja() {
    await Promise.all([...new Set(lec.ps.map(p => p.cap))].map(textos));
    const N = lec.ps.length;
    pintar(`<p class="origen lec-avance" style="margin:0 0 14px;font-size:.95rem"></p>` + lec.ps.map((p, k) => `<article class="revision" id="lp-${k}"><header><span class="num">Pregunta ${k + 1} de ${N}</span><span class="tema">${esc(temaDe(p))}</span></header>
        <div class="cuerpo">${enunciado(p, "Enunciado de la pregunta " + (k + 1))}${TXT.has(p.id) ? "" : `<p class="desliza">↔ Desliza la pregunta hacia los lados para verla completa.</p>`}
        <div class="opciones" role="radiogroup" aria-label="Tu respuesta a la pregunta ${k + 1}">${letras(p, k)}</div></div></article>`).join("")
      + `<div class="acciones" style="justify-content:space-between;align-items:center"><span class="lec-avance"></span><button class="btn ambar" data-acc="entregar" style="font-size:1.05rem;padding:13px 24px">Entregar la lección</button></div>`, "Lección");
    avance();
  }
  function entregar(porTiempo) {
    if (!lec || lec.fin) return;
    if (!porTiempo) {
      const faltan = lec.ps.length - Object.keys(lec.resp).length;
      if (!confirm((faltan ? `Te falta${faltan === 1 ? "" : "n"} ${faltan} pregunta${faltan === 1 ? "" : "s"} por responder. ` : "") + "¿Entregar la lección? Ya no podrás cambiar tus respuestas.")) return;
    }
    clearInterval(tic);
    lec.fin = Math.min(Date.now(), lec.inicio + lec.dur * 1000); lec.porTiempo = !!porTiempo;
    const N = lec.ps.length, ok = lec.ps.filter((p, k) => lec.resp[k] === p.r).length;
    const h = leer(HISTL, []); h.unshift({ f: lec.fin, temas: lec.temas, n: N, a: ok, t: Math.round((lec.fin - lec.inicio) / 1000) }); guardar(HISTL, h.slice(0, 30));
    resultado();
  }
  function resultado() {
    const N = lec.ps.length, es = lec.ps.map((p, k) => !lec.resp[k] ? "nada" : lec.resp[k] === p.r ? "ok" : "mal");
    const ok = es.filter(e => e === "ok").length, mal = es.filter(e => e === "mal").length;
    const clave = lec.ps.map((p, k) => `<a class="${es[k]}" href="#lrev-${k}"><b>${k + 1}. ${p.r.toLowerCase()})</b>${es[k] === "ok" ? "✓ correcta" : es[k] === "mal" ? "✗ marcaste " + lec.resp[k].toLowerCase() + ")" : "— en blanco"}</a>`).join("");
    const tarjetas = lec.ps.map((p, k) => {
      const e = es[k], tuya = lec.resp[k];
      return `<article class="revision ${e}" id="lrev-${k}"><header><span class="num">${k + 1}</span><span class="sello">${{ ok: "✓ Correcta", mal: "✗ Incorrecta", nada: "— En blanco" }[e]}</span>
          <span>${e === "mal" ? `Marcaste <b>${tuya.toLowerCase()})</b> · ` : ""}Respuesta correcta: <b>${p.r.toLowerCase()})</b></span><span class="tema" style="margin-left:auto">${esc(nombreDe(p))} · ${esc(temaDe(p))}</span></header>
        <div class="cuerpo">${enunciado(p, "Enunciado de la pregunta " + (k + 1))}
          <div class="letras">${[...LETRAS.slice(0, p.o || 5)].map(l => `<span class="${l === p.r ? "correcta" : l === tuya ? "tuya-mal" : ""}">${l.toLowerCase()})</span>`).join("")}</div>
          ${TXT.has(p.id) ? `<div class="sol-lec"><h4>Solución</h4>${cuerpoSol(TXT.get(p.id))}</div>` : ""}</div></article>`; }).join("");
    pintar(`<section class="nota" style="margin-bottom:18px"><div class="grande"><span>${Math.round(ok / N * 100)}</span><small>/100</small></div>
        <div><h2>Lección terminada</h2><p>${ok} de ${N} respuestas correctas${lec.porTiempo ? " · se entregó al terminarse el tiempo" : ""}</p>
        <p>${mal} incorrecta${mal === 1 ? "" : "s"} · ${N - ok - mal} en blanco · tiempo usado ${mmss((lec.fin - lec.inicio) / 1000)}</p></div></section>
      <div class="acciones"><button class="btn fuerte" data-acc="leccion">Armar otra lección</button><button class="btn" data-acc="portada">Volver al aula</button></div>
      <h3 style="margin-bottom:12px">Solucionario de la lección</h3><div class="clave">${clave}</div>
      <h3 style="margin-bottom:12px">Revisión pregunta por pregunta</h3>${tarjetas}`, "Resultado de la lección");
  }

  // ---------- cursos de la Universidad de Guayaquil (guías de estudio por bloque) ----------
  // Cada materia es aula/ug_<materia>.js (cifrado): { nombre, unidades: [{id, titulo, temas}], preguntas: [{id, u, enun, ops, r, sol, img, nota}] }.
  const UGB = window.UG_BLOQUES || {}, UGM = window.UG_MATERIAS || {}, UGAV = "ug_avance_v1", UGSH = "ug_simulacros_v1";
  const UGD = new Map();
  let ugs = null;                                   // simulacro del bloque en curso
  // «Preparación demo» de la UG: un solo simulador con las preguntas de la guía, sin cifrar (aula/demo_ug_<materia>.js).
  let DEMO = false;
  const DEMO_UG = { nombre: "Matemáticas, Física, Química y Biología", materias: ["mat", "fis", "qui", "bio"] };
  const bloque = b => b === "demo" ? DEMO_UG : UGB[b];
  const nomSim = b => b === "demo" ? "Simulador de pruebas" : `Simulacro del bloque ${b}`;
  const bq = a => a === "demo" ? a : +a;
  async function ugDatos(m) {
    const k = (DEMO ? "demo:" : "") + m;
    if (!UGD.has(k)) UGD.set(k, (DEMO ? traer("demo_ug_" + m).then(JSON.parse) : descifrar("ug_" + m, llave).then(b => JSON.parse(new TextDecoder().decode(b))))
      .catch(e => { UGD.delete(k); throw e; }));
    return UGD.get(k);
  }
  const ugAv = () => leer(UGAV, {});
  const L = "ABCDE";
  // Las opciones se barajan con un orden fijo por pregunta (la guía carga casi todas las respuestas en la A). No se barajan
  // las opciones que dependen de su posición («todas las anteriores», «a y b») ni las que son gráficas dentro de la figura.
  const FIJAS = /anteriores|ambas|todas las|ninguna de|\b[a-e]\s*y\s*[a-e]\b|^\s*[a-e1-5]\s*[\)\.]?\s*$/i;
  function ugOrden(q) {
    const idx = q.ops.map((_, i) => i);
    if (q.fija || q.ops.some(o => FIJAS.test(o.replace(/<[^>]+>/g, "")))) return idx;   // fija: preguntas de APOL, su solución nombra las letras
    let h = 2166136261; for (const ch of q.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    for (let i = idx.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }
  const letraVista = (q, orig) => L[ugOrden(q).indexOf(L.indexOf(orig))] || orig;     // letra original → letra que ve el estudiante
  const conLetras = (q, t) => (t || "").split(/(\\\(.*?\\\)|\\\[[\s\S]*?\\\])/).map((p, i) => i % 2 ? p     // las fórmulas no se tocan
    : p.replace(/\{([A-E])\}/g, (_, x) => letraVista(q, x).toLowerCase() + ")")).join("");
  const ugOps = (q, f) => ugOrden(q).map((o, i) => f(q.ops[o], L[o], L[i])).join("");      // f(texto, letra original, letra en pantalla)
  const ugImg = q => q.img ? `<div class="lienzo" style="margin:10px 0"><img class="cif" data-a="ug_${esc(q.img.replace(/\.webp$/, ""))}" alt="Figura de la pregunta" style="height:auto"></div>` : "";
  const ugEnun = q => `<div class="texto">${q.enun}</div>${ugImg(q)}`;
  const ugSol = q => `<div class="texto">${conLetras(q, q.sol)}<p class="resp-final"><b>Respuesta:</b> ${letraVista(q, q.r).toLowerCase()}) ${q.ops[L.indexOf(q.r)] || ""}</p>${q.nota ? `<p class="origen">Nota: ${conLetras(q, q.nota)}</p>` : ""}</div>`;
  function ugCuenta(d, av, u) {
    const ps = d.preguntas.filter(q => !u || q.u === u), r = av[d.id] || {};
    return { n: ps.length, hechas: ps.filter(q => r[q.id]).length, bien: ps.filter(q => r[q.id] === q.r).length };
  }
  async function ugCurso(b, m) {
    lec = null; ugs = null; clearInterval(tic);
    const d = await ugDatos(m), av = ugAv(), t = ugCuenta(d, av);
    const sig = d.unidades.find(u => { const c = ugCuenta(d, av, u.id); return c.n && c.hechas < c.n; });
    const filas = d.unidades.map((u, i) => { const c = ugCuenta(d, av, u.id);
      return c.n ? `<button class="fila-tema2" data-acc="ugu:${b}:${m}:${u.id}"><b>${i + 1}</b><span>${esc(u.titulo)}</span>
        <small>${c.n} pregunta${c.n === 1 ? "" : "s"}${c.hechas ? ` · ${c.hechas === c.n ? "completa ✓" : `${c.hechas} respondidas`} · ${c.bien} bien` : ""}</small></button>`
        : `<div class="fila-tema2 apagado" style="cursor:default"><b style="color:#B8BFCC">${i + 1}</b><span>${esc(u.titulo)}</span><small>Tema del temario sin preguntas en la guía</small></div>`; }).join("");
    pintar(`<section class="curso-cab"><div><div class="mini2" style="color:#fff;opacity:.75">Universidad de Guayaquil · Bloque ${b}: ${esc(UGB[b]?.nombre || "")}</div><h2>Curso de ${esc(d.nombre)}</h2>
        <p>${d.preguntas.length} preguntas de la guía de estudio resueltas paso a paso, en ${d.unidades.length} unidades en el orden del temario. Responde cada una y mira la solución.</p></div>
        ${sig ? `<button class="btn ambar" data-acc="ugu:${b}:${m}:${sig.id}">${t.hechas ? "Continuar donde quedé" : "Empezar el curso"} →</button>` : "<b>¡Curso completo!</b>"}
        <div class="barra-av"><span>Avance</span><span class="pista"><i style="width:${pct(t.hechas, t.n)}%"></i></span><span>${pct(t.hechas, t.n)} %</span></div></section>
      ${t.hechas ? `<p class="origen" style="margin:-10px 0 18px">${t.hechas} de ${t.n} respondidas · ${t.bien} bien (${pct(t.bien, t.hechas)} % de acierto).</p>` : ""}
      <section class="seccion" style="margin-top:0"><h3>Unidades</h3><div class="lista-temas">${filas}</div></section>
      <div class="lec-cap"><div><h3>📝 Simulacro del bloque ${b}</h3><span class="origen" style="margin:0">Preguntas al azar de ${UGB[b].materias.map(x => UGM[x]).join(", ")}, con tiempo y solucionario.</span></div>
        <button class="btn ambar" data-acc="ugsim:${b}">Armar el simulacro →</button></div>`, `Curso de ${d.nombre}`);
  }
  function ugPregunta(q, m, r, k) {
    const tuya = r[q.id], hecha = !!tuya;
    return `<article class="revision${hecha ? (tuya === q.r ? " ok" : " mal") : ""}" id="ugq-${q.id}"><header><span class="num">Pregunta ${k}</span>
        ${hecha ? `<span class="sello">${tuya === q.r ? "✓ Correcta" : `✗ Marcaste ${letraVista(q, tuya).toLowerCase()})`}</span>` : ""}</header>
      <div class="cuerpo">${ugEnun(q)}<div class="ops-ug">${ugOps(q, (o, l, v) => {
        const cls = hecha ? (l === q.r ? " bien" : l === tuya ? " mal" : "") : "";
        return `<button class="op-ug${cls}" data-ugr="${m}:${q.id}:${l}"${hecha ? " disabled" : ""}><b>${v.toLowerCase()})</b> <span>${o}</span></button>`; })}</div>
        ${hecha ? `<div class="sol-lec"><h4>Solución</h4>${ugSol(q)}</div><button class="btn chico" data-ugborrar="${m}:${q.id}" style="margin-top:10px">Intentar de nuevo</button>` : ""}</div></article>`;
  }
  async function ugUnidad(b, m, uid) {
    const d = await ugDatos(m), av = ugAv(), r = av[m] || {}, us = d.unidades.filter(u => d.preguntas.some(q => q.u === u.id));
    const i = us.findIndex(u => u.id === uid), u = us[i], ps = d.preguntas.filter(q => q.u === uid), c = ugCuenta(d, av, uid);
    const ant = us[i - 1], sig = us[i + 1];
    pintar(migas([[`Curso de ${d.nombre}`, `ugc:${b}:${m}`], [u.titulo]]) + `<h2 class="titulo" style="margin-bottom:8px">${esc(u.titulo)}</h2>
      ${u.temas?.length ? `<details class="sol" style="margin-bottom:10px"><summary>Temas del temario en esta unidad</summary><ul class="origen">${u.temas.map(t => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}
      <div style="max-width:520px;margin-bottom:20px" id="av-tema">${barra(c.hechas, c.n, true)}</div>
      ${ps.map((q, k) => ugPregunta(q, m, r, k + 1)).join("")}
      <div class="nav-tema">${ant ? `<button class="btn" data-acc="ugu:${b}:${m}:${ant.id}">← ${esc(ant.titulo)}</button>` : `<button class="btn" data-acc="ugc:${b}:${m}">← Curso de ${esc(d.nombre)}</button>`}
        ${sig ? `<button class="btn fuerte" data-acc="ugu:${b}:${m}:${sig.id}">${esc(sig.titulo)} →</button>` : `<button class="btn ambar" data-acc="ugsim:${b}">Hacer el simulacro del bloque →</button>`}</div>`, u.titulo);
  }
  function ugResponder(m, id, l) {
    const av = ugAv(); (av[m] ??= {}); if (l) av[m][id] = l; else delete av[m][id]; guardar(UGAV, av);
    ugDatos(m).then(d => {
      const art = $("ugq-" + id); if (!art) return;
      const q = d.preguntas.find(x => x.id === id), k = art.querySelector(".num").textContent.replace(/\D/g, "");
      art.outerHTML = ugPregunta(q, m, av[m], k);
      const nuevo = $("ugq-" + id); formulas(nuevo); activar();
      const ps = [...cuerpo.querySelectorAll("[id^=ugq-]")], hechas = ps.filter(a => av[m][a.id.slice(4)]).length;
      $("av-tema").innerHTML = barra(hechas, ps.length, true);
    });
  }

  // ---------- simulacro del bloque ----------
  async function ugSimConfig(b) {
    lec = null; ugs = null; clearInterval(tic);
    const ds = await Promise.all(bloque(b).materias.map(ugDatos)), hist = leer(UGSH, []).filter(h => h.b === b);
    pintar(`<h2 class="titulo">${nomSim(b)}: ${esc(bloque(b).nombre)}</h2>
      <div class="config"><section class="panel"><h3>Preguntas por materia</h3>
        ${ds.map(d => `<label class="campo">${esc(d.nombre)} <small class="cuenta">(hay ${d.preguntas.length})</small><input type="number" data-ugn="${d.id}" min="0" max="${d.preguntas.length}" value="${Math.min(10, d.preguntas.length)}"></label>`).join("")}</section>
        <section class="panel"><h3>Tiempo</h3><label class="campo">Minutos<input type="number" id="ug-min" min="5" max="300" value="60"></label>
          <button class="btn fuerte" data-acc="ugsimir:${b}" style="width:100%;margin-top:6px">Empezar el simulacro</button>
          <p class="origen">Las preguntas salen al azar de la guía de estudio de la UG. Es una práctica: no reproduce el formato oficial del examen.</p></section></div>
      ${hist.length ? `<section class="seccion"><h3>Tus últimos simulacros${b === "demo" ? "" : " de este bloque"}</h3><table class="intentos"><thead><tr><th>Fecha</th><th>Aciertos</th><th>Calificación</th><th>Tiempo</th></tr></thead><tbody>
        ${hist.slice(0, 8).map(i => `<tr><td>${new Date(i.f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</td><td>${i.a} de ${i.n}</td><td><b>${Math.round(i.a / i.n * 100)}</b>/100</td><td>${mmss(i.t)}</td></tr>`).join("")}</tbody></table></section>` : ""}`, nomSim(b));
  }
  async function ugSimEmpezar(b) {
    const ps = [];
    for (const m of bloque(b).materias) {
      const d = await ugDatos(m), n = Math.max(0, parseInt(cuerpo.querySelector(`[data-ugn="${m}"]`)?.value, 10) || 0), lista = [...d.preguntas];
      for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
      ps.push(...lista.slice(0, n).map(q => ({ ...q, m, mn: d.nombre })));
    }
    if (!ps.length) { alert("Elige al menos una pregunta."); return; }
    const min = Math.max(5, Math.min(300, parseInt($("ug-min").value, 10) || 60));
    ugs = { b, ps, resp: {}, inicio: Date.now(), dur: min * 60, fin: null };
    const N = ps.length;
    pintar(`<p class="origen ug-avance" style="margin:0 0 14px;font-size:.95rem"></p>` + ps.map((q, k) => `${k === 0 || ps[k - 1].m !== q.m ? `<h3 class="tema-lec">${esc(q.mn)}</h3>` : ""}
      <article class="revision"><header><span class="num">Pregunta ${k + 1} de ${N}</span></header><div class="cuerpo">${ugEnun(q)}
        <div class="ops-ug" role="radiogroup">${ugOps(q, (o, l, v) => `<button class="op-ug" role="radio" aria-checked="false" data-ugs="${k}:${l}"><b>${v.toLowerCase()})</b> <span>${o}</span></button>`)}</div></div></article>`).join("")
      + `<div class="acciones" style="justify-content:space-between;align-items:center"><span class="ug-avance"></span><button class="btn ambar" data-acc="ugsimfin" style="font-size:1.05rem;padding:13px 24px">Entregar el simulacro</button></div>`, nomSim(b));
    ugAvance(); ugReloj(); clearInterval(tic); tic = setInterval(ugReloj, 500);
  }
  function ugAvance() { const h = Object.keys(ugs.resp).length; cuerpo.querySelectorAll(".ug-avance").forEach(e => e.innerHTML = `<b>${h}</b> de ${ugs.ps.length} respondidas`); }
  function ugReloj() {
    if (!ugs || ugs.fin) return;
    const r = ugs.dur - (Date.now() - ugs.inicio) / 1000;
    $("aula-reloj").textContent = mmss(r); $("aula-reloj").classList.toggle("poco", r <= 60);
    if (r <= 0) ugEntregar(true);
  }
  function ugEntregar(porTiempo) {
    if (!ugs || ugs.fin) return;
    if (!porTiempo) { const f = ugs.ps.length - Object.keys(ugs.resp).length;
      if (!confirm((f ? `Te falta${f === 1 ? "" : "n"} ${f} por responder. ` : "") + "¿Entregar el simulacro? Ya no podrás cambiar tus respuestas.")) return; }
    clearInterval(tic); ugs.fin = Math.min(Date.now(), ugs.inicio + ugs.dur * 1000);
    const N = ugs.ps.length, es = ugs.ps.map((q, k) => !ugs.resp[k] ? "nada" : ugs.resp[k] === q.r ? "ok" : "mal"), ok = es.filter(e => e === "ok").length;
    const h = leer(UGSH, []); h.unshift({ b: ugs.b, f: ugs.fin, n: N, a: ok, t: Math.round((ugs.fin - ugs.inicio) / 1000) }); guardar(UGSH, h.slice(0, 40));
    const porM = {}; ugs.ps.forEach((q, k) => { (porM[q.mn] ??= [0, 0])[1]++; if (es[k] === "ok") porM[q.mn][0]++; });
    pintar(`<section class="nota" style="margin-bottom:18px"><div class="grande"><span>${Math.round(ok / N * 100)}</span><small>/100</small></div>
        <div><h2>${nomSim(ugs.b)}</h2><p>${ok} de ${N} correctas${porTiempo ? " · se entregó al terminarse el tiempo" : ""} · tiempo usado ${mmss((ugs.fin - ugs.inicio) / 1000)}</p></div></section>
      <h3 style="margin-bottom:12px">Rendimiento por materia</h3><div class="por-tema">${Object.entries(porM).map(([t, [a, n]]) => `<div class="fila-tema"><span>${esc(t)}</span><span class="pista"><i style="width:${a / n * 100}%"></i></span><b>${a}/${n}</b></div>`).join("")}</div>
      <div class="acciones"><button class="btn fuerte" data-acc="ugsim:${ugs.b}">Hacer otro simulacro</button></div>
      <h3 style="margin-bottom:12px">Solucionario</h3><div class="clave">${ugs.ps.map((q, k) => `<a class="${es[k]}" href="#ugr-${k}"><b>${k + 1}. ${letraVista(q, q.r).toLowerCase()})</b>${es[k] === "ok" ? "✓ correcta" : es[k] === "mal" ? "✗ marcaste " + letraVista(q, ugs.resp[k]).toLowerCase() + ")" : "— en blanco"}</a>`).join("")}</div>
      ${ugs.ps.map((q, k) => { const e = es[k], tuya = ugs.resp[k];
        return `<article class="revision ${e}" id="ugr-${k}"><header><span class="num">${k + 1}</span><span class="sello">${{ ok: "✓ Correcta", mal: "✗ Incorrecta", nada: "— En blanco" }[e]}</span><span class="tema" style="margin-left:auto">${esc(q.mn)}</span></header>
          <div class="cuerpo">${ugEnun(q)}<div class="ops-ug">${ugOps(q, (o, l, v) => `<div class="op-ug${l === q.r ? " bien" : l === tuya ? " mal" : ""}"><b>${v.toLowerCase()})</b> <span>${o}</span></div>`)}</div>
          <div class="sol-lec"><h4>Solución</h4>${ugSol(q)}</div></div></article>`; }).join("")}`, `Resultado · ${nomSim(ugs.b)}`);
  }
  const ugSeguro = pr => pr.catch(() => pintar(`<h2 class="titulo">Curso en preparación</h2><p class="origen">Este material todavía se está preparando o no se pudo descargar. Revisa tu conexión o vuelve a intentarlo más tarde.</p>
    <div class="acciones"><button class="btn" id="ug-volver">Volver a mi preparación</button></div>`, "Aula virtual"));
  async function ugCapitulos(m) {                   // materia con curso completo (ejemplos, tarea y lección)
    const k = "ug_" + m;
    LIBROS[k] ??= ordenar(JSON.parse(new TextDecoder().decode(await descifrar(CURSOS[k].indice, llave))));
    usar(k); portada();
  }
  // ---------- ESPE: cursos compuestos ----------
  async function fuente(f) {
    if (!LIBROS[f]) { if (!CURSOS[f]?.indice) return null; LIBROS[f] = ordenar(JSON.parse(new TextDecoder().decode(await descifrar(CURSOS[f].indice, llave)))); }
    return LIBROS[f];
  }
  async function armarEspe(k, desde = 0) {         // desde: capítulos que ya van antes (simulacro que junta dos materias)
    const caps = [], c0 = window.ESPE_CURSOS[k];
    for (const e of c0.caps) {
      const L = await fuente(e.f).catch(() => null), o = L && L.find(c => c.cap === e.cap); if (!o) continue;
      const n = desde + caps.length + 1, secs = o.secciones.filter(([x]) => !e.s || e.s.includes(x));
      const nuevo = new Map(secs.map(([x], i) => [x, `${n}.${i + 1}`]));             // secciones renumeradas dentro del capítulo nuevo
      const num = v => typeof v === "string" && v.includes(".") ? v.replace(/^[^.]*\./, n + ".") : v;    // «Ejemplo 5.1» → «Ejemplo 1.1»
      const copia = l => l.filter(x => nuevo.has(x.s)).map(x => ({ ...x, s: nuevo.get(x.s), n: num(x.n) }));
      caps.push({ cap: n, titulo: e.t || o.titulo, secciones: secs.map(([x, t]) => [nuevo.get(x), t]), ejemplos: copia(o.ejemplos), propuestos: copia(o.propuestos),
        txt: o.txt, src: CURSOS[e.f].txt + e.cap });
    }
    return caps;
  }
  async function irEspe(dest) {
    if (dest.grupo) {                               // simulacro del grupo: lección libre con todos los capítulos de sus materias (ESPE: 40 preguntas en 90 min; ESPOCH: 80 en 120)
      const g = window.ESPE_GRUPOS[dest.grupo], k = "espe_g" + dest.grupo, todos = [];
      for (const m of g.cursos) for (const c of await armarEspe(m, todos.length)) todos.push({ ...c, titulo: `${window.ESPE_CURSOS[m].tit} · ${c.titulo}` });
      LIBROS[k] = todos; usar(k); configurar();
      cuerpo.querySelectorAll("[data-tema]:not(:disabled)").forEach(i => i.checked = true);
      $("lec-n").value = g.preg || 40; $("lec-min").value = g.min || 90; disponibles();
      return;
    }
    const k = "espe_" + dest.espe;
    LIBROS[k] ??= await armarEspe(dest.espe);
    usar(k); portada();
  }
  function irUG(dest) { ugSeguro(dest.materia && CURSOS["ug_" + dest.materia] ? ugCapitulos(dest.materia) : dest.materia ? ugCurso(dest.ug, dest.materia) : ugSimConfig(dest.ug)); }

  // ---------- eventos ----------
  cuerpo.addEventListener("click", e => {
    const op = e.target.closest(".opciones.chicas .opcion");
    if (op) {                                       // práctica: comprobar una opción al instante
      const caja = op.parentElement, v = caja.nextElementSibling, bien = op.dataset.l === caja.dataset.r;
      caja.querySelectorAll(".opcion").forEach(b => b.classList.remove("bien", "mal"));
      op.classList.add(bien ? "bien" : "mal");
      v.hidden = false; v.className = "veredicto " + (bien ? "bien" : "mal");
      v.textContent = bien ? "✓ Correcto." : "✗ No es esa. Inténtalo otra vez.";
      return;
    }
    if (e.target.id === "ug-volver") { $("aula-salir").click(); return; }
    const ur = e.target.closest("[data-ugr]");
    if (ur) { const [m, id, l] = ur.dataset.ugr.split(":"); ugResponder(m, id, l); return; }
    const ub = e.target.closest("[data-ugborrar]");
    if (ub) { const [m, id] = ub.dataset.ugborrar.split(":"); ugResponder(m, id, null); return; }
    const us = e.target.closest("[data-ugs]");
    if (us && ugs && !ugs.fin) { const [k, l] = us.dataset.ugs.split(":");
      if (ugs.resp[k] === l) delete ugs.resp[k]; else ugs.resp[k] = l;
      for (const o of us.parentElement.children) o.setAttribute("aria-checked", String(ugs.resp[k] === o.dataset.ugs.split(":")[1]));
      ugAvance(); return; }
    const y = e.target.closest("[data-yt]");
    if (y) { y.classList.add("puesto"); y.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${y.dataset.yt}?autoplay=1&rel=0" title="Video del ejercicio" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      return; }
    const cr = e.target.closest("[data-cresp]");
    if (cr) {                                       // lección del capítulo: respuesta guardada al instante
      const [n, id, v] = cr.dataset.cresp.split(":"), L = lecciones(), l = L[n] || { resp: {}, auto: {}, fin: null };
      if (l.fin) return;
      if (l.resp[id] === v) delete l.resp[id]; else l.resp[id] = v;
      guardarLec(n, l);
      for (const o of cr.parentElement.querySelectorAll("[data-cresp]")) { const sel = l.resp[id] === o.dataset.cresp.split(":")[2];
        o.hasAttribute("aria-checked") ? o.setAttribute("aria-checked", String(sel)) : o.setAttribute("aria-pressed", String(sel)); }
      avanceLec(+n); return;
    }
    const pr = e.target.closest("[data-paso]");
    if (pr) { responderPaso(pr.dataset.paso.split(":")[2]); return; }
    const tr = e.target.closest("[data-tresp]");
    if (tr) {                                       // tarea: respuesta final guardada al instante
      const [n, id, v] = tr.dataset.tresp.split(":"), t = tareas()[n];
      if (!t || t.fin) return;
      if (t.resp[id] === v) delete t.resp[id]; else t.resp[id] = v;
      guardarTar(n, t);
      for (const o of tr.parentElement.querySelectorAll("[data-tresp]")) o.setAttribute("aria-checked", String(t.resp[id] === o.dataset.tresp.split(":")[2]));
      avanceTar(+n); return;
    }
    const au = e.target.closest("[data-auto]");
    if (au) {
      const [n, id, v] = au.dataset.auto.split(":"), l = lecciones()[n];
      if (!l?.fin) return;
      l.auto ??= {}; if (l.auto[id] === +v) delete l.auto[id]; else l.auto[id] = +v;
      guardarLec(n, l); const sy = window.scrollY; leccionCap(+n).then(() => window.scrollTo(0, sy)); return;
    }
    const r = e.target.closest("[data-resp]");
    if (r && lec && !lec.fin) {
      const [k, l] = r.dataset.resp.split(":");
      if (lec.resp[k] === l) delete lec.resp[k]; else lec.resp[k] = l;
      for (const o of r.parentElement.children) o.setAttribute("aria-checked", String(lec.resp[k] === o.dataset.resp.split(":")[1]));
      avance(); return;
    }
    const pl = e.target.closest("[data-panel]");
    if (pl) { const oculto = pl.dataset.panel === "0"; guardar("aula_panel_oculto", oculto); cuerpo.querySelector(".curso-vista")?.classList.toggle("sin-panel", oculto); return; }
    const b = e.target.closest("[data-acc]");
    if (!b) return;
    const [acc, a, c, d] = b.dataset.acc.split(":");
    if (acc === "portada") portada();
    else if (acc === "cap") capitulo(+a);
    else if (acc === "tema") tema(+a, c);
    else if (acc === "ugc") ugSeguro(ugCurso(+a, c));
    else if (acc === "ugu") ugSeguro(ugUnidad(+a, c, d));
    else if (acc === "ugsim") ugSeguro(ugSimConfig(bq(a)));
    else if (acc === "ugsimir") ugSeguro(ugSimEmpezar(bq(a)));
    else if (acc === "ugsimfin") ugEntregar(false);
    else if (acc === "lec") leccionCap(+a);
    else if (acc === "tarea") tareaCap(+a);
    else if (acc === "paso") paso(+a, c, +d);
    else if (acc === "tentregar") entregarTar(+a);
    else if (acc === "trehacer") rehacerTar(+a);
    else if (acc === "tquitar") quitarArch(+a, +c);
    else if (acc === "cempezar") empezarCap(+a);
    else if (acc === "centregar") entregarCap(+a, false);
    else if (acc === "crepetir") { if (confirm("¿Repetir la lección? Tendrás otras " + PREG_LEC + " preguntas y " + minLec() + " minutos; contará la nota nueva y la anterior queda en el historial.")) { const l = lecciones()[a]; guardarLec(a, { prev: [...(l?.prev || []), ...(l?.fin ? [{ f: l.fin, nota: notaLec(+a) }] : [])] }); leccionCap(+a); } }
    else if (acc === "leccion") configurar();
    else if (acc === "sel") { cuerpo.querySelectorAll("[data-tema]:not(:disabled)").forEach(i => i.checked = a === "todo"); disponibles(); }
    else if (acc === "empezar") empezar();
    else if (acc === "entregar") entregar(false);
  });
  cuerpo.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset.subir) { subir(+t.dataset.subir, [...t.files]); t.value = ""; }
    else if (t.dataset.cap) { t.closest("details").querySelectorAll("[data-tema]:not(:disabled)").forEach(i => i.checked = t.checked); disponibles(); }
    else if (t.dataset.tema) disponibles();
  });
  $("aula-entregar").onclick = () => clec ? entregarCap(clec, false) : ugs && !ugs.fin ? ugEntregar(false) : entregar(false);
  window.addEventListener("beforeunload", e => { if ((lec && !lec.fin) || (ugs && !ugs.fin)) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- entrada desde la página principal ----------
  // Acceso libre: el aula se abre sola la primera vez que se entra a un curso.
  window.AULA = {
    completa: () => !!llave,
    /** Para herramientas (lista de videos a subir): ids del estudio de cada capítulo, con y sin video. */
    async _seleccion() {
      if (!(await this.reanudar())) return null;
      const out = {}, antes = CUR;
      for (const k of Object.keys(CURSOS)) {
        if (!CURSOS[k].indice) continue;             // los de la ESPE son prestados: ya salen en su curso de origen
        LIBROS[k] ??= ordenar(JSON.parse(new TextDecoder().decode(await descifrar(CURSOS[k].indice, llave))));
        usar(k); out[k] = {};
        for (const c of LIBRO) { delete c._plan; const p = plan(c.cap), l = p.temas.flatMap(t => t.pasos); delete c._plan;
          out[k][c.cap] = { video: l.filter(x => x.id in VID).map(x => x.id), escrito: l.filter(x => !(x.id in VID)).map(x => x.id) }; }
      }
      usar(antes); return out;
    },
    async reanudar() { if (llave) return true; const error = await abrir(); if (error) alert(error); return !error; },
    demo() { DEMO = true; window.SIM.ver("aula"); ugSeguro(ugSimConfig("demo")); },
    async entrar(dest) {
      if (!(await this.reanudar())) { window.SIM.inicio(); return; }
      DEMO = false; usar(dest?.libro || "mat"); window.SIM.ver("aula");
      dest && (dest.espe || dest.grupo) ? ugSeguro(irEspe(dest)) : dest && dest.ug ? irUG(dest) : portada();
    },
    /** true si se puede salir (no hay lección en curso o el usuario confirma). */
    salir() {
      if (((lec && !lec.fin) || (ugs && !ugs.fin)) && !confirm("¿Estás seguro de salir? Se perderán tus respuestas.")) return false;
      lec = null; ugs = null; clearInterval(tic); parar(); return true;
    },
  };
})();
