/* Aula interactiva: curso de Fundamentos de Matemáticas (videos por ejercicio, avance y lección por capítulo)
   y simulador de lecciones libre con el banco del libro.
   El contenido (aula/indice.js y aula/<id>.js) está cifrado con AES-GCM; la llave se deriva del código de acceso. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), cuerpo = $("aula-cuerpo");
  const LETRAS = "ABCDE", ANCHO = 915, HECHOS = "aula_hechos_v1", HISTL = "aula_lecciones_v1", SES = "aula_codigo_v1";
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
  async function derivar(codigo) {
    const cfg = JSON.parse(await traer("llave"));
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(codigo), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: bytes(cfg.sal), iterations: cfg.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  }
  async function descifrar(nombre, k) {
    const b = bytes(await traer(nombre));
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12) }, k, b.subarray(12));
  }
  /** Devuelve "" si el código abre el aula, o el mensaje de error. */
  async function abrirCon(codigo) {
    if (!window.crypto || !crypto.subtle) return "Este navegador no permite abrir el aula desde aquí. Entra por la página publicada en internet.";
    let k, datos;
    try { k = await derivar(codigo); datos = await descifrar("indice", k); }
    catch (e) { return e instanceof TypeError ? "No se pudo descargar el aula. Revisa tu conexión e inténtalo de nuevo." : "Código incorrecto."; }
    llave = k; LIBRO = JSON.parse(new TextDecoder().decode(datos));
    for (const c of LIBRO) {                       // los ejemplos anteriores al primer tema se agrupan en el primero
      const primero = c.secciones[0][0];
      for (const e of c.ejemplos) e.s ??= primero;
      for (const p of c.propuestos) p.s ??= primero;
    }
    try { sessionStorage.setItem(SES, codigo); } catch {}
    return "";
  }

  // ---------- ejercicios escritos (texto + KaTeX), cifrados por capítulo ----------
  const TXT = new Map(), pedidos = new Map();
  function textos(n) {
    const c = cap(n);
    if (!c || !c.txt) return Promise.resolve();
    if (!pedidos.has(n)) pedidos.set(n, descifrar("txt_c" + n, llave)
      .then(b => { for (const o of JSON.parse(new TextDecoder().decode(b))) TXT.set(o.id, o); })
      .catch(() => pedidos.delete(n)));
    return pedidos.get(n);
  }
  const formulas = el => window.renderMathInElement?.(el, { throwOnError: false,
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }] });
  /** Enunciado escrito si ya existe; si no, el recorte del libro. */
  function enunciado(it, alt) {
    const t = TXT.get(it.id);
    if (!t) return img(it.id, it.h, alt);
    return `<div class="texto">${t.enun}${t.figura ? `<div class="figura">${t.figura}</div>` : ""}</div>`
      + (t.usar_imagen ? `<p class="origen" style="margin:8px 0 4px">Figura del libro:</p>${img(it.id, it.h, alt)}` : "")
      + (t.ops && t.ops.length ? `<ol class="ops-txt">${t.ops.map(o => `<li>${o}</li>`).join("")}</ol>` : "");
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
    cuerpo.innerHTML = html; $("aula-tit").textContent = titulo || "Aula interactiva";
    $("aula-reloj").hidden = $("aula-entregar").hidden = !((lec && !lec.fin) || (ugs && !ugs.fin));
    formulas(cuerpo); activar(); window.scrollTo(0, 0);
  }

  // ---------- datos ----------
  const cap = n => LIBRO.find(c => c.cap === n);
  const hechos = () => new Set(leer(HECHOS, []));
  const migas = partes => `<nav class="migas">${partes.map(([t, a]) => a ? `<button class="enlace" data-acc="${a}">${esc(t)}</button>` : `<b>${esc(t)}</b>`).join(" › ")}</nav>`;

  // ---------- curso interactivo: Fundamentos de Matemáticas ----------
  // Plan (herramientas/plan_curso.py → aula_videos.js): los ejercicios que están en AULA_VIDEOS llevan video (la mitad de
  // los ejemplos y la mitad de los propuestos de cada tema); los propuestos que no están van a la lección del capítulo.
  const VID = window.AULA_VIDEOS || {}, CLEC = "curso_lecciones_v1";
  const lecciones = () => leer(CLEC, {});
  function plan(n) {
    const c = cap(n);
    if (c._plan) return c._plan;
    const temas = c.secciones.map(([k, t]) => ({ k, t,
      items: [...c.ejemplos.filter(x => x.s === k).map(x => ({ ...x, tipo: "e" })), ...c.propuestos.filter(x => x.s === k && x.id in VID).map(x => ({ ...x, tipo: "p" }))] }));
    const leccion = c.propuestos.filter(x => !(x.id in VID)).map(x => ({ ...x, cap: n }));
    return (c._plan = { temas, leccion });
  }
  /** Avance de un capítulo: ejercicios vistos + la lección (cuenta completa al entregarla). */
  function avanceCap(n, h = hechos(), L = lecciones()) {
    const p = plan(n), items = p.temas.flatMap(t => t.items);
    const vistos = items.filter(x => h.has(x.id)).length, lec = L[n]?.fin ? p.leccion.length : 0;
    return { hechos: vistos + lec, total: items.length + p.leccion.length, vistos, items: items.length };
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const barra = (a, b, clara) => `<div class="barra-av${clara ? " clara" : ""}"><span class="pista"><i style="width:${pct(a, b)}%"></i></span><span>${pct(a, b)} %</span></div>`;
  const notaLec = (n, L = lecciones()) => { const l = L[n]; if (!l?.fin) return null; const r = calificar(n, l); return Math.round(r.ok / r.n * 100); };
  function siguiente(h = hechos(), L = lecciones()) {         // primer pendiente del curso, en orden del libro
    for (const c of LIBRO) {
      for (const t of plan(c.cap).temas) if (t.items.some(x => !h.has(x.id))) return { cap: c.cap, k: t.k };
      if (plan(c.cap).leccion.length && !L[c.cap]?.fin) return { cap: c.cap, lec: true };
    }
    return null;
  }

  function portada() {
    lec = null; clearInterval(tic);
    const h = hechos(), L = lecciones();
    let a = 0, b = 0;
    const tarjetas = LIBRO.map(c => {
      const av = avanceCap(c.cap, h, L), p = plan(c.cap), nota = notaLec(c.cap, L), nv = p.temas.reduce((s, t) => s + t.items.filter(x => x.id in VID).length, 0);
      a += av.hechos; b += av.total;
      return `<button class="materia" data-acc="cap:${c.cap}"><div class="mini2">Capítulo ${c.cap}</div><h2>${esc(c.titulo)}</h2>
        <div class="temas">${c.secciones.length} temas · ${nv} videos · lección de ${p.leccion.length} ejercicios</div>
        ${barra(av.hechos, av.total, true)}<div class="ir">${nota !== null ? `Lección: ${nota}/100 · ` : ""}${av.hechos ? (av.hechos === av.total ? "Capítulo completo ✓" : "Continuar") : "Empezar"} →</div></button>`; }).join("");
    const sig = siguiente(h, L);
    pintar(`<section class="curso-cab"><div><div class="mini2" style="color:#fff;opacity:.75">Curso</div><h2>Fundamentos de Matemáticas</h2>
        <p>${LIBRO.length} capítulos. Mira el video de cada ejercicio, márcalo como visto y al final de cada capítulo resuelve la lección.</p></div>
        ${sig ? `<button class="btn ambar" data-acc="${sig.lec ? `lec:${sig.cap}` : `tema:${sig.cap}:${sig.k}`}">${a ? "Continuar donde quedé" : "Empezar el curso"} →</button>` : `<b>¡Curso completo!</b>`}
        <div class="barra-av"><span>Avance del libro</span><span class="pista"><i style="width:${pct(a, b)}%"></i></span><span>${pct(a, b)} %</span></div></section>
      <section class="seccion" style="margin-top:0"><h3>Capítulos</h3><div class="materias">${tarjetas}</div></section>
      <section class="seccion"><h3>Simulador de lecciones libre</h3>
        <div class="aviso"><span>Arma una lección con ejercicios de opción múltiple al azar del libro: tú eliges los temas, cuántas preguntas y cuánto tiempo.</span>
        <button class="btn fuerte" data-acc="leccion">Armar una lección</button></div></section>`, "Curso · Fundamentos de Matemáticas");
  }

  function capitulo(n) {
    const c = cap(n), h = hechos(), L = lecciones(), p = plan(n), av = avanceCap(n, h, L), nota = notaLec(n, L);
    const filas = p.temas.map(t => {
      const ok = t.items.filter(x => h.has(x.id)).length, nv = t.items.filter(x => x.id in VID).length;
      return `<button class="fila-tema2" data-acc="tema:${n}:${t.k}"><b>${t.k}</b><span>${esc(t.t)}</span>
        <small>${nv} video${nv === 1 ? "" : "s"} · ${t.items.length - nv} para leer${t.items.length ? ` · ${ok === t.items.length ? "completo ✓" : `${ok} de ${t.items.length} vistos`}` : ""}</small></button>`; }).join("");
    pintar(migas([["Curso", "portada"], [`Capítulo ${n}`]]) + `<h2 class="titulo" style="margin-bottom:8px">Capítulo ${n}. ${esc(c.titulo)}</h2>
      <div style="max-width:520px;margin-bottom:20px">${barra(av.hechos, av.total, true)}<p class="origen" style="margin-top:4px">${av.vistos} de ${av.items} ejercicios vistos${p.leccion.length ? ` · lección ${L[n]?.fin ? "entregada" : "pendiente"}` : ""}</p></div>
      <div class="lista-temas">${filas}</div>${cajaLeccion(n, nota)}`, `Capítulo ${n} · ${c.titulo}`);
  }
  function cajaLeccion(n, nota = notaLec(n)) {
    const p = plan(n), L = lecciones()[n];
    if (!p.leccion.length) return "";
    const enCurso = L && !L.fin ? Object.keys(L.resp || {}).length : 0;
    return `<div class="lec-cap"><div><h3>📝 Lección del capítulo ${n}</h3><span class="origen" style="margin:0">${p.leccion.length} ejercicios propuestos que no tienen video.
      Resuélvelos, responde y al entregar ves la solución de todos.${nota !== null ? ` <b>Tu nota: ${nota}/100.</b>` : enCurso ? ` Llevas ${enCurso} respondidos.` : ""}</span></div>
      <button class="btn ${nota !== null ? "" : "ambar"}" data-acc="lec:${n}">${nota !== null ? "Ver mi lección" : enCurso ? "Continuar la lección" : "Hacer la lección"} →</button></div>`;
  }

  const videoDe = (it, nombre) => !(it.id in VID) ? "" : `<div class="video-clase">${VID[it.id]
    ? `<button class="marco" data-yt="${esc(VID[it.id])}" data-visto="${it.id}" aria-label="Reproducir el video del ${esc(nombre)}"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(VID[it.id])}/hqdefault.jpg" alt=""></button>`
    : `<div class="sin-video"><span>🎬</span><b>Video en preparación</b><small>Aquí estará la explicación paso a paso del ${esc(nombre)}.</small></div>`}</div>`;
  function clase(it, n, h) {
    const nombre = it.tipo === "e" ? `Ejemplo ${n}.${it.n}` : `Ejercicio propuesto ${it.n}`, con = it.id in VID, t = TXT.get(it.id);
    let pie = "";
    if (it.tipo === "p" && it.r) pie += `<div class="opciones chicas" data-r="${it.r}">${[...LETRAS.slice(0, it.o || 5)].map(l => `<button class="opcion" data-l="${l}">${l.toLowerCase()})</button>`).join("")}</div><p class="veredicto" hidden></p>`;
    if (t) pie += verSol(it, it.tipo === "e" ? "Ver la solución" : "Ver la solución paso a paso");
    else if (it.tipo === "e" && it.hs) pie += `<details class="sol"${con ? "" : " open"}><summary>Ver la solución del libro</summary>${img(it.id + "s", it.hs, "Solución del " + nombre)}</details>`;
    else if (it.tipo === "p" && !it.r && it.hr) pie += `<details class="sol"><summary>Ver la respuesta del libro</summary><p class="origen">La respuesta de este ejercicio empieza en el número resaltado.</p>${img(it.id + "r", it.hr, "Respuesta del " + nombre)}</details>`;
    return `<article class="revision clase${h.has(it.id) ? " visto" : ""}" id="it-${it.id}"><header><span class="num">${nombre}</span>
        <span class="etq ${con ? "vid" : "lee"}">${con ? "🎬 Con video" : "📖 Para leer"}</span>${it.t ? `<span class="tema">${esc(it.t)}</span>` : ""}
        <label class="hecho"><input type="checkbox" data-hecho="${it.id}"${h.has(it.id) ? " checked" : ""}> Visto</label></header>
      <div class="cuerpo">${videoDe(it, nombre)}${enunciado(it, nombre)}${pie}</div></article>`;
  }
  async function tema(n, k) {
    await textos(n);
    const c = cap(n), p = plan(n), i = p.temas.findIndex(t => t.k === k), t = p.temas[i], h = hechos();
    const ant = p.temas[i - 1], sig = p.temas.slice(i + 1).find(x => x.items.length);
    const ok = t.items.filter(x => h.has(x.id)).length;
    pintar(migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], [k]]) + `<h2 class="titulo" style="margin-bottom:8px">${k} ${esc(t.t)}</h2>
      <div style="max-width:520px;margin-bottom:20px" id="av-tema">${barra(ok, t.items.length, true)}</div>
      ${t.items.length ? t.items.map(x => clase(x, n, h)).join("") : `<p class="origen">Este tema no tiene ejercicios en el libro.</p>`}
      <div class="nav-tema">${ant ? `<button class="btn" data-acc="tema:${n}:${ant.k}">← ${ant.k} ${esc(ant.t)}</button>` : `<button class="btn" data-acc="cap:${n}">← Capítulo ${n}</button>`}
        ${sig ? `<button class="btn fuerte" data-acc="tema:${n}:${sig.k}">${sig.k} ${esc(sig.t)} →</button>` : p.leccion.length ? `<button class="btn ambar" data-acc="lec:${n}">Ir a la lección del capítulo →</button>` : `<button class="btn fuerte" data-acc="portada">Volver al curso →</button>`}</div>`,
      `${k} ${t.t}`);
  }
  function marcarVisto(id, si) {
    const h = hechos(); si ? h.add(id) : h.delete(id); guardar(HECHOS, [...h]);
    const art = $("it-" + id);
    if (art) { art.classList.toggle("visto", si); const cb = art.querySelector("[data-hecho]"); if (cb) cb.checked = si; }
    const av = $("av-tema");
    if (av) { const arts = [...cuerpo.querySelectorAll(".clase")]; av.innerHTML = barra(arts.filter(a => h.has(a.id.slice(3))).length, arts.length, true); }
  }

  // ---------- lección del capítulo: los propuestos sin video, en una hoja; respuestas guardadas ----------
  // Opción múltiple: se marca la letra y se califica sola. Los demás: el estudiante marca que lo resolvió y, al ver la
  // solución, indica si le salió bien o mal.
  function calificar(n, l) {
    const ps = plan(n).leccion;
    let ok = 0;
    for (const p of ps) if (p.r ? l.resp[p.id] === p.r : l.auto?.[p.id] === 1) ok++;
    return { ok, n: ps.length };
  }
  function guardarLec(n, l) { const L = lecciones(); if (l) L[n] = l; else delete L[n]; guardar(CLEC, L); }
  async function leccionCap(n) {
    await textos(n);
    const c = cap(n), ps = plan(n).leccion, l = lecciones()[n] || { resp: {}, auto: {}, fin: null };
    const porTema = c.secciones.map(([k, t]) => [k, t, ps.filter(p => p.s === k)]).filter(x => x[2].length);
    let num = 0;
    const solucion = p => { const t = TXT.get(p.id);
      return t ? cuerpoSol(t) : p.r ? "" : p.hr ? `<p class="origen">La respuesta de este ejercicio empieza en el número resaltado.</p>${img(p.id + "r", p.hr, "Respuesta del ejercicio " + p.n)}`
        : `<p class="origen">El libro no trae la respuesta de este ejercicio.</p>`; };
    if (!l.fin) {
      const hojas = porTema.map(([k, t, lista]) => `<h3 class="tema-lec">${k} ${esc(t)}</h3>` + lista.map(p => { num++;
        return `<article class="revision" id="cl-${p.id}"><header><span class="num">Pregunta ${num}</span><span class="tema">Ejercicio propuesto ${p.n}</span>
          <span class="etq ${p.r ? "lec" : "lee"}">${p.r ? "Opción múltiple" : "Resolver en el cuaderno"}</span></header>
          <div class="cuerpo">${enunciado(p, "Pregunta " + num)}${p.r
            ? `<div class="opciones" role="radiogroup" aria-label="Tu respuesta a la pregunta ${num}">${[...LETRAS.slice(0, p.o || 5)].map(x => `<button class="opcion" role="radio" data-cresp="${n}:${p.id}:${x}" aria-checked="${l.resp[p.id] === x}">${x.toLowerCase()})</button>`).join("")}</div>`
            : `<button class="hice" data-cresp="${n}:${p.id}:hecho" aria-pressed="${l.resp[p.id] === "hecho"}">✓ Ya lo resolví en mi cuaderno</button>`}</div></article>`; }).join("")).join("");
      pintar(migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Lección"]]) + `<h2 class="titulo" style="margin-bottom:6px">Lección del capítulo ${n}: ${esc(c.titulo)}</h2>
        <p class="origen" style="margin:0 0 6px">${ps.length} ejercicios propuestos que no tienen video. En los de opción múltiple marca tu respuesta; los demás resuélvelos en tu cuaderno y márcalos.
          Tus respuestas se guardan solas: puedes seguir otro día. Al entregar verás la solución de todos.</p>
        <p class="origen lec-avance" style="margin:0 0 6px;font-size:.95rem"></p>${hojas}
        <div class="acciones" style="justify-content:space-between;align-items:center"><span class="lec-avance"></span><button class="btn ambar" data-acc="centregar:${n}" style="font-size:1.05rem;padding:13px 24px">Entregar la lección</button></div>`, `Lección · Capítulo ${n}`);
      avanceLec(n);
      return;
    }
    const r = calificar(n, l), pendientes = ps.filter(p => !p.r && l.auto?.[p.id] === undefined).length;
    const hojas = porTema.map(([k, t, lista]) => `<h3 class="tema-lec">${k} ${esc(t)}</h3>` + lista.map(p => { num++;
      const tuya = l.resp[p.id], e = p.r ? (!tuya ? "nada" : tuya === p.r ? "ok" : "mal") : l.auto?.[p.id] === 1 ? "ok" : l.auto?.[p.id] === 0 ? "mal" : "nada";
      const sello = p.r ? { ok: "✓ Correcta", mal: "✗ Incorrecta", nada: "— En blanco" }[e] : { ok: "✓ Me salió bien", mal: "✗ No me salió", nada: "Compara con la solución" }[e];
      return `<article class="revision ${e}" id="cl-${p.id}"><header><span class="num">${num}</span><span class="sello">${sello}</span>
          ${p.r ? `<span>${e === "mal" ? `Marcaste <b>${tuya.toLowerCase()})</b> · ` : ""}Respuesta correcta: <b>${p.r.toLowerCase()})</b></span>` : ""}<span class="tema" style="margin-left:auto">Ejercicio propuesto ${p.n}</span></header>
        <div class="cuerpo">${enunciado(p, "Pregunta " + num)}
          ${p.r ? `<div class="letras">${[...LETRAS.slice(0, p.o || 5)].map(x => `<span class="${x === p.r ? "correcta" : x === tuya ? "tuya-mal" : ""}">${x.toLowerCase()})</span>`).join("")}</div>` : ""}
          ${solucion(p) ? `<div class="sol-lec"><h4>Solución</h4>${solucion(p)}</div>` : ""}
          ${p.r ? "" : `<div class="autoeval"><span>¿Tu resultado coincide con la solución?</span>
            <button class="btn chico verde" data-auto="${n}:${p.id}:1" aria-pressed="${l.auto?.[p.id] === 1}">✓ Me salió bien</button>
            <button class="btn chico roja" data-auto="${n}:${p.id}:0" aria-pressed="${l.auto?.[p.id] === 0}">✗ No me salió</button></div>`}</div></article>`; }).join("")).join("");
    pintar(migas([["Curso", "portada"], [`Capítulo ${n}`, `cap:${n}`], ["Lección"]]) + `<section class="nota" style="margin-bottom:18px"><div class="grande"><span>${Math.round(r.ok / r.n * 100)}</span><small>/100</small></div>
        <div><h2>Lección del capítulo ${n}</h2><p>${r.ok} de ${r.n} bien resueltos · entregada el ${new Date(l.fin).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}</p>
        ${pendientes ? `<p>Te falta comparar ${pendientes} ejercicio${pendientes === 1 ? "" : "s"} de cuaderno con su solución: márcalos abajo y la nota se actualiza.</p>` : ""}</div></section>
      <div class="acciones"><button class="btn fuerte" data-acc="cap:${n}">Volver al capítulo</button>${n < LIBRO.length ? `<button class="btn" data-acc="cap:${n + 1}">Siguiente capítulo →</button>` : ""}<button class="btn" data-acc="crepetir:${n}">Repetir la lección</button></div>
      <h3 style="margin-bottom:12px">Solucionario de la lección</h3>${hojas}`, `Lección · Capítulo ${n}`);
  }
  function avanceLec(n) {
    const ps = plan(n).leccion, l = lecciones()[n] || { resp: {} }, hechas = ps.filter(p => l.resp[p.id]).length;
    for (const el of cuerpo.querySelectorAll(".lec-avance")) el.innerHTML = `<b>${hechas}</b> de ${ps.length} respondidas`;
  }
  function entregarCap(n) {
    const ps = plan(n).leccion, l = lecciones()[n] || { resp: {}, auto: {} }, faltan = ps.filter(p => !l.resp[p.id]).length;
    if (!confirm((faltan ? `Te falta${faltan === 1 ? "" : "n"} ${faltan} por responder. ` : "") + "¿Entregar la lección? Después verás la solución de todos los ejercicios.")) return;
    l.fin = Date.now(); l.auto = {}; guardarLec(n, l); leccionCap(n);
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
          <p class="origen">Todas las preguntas son de opción múltiple, tomadas al azar de los ejercicios del libro. Al entregar ves tu calificación y el solucionario de la lección.</p></section></div>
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
    lec = { ps: out.slice(0, n), resp: {}, inicio: Date.now(), dur: min * 60, fin: null, temas: temas.size };
    hoja(); reloj(); clearInterval(tic); tic = setInterval(reloj, 500);
  }

  // ---------- lección en curso: todas las preguntas en una sola hoja ----------
  const nombreDe = p => `Capítulo ${p.cap} · ejercicio ${p.n}`;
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
  async function ugDatos(m) {
    if (!UGD.has(m)) UGD.set(m, descifrar("ug_" + m, llave).then(b => JSON.parse(new TextDecoder().decode(b))).catch(e => { UGD.delete(m); throw e; }));
    return UGD.get(m);
  }
  const ugAv = () => leer(UGAV, {});
  const L = "ABCDE";
  // Las opciones se barajan con un orden fijo por pregunta (la guía carga casi todas las respuestas en la A). No se barajan
  // las opciones que dependen de su posición («todas las anteriores», «a y b») ni las que son gráficas dentro de la figura.
  const FIJAS = /anteriores|ambas|todas las|ninguna de|\b[a-e]\s*y\s*[a-e]\b|^\s*[a-e1-5]\s*[\)\.]?\s*$/i;
  function ugOrden(q) {
    const idx = q.ops.map((_, i) => i);
    if (q.ops.some(o => FIJAS.test(o.replace(/<[^>]+>/g, "")))) return idx;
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
    const ds = await Promise.all(UGB[b].materias.map(ugDatos)), hist = leer(UGSH, []).filter(h => h.b === b);
    pintar(`<h2 class="titulo">Simulacro del bloque ${b}: ${esc(UGB[b].nombre)}</h2>
      <div class="config"><section class="panel"><h3>Preguntas por materia</h3>
        ${ds.map(d => `<label class="campo">${esc(d.nombre)} <small class="cuenta">(hay ${d.preguntas.length})</small><input type="number" data-ugn="${d.id}" min="0" max="${d.preguntas.length}" value="${Math.min(10, d.preguntas.length)}"></label>`).join("")}</section>
        <section class="panel"><h3>Tiempo</h3><label class="campo">Minutos<input type="number" id="ug-min" min="5" max="300" value="60"></label>
          <button class="btn fuerte" data-acc="ugsimir:${b}" style="width:100%;margin-top:6px">Empezar el simulacro</button>
          <p class="origen">Las preguntas salen al azar de la guía de estudio de la UG. Es una práctica: no reproduce el formato oficial del examen.</p></section></div>
      ${hist.length ? `<section class="seccion"><h3>Tus últimos simulacros de este bloque</h3><table class="intentos"><thead><tr><th>Fecha</th><th>Aciertos</th><th>Calificación</th><th>Tiempo</th></tr></thead><tbody>
        ${hist.slice(0, 8).map(i => `<tr><td>${new Date(i.f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</td><td>${i.a} de ${i.n}</td><td><b>${Math.round(i.a / i.n * 100)}</b>/100</td><td>${mmss(i.t)}</td></tr>`).join("")}</tbody></table></section>` : ""}`, `Simulacro · Bloque ${b}`);
  }
  async function ugSimEmpezar(b) {
    const ps = [];
    for (const m of UGB[b].materias) {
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
      + `<div class="acciones" style="justify-content:space-between;align-items:center"><span class="ug-avance"></span><button class="btn ambar" data-acc="ugsimfin" style="font-size:1.05rem;padding:13px 24px">Entregar el simulacro</button></div>`, `Simulacro · Bloque ${b}`);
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
        <div><h2>Simulacro del bloque ${ugs.b}</h2><p>${ok} de ${N} correctas${porTiempo ? " · se entregó al terminarse el tiempo" : ""} · tiempo usado ${mmss((ugs.fin - ugs.inicio) / 1000)}</p></div></section>
      <h3 style="margin-bottom:12px">Rendimiento por materia</h3><div class="por-tema">${Object.entries(porM).map(([t, [a, n]]) => `<div class="fila-tema"><span>${esc(t)}</span><span class="pista"><i style="width:${a / n * 100}%"></i></span><b>${a}/${n}</b></div>`).join("")}</div>
      <div class="acciones"><button class="btn fuerte" data-acc="ugsim:${ugs.b}">Hacer otro simulacro</button></div>
      <h3 style="margin-bottom:12px">Solucionario</h3><div class="clave">${ugs.ps.map((q, k) => `<a class="${es[k]}" href="#ugr-${k}"><b>${k + 1}. ${letraVista(q, q.r).toLowerCase()})</b>${es[k] === "ok" ? "✓ correcta" : es[k] === "mal" ? "✗ marcaste " + letraVista(q, ugs.resp[k]).toLowerCase() + ")" : "— en blanco"}</a>`).join("")}</div>
      ${ugs.ps.map((q, k) => { const e = es[k], tuya = ugs.resp[k];
        return `<article class="revision ${e}" id="ugr-${k}"><header><span class="num">${k + 1}</span><span class="sello">${{ ok: "✓ Correcta", mal: "✗ Incorrecta", nada: "— En blanco" }[e]}</span><span class="tema" style="margin-left:auto">${esc(q.mn)}</span></header>
          <div class="cuerpo">${ugEnun(q)}<div class="ops-ug">${ugOps(q, (o, l, v) => `<div class="op-ug${l === q.r ? " bien" : l === tuya ? " mal" : ""}"><b>${v.toLowerCase()})</b> <span>${o}</span></div>`)}</div>
          <div class="sol-lec"><h4>Solución</h4>${ugSol(q)}</div></div></article>`; }).join("")}`, `Resultado · Bloque ${ugs.b}`);
  }
  const ugSeguro = pr => pr.catch(() => pintar(`<h2 class="titulo">Curso en preparación</h2><p class="origen">Este material todavía se está preparando o no se pudo descargar. Revisa tu conexión o vuelve a intentarlo más tarde.</p>
    <div class="acciones"><button class="btn" id="ug-volver">Volver a mi preparación</button></div>`, "Aula virtual"));
  function irUG(dest) { ugSeguro(dest.materia ? ugCurso(dest.ug, dest.materia) : ugSimConfig(dest.ug)); }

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
      if (y.dataset.visto) marcarVisto(y.dataset.visto, true); return; }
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
    const b = e.target.closest("[data-acc]");
    if (!b) return;
    const [acc, a, c, d] = b.dataset.acc.split(":");
    if (acc === "portada") portada();
    else if (acc === "cap") capitulo(+a);
    else if (acc === "tema") tema(+a, c);
    else if (acc === "ugc") ugSeguro(ugCurso(+a, c));
    else if (acc === "ugu") ugSeguro(ugUnidad(+a, c, d));
    else if (acc === "ugsim") ugSeguro(ugSimConfig(+a));
    else if (acc === "ugsimir") ugSeguro(ugSimEmpezar(+a));
    else if (acc === "ugsimfin") ugEntregar(false);
    else if (acc === "lec") leccionCap(+a);
    else if (acc === "centregar") entregarCap(+a);
    else if (acc === "crepetir") { if (confirm("¿Repetir la lección? Se borrarán tus respuestas y tu nota de esta lección.")) { guardarLec(a, null); leccionCap(+a); } }
    else if (acc === "leccion") configurar();
    else if (acc === "sel") { cuerpo.querySelectorAll("[data-tema]:not(:disabled)").forEach(i => i.checked = a === "todo"); disponibles(); }
    else if (acc === "empezar") empezar();
    else if (acc === "entregar") entregar(false);
  });
  cuerpo.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset.hecho) marcarVisto(t.dataset.hecho, t.checked);
    else if (t.dataset.cap) { t.closest("details").querySelectorAll("[data-tema]:not(:disabled)").forEach(i => i.checked = t.checked); disponibles(); }
    else if (t.dataset.tema) disponibles();
  });
  $("aula-entregar").onclick = () => ugs && !ugs.fin ? ugEntregar(false) : entregar(false);
  window.addEventListener("beforeunload", e => { if ((lec && !lec.fin) || (ugs && !ugs.fin)) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- entrada desde la página principal ----------
  const dlg = $("dlg-codigo");
  async function probar(codigo) {
    $("codigo-si").disabled = true; $("codigo-error").hidden = true; $("codigo-si").textContent = "Abriendo…";
    const error = await abrirCon(codigo);
    $("codigo-si").disabled = false; $("codigo-si").textContent = "Entrar";
    if (error) { $("codigo-error").textContent = error; $("codigo-error").hidden = false; $("codigo").select(); return false; }
    if (dlg.open) dlg.close();
    window.SIM.ver("aula"); destino ? irUG(destino) : portada();
    return true;
  }
  let destino = null;
  $("form-codigo").addEventListener("submit", e => { e.preventDefault(); const c = $("codigo").value.trim(); if (c) probar(c); });
  $("codigo-no").onclick = () => dlg.close();
  window.AULA = {
    async entrar(dest) {
      destino = dest && dest.ug ? dest : null;
      if (LIBRO) { window.SIM.ver("aula"); destino ? irUG(destino) : portada(); return; }
      let previo = null; try { previo = sessionStorage.getItem(SES); } catch {}
      if (previo && await probar(previo)) return;
      $("codigo").value = ""; $("codigo-error").hidden = true; dlg.showModal(); $("codigo").focus();
    },
    /** true si se puede salir (no hay lección en curso o el usuario confirma). */
    salir() {
      if (((lec && !lec.fin) || (ugs && !ugs.fin)) && !confirm("¿Estás seguro de salir? Se perderán tus respuestas.")) return false;
      lec = null; ugs = null; clearInterval(tic); return true;
    },
  };
})();
