/* Calificaciones del estudiante: por capítulo (tarea y lección) de los cursos de Matemáticas y Física, simuladores y promedios.
   Lee lo que guardan el aula (aula.js), los simuladores (index.html) y Conocimientos generales (cg.js) en este dispositivo. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MATERIAS = [
    { k: "mat", n: "Matemáticas", curso: "Fundamentos de Matemáticas", sim: "matematicas", lec: "curso_lecciones_v2", tar: "curso_tarea_v1_15",
      caps: ["Lógica y Conjuntos", "Números Reales", "Funciones de una Variable Real", "Trigonometría", "Matrices y Sistemas de Ecuaciones e Inecuaciones", "Números Complejos", "Geometría Plana", "Geometría del Espacio", "Vectores en el Espacio", "Geometría Analítica", "Estadística y Probabilidades"] },
    { k: "fis", n: "Física", curso: "Física", sim: "fisica", lec: "fis_curso_lecciones_v1", tar: "fis_curso_tarea_v1_15",
      caps: ["Sistema de Unidades", "Vectores", "Cinemática en una Dimensión", "Cinemática en dos dimensiones", "Dinámica de la Partícula", "Trabajo y Energía", "Temperatura y Calor"] },
  ];
  for (const [m, c] of Object.entries(window.UG_CURSOS || {}))
    MATERIAS.push({ k: "ug_" + m, ug: m, n: `${c.tit} · ${m.startsWith("epn") ? "EPN" : "Universidad de Guayaquil"}`, curso: c.tit, lec: `ugc_${m}_curso_lecciones_v1`, tar: `ugc_${m}_curso_tarea_v1_15`, caps: c.caps });
  // Preparación ESPE: cursos compuestos (espe_cursos.js); sus complementos (ug_espe*) no salen sueltos.
  for (const [k, c] of Object.entries(window.ESPE_CURSOS || {}))
    MATERIAS.push({ k: "espe_" + k, espe: k, n: `${c.tit} · ${{ espoch: "ESPOCH", ug: "Universidad de Guayaquil", uce: "UCE" }[c.u] || "ESPE"}`, curso: c.tit, lec: `espe_${k}_curso_lecciones_v1`, tar: `espe_${k}_curso_tarea_v1_15`, caps: c.caps.map(x => x.t) });
  // Las materias de la UG salen si el estudiante ya entró al curso o si son del examen de alguna carrera que eligió.
  const visible = m => { if (m.espe) { const e = leer("aula_eleccion_v2", {});
      const C = window.ESPE_CURSOS[m.espe];
      if (C.u === "espoch" || C.u === "uce") return (e.u || []).includes(C.u);
      if (C.u === "ug") return !!leer("curso_avance_v1", {})[m.k] || (e.u || []).includes("ug") && (window.CARRERAS || []).some(c => (e.c || []).includes(c.id) && window.UG_BLOQUES[c.b]?.materias.includes(C.ug));
      return (e.u || []).includes("espe") && (window.CARRERAS || []).some(c => (e.c || []).includes(c.id) && (window.ESPE_GRUPOS?.[c.grupo?.espe]?.cursos || []).includes(m.espe)); }
    if (!m.ug) return true; if (m.ug.startsWith("espe") || m.ug.startsWith("uce")) return false; if (leer("curso_avance_v1", {})[m.k]) return true;
    if (window.ESPE_CURSOS?.["u" + m.ug]?.u === "ug") return false;   // Matemáticas, Fundamentos y Física de la UG ahora son cursos compuestos (con videos)
    const e = leer("aula_eleccion_v2", {}); if (m.ug.startsWith("epn")) return (e.u || []).includes("epn"); return (e.u || []).includes("ug") && (window.CARRERAS || []).some(c => (e.c || []).includes(c.id) && window.UG_BLOQUES[c.b]?.materias.includes(m.ug)); };
  const media = l => { l = l.filter(x => x !== null && x !== undefined); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };
  const num = x => x === null ? "—" : String(Math.round(x * 10) / 10).replace(".", ",");
  const color = x => x === null ? "" : x >= 70 ? "n-bien" : x >= 50 ? "n-medio" : "n-mal";
  const celda = x => `<td class="${color(x)}">${num(x)}</td>`;
  const fecha = f => f ? new Date(f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "—";
  const tiempo = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min` : s >= 60 ? `${Math.round(s / 60)} min` : s ? "menos de 1 min" : "—";

  function datos(m) {
    const L = leer(m.lec, {}), T = leer(m.tar, {}), A = leer("curso_avance_v1", {})[m.k] || {};
    const caps = m.caps.map((t, i) => { const n = i + 1, l = L[n], ta = T[n];
      const tarea = ta?.fin ? ta.nota : null, lec = l?.fin && l.nota !== undefined ? l.nota : null;
      return { n, t, tarea, lec, pend: lec !== null ? l.pend || 0 : 0, prom: media([tarea, lec]), av: A[n] || null,
        prevT: ta?.prev || [], prevL: l?.prev || [], fT: ta?.fin ? ta.fin : null, fL: l?.fin || null }; });
    const sims = leer("simulador_historial_v1", []).filter(x => x.m === m.sim).map(x => ({ f: x.f, nota: x.a * 5, det: `${x.a} de 20`, t: x.t }));
    const curso = media(caps.map(c => c.prom)), sim = media(sims.map(s => s.nota));
    return { ...m, caps, sims, pc: curso, ps: sim, pg: media([curso, sim]) };
  }
  function tablaSim(sims) {
    return sims.length ? `<div class="desliza-t"><table class="intentos notas-t"><thead><tr><th>Fecha</th><th>Aciertos</th><th>Calificación</th><th>Tiempo usado</th></tr></thead><tbody>${sims.map(s =>
      `<tr><td>${fecha(s.f)}</td><td>${s.det}</td>${celda(s.nota)}<td>${tiempo(s.t)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="origen" style="margin:0">Todavía no has entregado ningún simulacro.</p>`;
  }
  function materia(d) {
    const filas = d.caps.map(c => { const intentos = (c.fT ? 1 : 0) + c.prevT.length + (c.fL ? 1 : 0) + c.prevL.length, a = c.av;
      const antes = [...c.prevT.map(x => `Tarea ${fecha(x.f)}: ${num(x.nota)}`), ...c.prevL.map(x => `Lección ${fecha(x.f)}: ${num(x.nota)}`)];
      return `<tr><td class="cap"><b>${c.n}.</b> ${esc(c.t)}${antes.length ? `<small>Intentos anteriores · ${antes.join(" · ")}</small>` : ""}${c.pend ? `<small>Lección: faltan ${c.pend} ejercicios de cuaderno por comparar</small>` : ""}</td>
        <td>${a && a.te ? `${a.e} de ${a.te}` : "—"}</td><td>${a ? tiempo(a.s) : "—"}</td><td>${a && a.pr ? `${a.ok} de ${a.pr}` : "—"}</td>${celda(c.tarea)}${celda(c.lec)}${celda(c.prom)}</tr>`; }).join("");
    return `<section class="seccion notas-m"><h3>${d.n}</h3>
      <div class="fichas notas-f"><div class="ficha"><b class="${color(d.pc)}">${num(d.pc)}</b><span>promedio del curso</span></div>${d.sim ? `<div class="ficha"><b class="${color(d.ps)}">${num(d.ps)}</b><span>promedio de simuladores (${d.sims.length})</span></div>
        <div class="ficha"><b class="${color(d.pg)}">${num(d.pg)}</b><span>promedio general de ${d.n}</span></div>` : ""}</div>
      <h4>Curso de ${esc(d.curso)}</h4>
      <div class="desliza-t"><table class="intentos notas-t"><thead><tr><th>Capítulo</th><th>Ejercicios estudiados</th><th>Tiempo de estudio</th><th>Aciertos al practicar</th><th>Tarea</th><th>Lección</th><th>Promedio</th></tr></thead>
        <tbody>${filas}</tbody><tfoot><tr><td colspan="4">Promedio del curso</td>${celda(media(d.caps.map(c => c.tarea)))}${celda(media(d.caps.map(c => c.lec)))}${celda(d.pc)}</tr></tfoot></table></div>
      ${d.sim ? `<h4>Simuladores de examen de ${d.n}</h4>${tablaSim(d.sims)}` : ""}</section>`;
  }
  function pintar() {
    const ds = MATERIAS.filter(visible).map(datos), cg = leer("cg_historial_v1", []).map(x => ({ f: x.f, nota: x.a, det: `${x.a} de 100`, t: x.t })), pcg = media(cg.map(x => x.nota));
    const epn = leer("epn_historial_v1", []).map(x => ({ f: x.f, nota: x.a, det: `${Math.round(x.a * 10)} de 1000`, t: x.t })), pepn = media(epn.map(x => x.nota));
    $("notas-cuerpo").innerHTML = `<div class="notas-cab"><div><h2 class="titulo" style="margin-bottom:6px">Calificaciones</h2>
        <p class="origen" style="margin:0">Todas las notas son sobre 100. Al ${fecha(Date.now())}.</p></div>
        <div class="acciones" style="margin:0"><button class="btn fuerte" id="notas-imprimir">Imprimir o guardar en PDF</button></div></div>
      <label class="campo notas-nombre">Nombre del estudiante<input type="text" id="notas-nombre" maxlength="80" placeholder="Escribe tu nombre y apellido" value="${esc(leer("estudiante_v1", ""))}"></label>
      ${ds.map(materia).join("")}
      <section class="seccion notas-m"><h3>Conocimientos generales</h3><div class="fichas notas-f"><div class="ficha"><b class="${color(pcg)}">${num(pcg)}</b><span>promedio de simuladores (${cg.length})</span></div></div>${tablaSim(cg)}</section>
      ${epn.length ? `<section class="seccion notas-m"><h3>Prueba de admisión EPN</h3><div class="fichas notas-f"><div class="ficha"><b class="${color(pepn)}">${num(pepn)}</b><span>promedio de simuladores sobre 100 (${epn.length})</span></div></div>${tablaSim(epn)}</section>` : ""}
      <section class="notas-ley"><b>Cómo se calcula.</b> El promedio de cada capítulo sale de la tarea y la lección que ya entregaste. El promedio del curso es el de los capítulos que tienen nota.
        El promedio general de la materia une a partes iguales el del curso y el de los simuladores. Lo que aún no has rendido no baja tu promedio. Si repites una tarea o lección, cuenta la última nota.
        Las calificaciones se guardan solo en este dispositivo y navegador: para entregarlas a tu profesor, usa «Imprimir o guardar en PDF».</section>`;
    $("notas-nombre").oninput = e => { try { localStorage.setItem("estudiante_v1", JSON.stringify(e.target.value.trim())); } catch {} };
    $("notas-imprimir").onclick = () => window.print();
  }
  window.NOTAS = { abrir() { if (window.AULA && !window.AULA.salir()) return; pintar(); window.SIM.ver("notas"); } };
})();
