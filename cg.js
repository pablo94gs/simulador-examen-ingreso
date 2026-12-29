/* Simulador de Conocimientos generales (pedido de Pablo, 9-dic-2026).
   100 preguntas en 1 hora: razonamiento abstracto, lenguaje y razonamiento lógico (banco en generales.js,
   generado por herramientas/generales.py). Al entregar: nota, rendimiento por área y tema, y la solución de cada pregunta.
   El simulacro en curso se guarda en localStorage: si se cierra la página, el reloj sigue y se puede continuar. */
/* Desde el 29-dic-2026 el mismo código sirve también para el simulador de la prueba de admisión EPN (50 preguntas, 60 min, 4 opciones,
   puntaje sobre 1000; banco en epn_banco.js): crear(C) arma un simulador con su vista (#vista-<p>, ids <p>-…), su banco y sus textos. */
(() => {
  "use strict";
  const crear = C => {
  const P = C.p, DUR = C.dur, LETRAS = C.letras, CLAVE = P + "_examen_v1", VISTAS = P + "_vistas_v1", HIST = P + "_historial_v1";
  const $ = id => document.getElementById(id.replace(/^cg-/, P + "-"));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
  const formulas = el => window.renderMathInElement?.(el, { throwOnError: false,
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }] });
  const cuerpo = () => $("cg-cuerpo");
  const banco = () => C.banco() || { areas: [], items: [] };
  const item = id => (banco()._mapa ||= new Map(banco().items.map(i => [i.id, i]))).get(id);
  const area = k => banco().areas.find(a => a.k === k);
  let ex = null, tic = null;

  // ---------- armado ----------
  const barajar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function armar() {
    const vistas = new Set(leer(VISTAS, [])), ids = [];
    for (const a of banco().areas) {
      const de = banco().items.filter(i => i.a === a.k);
      // reparto de dificultad 35 % fácil, 40 % media, 25 % difícil; se prefieren las preguntas que aún no salieron
      const meta = { 1: Math.round(a.c * .35), 3: Math.round(a.c * .25) }; meta[2] = a.c - meta[1] - meta[3];
      const elegidas = [];
      for (const d of [1, 2, 3]) {
        const pool = de.filter(i => i.d === d);
        elegidas.push(...[...barajar(pool.filter(i => !vistas.has(i.id))), ...barajar(pool.filter(i => vistas.has(i.id)))].slice(0, meta[d]));
      }
      if (elegidas.length < a.c) {                       // si a una dificultad le faltan preguntas, se completa con las otras
        const ya = new Set(elegidas.map(i => i.id));
        elegidas.push(...barajar(de.filter(i => !ya.has(i.id))).slice(0, a.c - elegidas.length));
      }
      // de fácil a difícil, sin dos preguntas seguidas del mismo tema cuando se puede
      const orden = [];
      for (const d of [1, 2, 3]) {
        const g = barajar(elegidas.filter(i => i.d === d));
        while (g.length) { const k = g.findIndex(i => i.t !== orden[orden.length - 1]?.t); orden.push(g.splice(k < 0 ? 0 : k, 1)[0]); }
      }
      ids.push(...orden.map(i => i.id));
    }
    return { ids, resp: {}, marc: {}, inicio: Date.now(), fin: null, actual: 0 };
  }
  const restante = () => DUR - (Date.now() - ex.inicio) / 1000;
  const N = () => ex.ids.length;

  // ---------- pantallas ----------
  function pintar(html) { cuerpo().innerHTML = html; formulas(cuerpo()); window.scrollTo(0, 0); }
  function barra(enExamen) {
    $("cg-reloj").hidden = $("cg-entregar").hidden = !enExamen;
  }
  function abrir() {
    window.SIM.ver(P); parar();
    ex = leer(CLAVE, null);
    if (ex && !ex.fin && restante() > 0) return examen();
    if (ex && !ex.fin) { ex.fin = ex.inicio + DUR * 1000; ex.porTiempo = true; cerrar(); return resultado(); }
    instrucciones();
  }
  function instrucciones() {
    barra(false); $("cg-tit").textContent = "Simulador de " + C.nombre;
    const A = banco().areas, h = leer(HIST, []), ultimo = leer(CLAVE, null);
    pintar(`<h2 class="titulo">${C.titulo}</h2>
      <div class="instrucciones"><ul>
        <li><b>${A.reduce((s, a) => s + a.c, 0)} preguntas</b> de opción múltiple (${LETRAS.length} opciones, una sola correcta): ${A.map(a => `${a.c} de ${esc(a.n.toLowerCase())}`).join(", ")}.</li>
        <li><b>Tienes ${C.durTxt}</b>. El reloj no se detiene; si cierras la página sigue corriendo y, al llegar a cero, el examen se entrega solo.</li>
        <li>En cada sección las preguntas van de las más fáciles a las más difíciles. Puedes saltar entre preguntas y marcar las que quieras revisar.</li>
        <li>${C.puntos}</li>
        <li>Al entregar verás tu nota, tu rendimiento por sección y por tema, y <b>la solución de cada pregunta</b>.</li>${C.extra || ""}</ul></div>
      <div class="fichas">${A.map(a => `<div class="ficha"><b>${banco().items.filter(i => i.a === a.k).length}</b><span>preguntas de ${esc(a.n.toLowerCase())} en el banco</span></div>`).join("")}</div>
      <div class="acciones"><button class="btn fuerte" data-cg="empezar" style="font-size:1.1rem;padding:14px 26px">Empezar el examen →</button>
        ${ultimo?.fin ? `<button class="btn" data-cg="ultimo">Ver mi último resultado</button>` : ""}<button class="btn" data-ir="inicio">Volver</button></div>
      ${h.length ? `<section class="seccion" style="margin-top:30px"><h3>Tus intentos</h3><div class="por-tema">${h.slice(0, 8).map(x =>
        `<div class="fila-tema"><span>${new Date(x.f).toLocaleDateString("es-EC", { day: "numeric", month: "short" })} · ${mmss(x.t)}</span><span class="pista"><i style="width:${x.a}%"></i></span><b>${C.escala === 100 ? x.a + "/100" : Math.round(x.a * C.escala / 100) + "/" + C.escala}</b></div>`).join("")}</div></section>` : ""}`);
  }
  function empezar() {
    if (!banco().items.length) { alert("El banco de preguntas todavía no está listo."); return; }
    ex = armar(); guardar(CLAVE, ex);
    const v = new Set(leer(VISTAS, [])); ex.ids.forEach(i => v.add(i));
    guardar(VISTAS, v.size >= banco().items.length * .9 ? [] : [...v]);   // cuando ya vio casi todo, empieza de nuevo
    examen();
  }

  // ---------- examen ----------
  const opsHtml = (p, i) => {
    const fig = p.o.every(o => o.trim().startsWith("<svg"));
    return `<div class="cg-ops${fig ? " fig" : ""}${LETRAS.length === 4 ? " cuatro" : ""}" role="radiogroup" aria-label="Tu respuesta">${p.o.map((o, k) => { const l = LETRAS[k];
      return `<button class="cg-op" role="radio" data-cgr="${l}" aria-checked="${ex.resp[i] === l}"><span class="l">${l.toLowerCase()})</span><span class="c">${o}</span></button>`; }).join("")}</div>`;
  };
  function examen() {
    barra(true); $("cg-tit").textContent = C.nombre;
    pintar(`<div class="examen cg"><section class="hoja" id="${P}-hoja"></section>
      <aside class="lado"><div class="panel"><h3>Preguntas</h3><div id="${P}-mapa"></div>
        <div class="leyenda"><span><i style="background:#DCE9F8;border:1px solid #9DBDE3"></i>Respondida</span><span><i style="background:var(--ambar);border-radius:50%"></i>Por revisar</span></div></div>
        <div class="panel"><h3>Avance</h3><div id="${P}-avance"></div></div></aside></div>`);
    $("cg-mapa").innerHTML = banco().areas.map(a => { const desde = ex.ids.findIndex(id => item(id).a === a.k);
      return desde < 0 ? "" : `<p class="cg-sec">${esc(a.n)}</p><div class="mapa">${ex.ids.map((id, k) => item(id).a !== a.k ? "" :
        `<button data-cgi="${k}" aria-label="Pregunta ${k + 1}">${k + 1}</button>`).join("")}</div>`; }).join("");
    pregunta(); reloj(); tic = setInterval(reloj, 500);
  }
  function pregunta() {
    const i = ex.actual, p = item(ex.ids[i]);
    $("cg-hoja").innerHTML = `<div class="cab-preg"><span class="num">Pregunta ${i + 1} de ${N()}</span><span class="tema">${esc(area(p.a).n)} · ${esc(p.t)}</span>
        <button class="btn marcar" data-cg="marcar" aria-pressed="${!!ex.marc[i]}">${ex.marc[i] ? "★ Marcada para revisar" : "Marcar para revisar"}</button></div>
      <div class="texto cg-enun">${p.e}</div>${opsHtml(p, i)}
      <div class="nav-preg"><button class="btn" data-cg="ant"${i === 0 ? " disabled" : ""}>← Anterior</button>
        <button class="btn fuerte" data-cg="sig">${i === N() - 1 ? "Revisar y entregar" : "Siguiente →"}</button></div>`;
    formulas($("cg-hoja")); estado();
  }
  function estado() {
    const hechas = Object.keys(ex.resp).length, marc = Object.keys(ex.marc).length;
    for (const b of $("cg-mapa").querySelectorAll("button")) { const k = +b.dataset.cgi;
      b.className = (ex.resp[k] ? "resp " : "") + (ex.marc[k] ? "marc " : "") + (k === ex.actual ? "act" : ""); }
    $("cg-avance").innerHTML = `<b>${hechas}</b> de ${N()} respondidas` + (marc ? `<br>${marc} por revisar` : "");
    $("cg-progreso").style.width = hechas / N() * 100 + "%";
  }
  function ir(i) { ex.actual = Math.max(0, Math.min(N() - 1, i)); guardar(CLAVE, ex); pregunta(); const y = $("cg-hoja").getBoundingClientRect().top + window.scrollY - 80; if (window.scrollY > y) window.scrollTo(0, y); }
  function reloj() {
    if (!ex || ex.fin) return parar();
    const r = restante();
    $("cg-reloj").textContent = mmss(r); $("cg-reloj").classList.toggle("poco", r <= 300);
    if (r <= 0) entregar(true);
  }
  const parar = () => { clearInterval(tic); tic = null; };
  function entregar(porTiempo) {
    if (!ex || ex.fin) return;
    if (!porTiempo) {
      const faltan = N() - Object.keys(ex.resp).length;
      if (!confirm((faltan ? `Te ${faltan === 1 ? "falta 1 pregunta" : `faltan ${faltan} preguntas`} por responder; cuentan como incorrectas. ` : "")
        + `Te quedan ${mmss(restante())}. ¿Entregar el examen? Ya no podrás cambiar tus respuestas.`)) return;
    }
    ex.fin = Math.min(Date.now(), ex.inicio + DUR * 1000); ex.porTiempo = !!porTiempo;
    cerrar(); resultado();
  }
  function cerrar() {
    parar(); guardar(CLAVE, ex);
    const ok = ex.ids.filter((id, i) => ex.resp[i] === item(id).r).length, h = leer(HIST, []);
    h.unshift({ f: ex.fin, a: Math.round(ok / N() * 100), t: Math.round((ex.fin - ex.inicio) / 1000) }); guardar(HIST, h.slice(0, 300));
  }

  // ---------- resultado ----------
  function resultado(soloMalas = false) {
    barra(false); $("cg-tit").textContent = "Resultado · " + C.nombre;
    const ps = ex.ids.map(item), est = ps.map((p, i) => !ex.resp[i] ? "nada" : ex.resp[i] === p.r ? "ok" : "mal");
    const ok = est.filter(e => e === "ok").length, mal = est.filter(e => e === "mal").length, nada = N() - ok - mal;
    const seg = Math.round((ex.fin - ex.inicio) / 1000), nota = Math.round(ok / N() * 100), pts = Math.round(ok / N() * C.escala);
    const fila = (t, a, n) => `<div class="fila-tema"><span>${esc(t)}</span><span class="pista"><i style="width:${a / n * 100}%"></i></span><b>${a}/${n}</b></div>`;
    const porArea = banco().areas.map(a => { const ks = ps.map((p, i) => i).filter(i => ps[i].a === a.k);
      const temas = {}; ks.forEach(i => { const t = (temas[ps[i].t] ||= [0, 0]); t[1]++; if (est[i] === "ok") t[0]++; });
      return ks.length ? `<h4 style="margin:14px 0 6px">${fila(a.n, ks.filter(i => est[i] === "ok").length, ks.length)}</h4>
        <div class="por-tema cg-temas">${Object.entries(temas).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).map(([t, [x, n]]) => fila(t, x, n)).join("")}</div>` : ""; }).join("");
    const rev = ps.map((p, i) => { if (soloMalas && est[i] === "ok") return ""; const e = est[i], tuya = ex.resp[i];
      const fig = p.o.every(o => o.trim().startsWith("<svg"));
      return `<article class="revision ${e}" id="${P}rev-${i + 1}"><header><span class="num">${i + 1}</span>
          <span class="sello">${e === "ok" ? "✓ Correcta" : e === "mal" ? "✗ Incorrecta" : "— En blanco"}</span>
          <span>${e === "mal" ? `Marcaste <b>${tuya.toLowerCase()})</b> · ` : ""}Respuesta correcta: <b>${p.r.toLowerCase()})</b></span>
          <span class="tema" style="margin-left:auto">${esc(area(p.a).n)} · ${esc(p.t)}</span></header>
        <div class="cuerpo"><div class="texto cg-enun">${p.e}</div>
          <div class="cg-ops${fig ? " fig" : ""}${LETRAS.length === 4 ? " cuatro" : ""} revisada">${p.o.map((o, k) => { const l = LETRAS[k];
            return `<div class="cg-op${l === p.r ? " correcta" : l === tuya ? " tuya-mal" : ""}"><span class="l">${l.toLowerCase()})</span><span class="c">${o}</span></div>`; }).join("")}</div>
          <div class="sol-lec"><h4>Solución</h4><div class="texto">${p.s}</div></div></div></article>`; }).join("");
    pintar(`<section class="nota"><div class="grande"><span>${pts}</span><small>/${C.escala}</small></div>
        <div><h2>${C.nombre}</h2><p>${ok} de ${N()} respuestas correctas${ex.porTiempo ? " · se entregó al terminarse el tiempo" : ""}</p>
        <p>${nota >= 85 ? "Excelente resultado. Mantén el ritmo con otro simulacro." : nota >= 65 ? "Buen trabajo. Repasa las que fallaste y vuelve a intentarlo."
          : nota >= 40 ? "Vas por buen camino. Lee las soluciones y refuerza los temas más flojos." : "Lee con calma las soluciones: cada error de hoy es un punto ganado en el examen."}</p></div></section>
      <div class="fichas">${[[ok, "correctas"], [mal, "incorrectas"], [nada, "en blanco"], [mmss(seg), "tiempo usado"]].map(([v, t]) => `<div class="ficha"><b>${v}</b><span>${t}</span></div>`).join("")}</div>
      <h3 style="margin-bottom:4px">Rendimiento por sección y tema</h3><p class="origen" style="margin:0 0 6px">Primero los temas en los que más fallaste.</p>${porArea}
      <h3 style="margin:26px 0 12px">Clave de respuestas</h3>
      <div class="clave">${ps.map((p, i) => `<a class="${est[i]}" href="#${P}rev-${i + 1}"><b>${i + 1}. ${p.r.toLowerCase()})</b>${est[i] === "ok" ? "✓ correcta" : est[i] === "mal" ? "✗ marcaste " + ex.resp[i].toLowerCase() + ")" : "— en blanco"}</a>`).join("")}</div>
      <div class="acciones"><button class="btn fuerte" data-cg="empezar">Hacer otro simulacro</button>
        ${ok < N() ? `<button class="btn" data-cg="${soloMalas ? "todas" : "malas"}">${soloMalas ? "Ver todas las preguntas" : "Ver solo las que fallé"}</button>` : ""}
        <button class="btn" data-ir="inicio">Volver al inicio</button></div>
      <h3 style="margin-bottom:12px">Solucionario pregunta por pregunta</h3>${rev}`);
    window.scrollTo(0, 0);
  }

  // ---------- eventos ----------
  document.addEventListener("click", e => {
    if (!e.target.closest("#vista-" + P)) return;
    const r = e.target.closest("[data-cgr]");
    if (r && ex && !ex.fin) { const i = ex.actual, l = r.dataset.cgr; if (ex.resp[i] === l) delete ex.resp[i]; else ex.resp[i] = l; guardar(CLAVE, ex);
      for (const b of $("cg-hoja").querySelectorAll("[data-cgr]")) b.setAttribute("aria-checked", String(ex.resp[i] === b.dataset.cgr)); estado(); return; }
    const m = e.target.closest("[data-cgi]"); if (m) return ir(+m.dataset.cgi);
    const b = e.target.closest("[data-cg]"); if (!b) return;
    const a = b.dataset.cg;
    if (a === "empezar") empezar();
    else if (a === "ultimo") { ex = leer(CLAVE, null); resultado(); }
    else if (a === "malas" || a === "todas") resultado(a === "malas");
    else if (a === "ant") ir(ex.actual - 1);
    else if (a === "sig") ex.actual === N() - 1 ? entregar(false) : ir(ex.actual + 1);
    else if (a === "marcar") { const i = ex.actual; if (ex.marc[i]) delete ex.marc[i]; else ex.marc[i] = 1; guardar(CLAVE, ex); pregunta(); }
  });
  $("cg-entregar").onclick = () => entregar(false);
  $("cg-salir").onclick = () => {
    if (ex && !ex.fin && !confirm(`¿Salir del examen? El reloj sigue corriendo: puedes volver a entrar desde «${C.nombre}» y continuar donde quedaste.`)) return;
    parar(); window.SIM.inicio();
  };
  return { abrir };
  };
  window.CGSIM = crear({ p: "cg", dur: 60 * 60, durTxt: "1 hora</b> (unos 36 segundos por pregunta)<b>", letras: "ABCDE", escala: 100, banco: () => window.CG,
    nombre: "Conocimientos generales", titulo: "Simulador de examen de Conocimientos generales",
    puntos: "Cada respuesta correcta vale 1 punto; las que dejes en blanco cuentan como incorrectas." });
  // Prueba de admisión EPN (guía de estudio 2026-A): 20 matemática, 15 espacial, 15 verbal en 60 min; las incorrectas no restan; máximo 1000 puntos.
  window.EPNSIM = crear({ p: "epn", dur: 60 * 60, durTxt: "60 minutos</b> (poco más de 1 minuto por pregunta)<b>", letras: "ABCD", escala: 1000, banco: () => window.EPN,
    nombre: "Prueba de admisión EPN", titulo: "Simulador de la prueba de admisión de la EPN",
    puntos: "Cada respuesta correcta vale 20 puntos (máximo 1000). <b>Las incorrectas no restan</b>: nunca dejes una pregunta en blanco.",
    extra: "<li>Igual que en la prueba real: aptitud matemática (razonamiento lógico y numérico, operaciones aritméticas y algebraicas, geometría plana), aptitud espacial (analogías y rotación de figuras, secuencias, dominós, término excluido, vistas) y aptitud verbal (sinónimos, antónimos, analogías, lectura comprensiva y completamiento de oraciones).</li>" });
})();
