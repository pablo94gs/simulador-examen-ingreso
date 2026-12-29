/* Preparación ESPE (pedido de Pablo, 29-dic-2026): cada curso se arma con capítulos que ya existen en el aula, recortados a las
   secciones que pide el temario oficial SI-2026, más complementos propios (ug_espe*: lo que ningún curso tenía).
   f = curso de origen (mat, fis, ug_<materia>), cap = capítulo de origen, s = secciones que se usan (todas si falta), t = título.
   Si un origen todavía no está publicado, ese capítulo no aparece. */
window.ESPE_CURSOS = (() => {
  const LOG = { f: "mat", cap: 1, t: "Lógica y conjuntos", s: ["1.1", "1.2", "1.3", "1.4", "1.5", "1.8", "1.10", "1.11", "1.13", "1.14", "1.15"] };
  const REA = { f: "mat", cap: 2, t: "Números reales", s: ["2.2", "2.3", "2.4", "2.6", "2.7", "2.8", "2.9", "2.12", "2.13"] };
  const FUN = { f: "mat", cap: 3, t: "Funciones, exponenciales y logaritmos" };
  const TIPO = { f: "ug_espegalg", cap: 1, t: "Ejercicios tipo examen de Álgebra" };
  return {
    alg: { tit: "Álgebra", caps: [LOG, REA, FUN, TIPO] },
    algt: { tit: "Álgebra y trigonometría", caps: [LOG, REA, FUN, { f: "mat", cap: 4, t: "Trigonometría" },
      { f: "mat", cap: 7, s: ["7.7"], t: "Resolución de triángulos" }, TIPO] },
    geo: { tit: "Geometría analítica", caps: [{ f: "mat", cap: 10, t: "Rectas y cónicas" }] },
    fis: { tit: "Física", caps: [{ f: "fis", cap: 1, t: "Cantidades físicas" }, { f: "fis", cap: 2, t: "Vectores" },
      { f: "ug_especoord", cap: 1, t: "Sistemas de coordenadas" }, { f: "fis", cap: 3, t: "Cinemática en una dimensión" },
      { f: "fis", cap: 4, t: "Movimiento parabólico y circular" }, { f: "fis", cap: 5, t: "Dinámica de la partícula" },
      { f: "ug_fis", cap: 2, s: ["2.5"], t: "Momento de una fuerza" }, { f: "fis", cap: 6, t: "Trabajo y energía" },
      { f: "ug_fis", cap: 6, s: ["6.3"], t: "Potencia y rendimiento" }] },
    qui: { tit: "Química", caps: [{ f: "ug_qui", cap: 1, s: ["1.1", "1.2", "1.3"], t: "La materia" }, { f: "ug_qui", cap: 2, t: "Estructura atómica" },
      { f: "ug_qui", cap: 3, t: "Tabla periódica y enlace químico" }, { f: "ug_qui", cap: 4, t: "Nomenclatura inorgánica" },
      { f: "ug_qui", cap: 8, s: ["8.1", "8.2", "8.3"], t: "Leyes de los gases" },
      { f: "ug_qui", cap: 5, s: ["5.1", "5.2", "5.3"], t: "Reacciones químicas y balanceo" },
      { f: "ug_espepond", cap: 1, t: "Leyes ponderales" }, { f: "ug_qui", cap: 6, t: "Mol y estequiometría" }] },
    mb: { tit: "Matemática básica", caps: [{ f: "ug_espemb", cap: 1, t: "Aritmética, razones y proporciones" },
      { f: "mat", cap: 2, s: ["2.5"], t: "Divisibilidad: múltiplos, primos, MCD y mcm" },
      { f: "ug_mat", cap: 3, t: "Potencias, radicales y notación científica" },
      { f: "fis", cap: 1, s: ["1.8", "1.10", "1.11", "1.12", "1.13"], t: "Cifras significativas, redondeo y unidades" },
      { f: "ug_epnnum", cap: 1, s: ["1.2", "1.3"], t: "Problemas numéricos y operaciones" },
      { f: "ug_mat", cap: 12, s: ["12.1", "12.2", "12.3", "12.4"], t: "Sucesiones y progresiones" }] },
  };
})();
/* Grupos de carreras del temario (materias del examen de 90 minutos). */
window.ESPE_GRUPOS = {
  1: { n: "Ciencias Económicas y Administrativas", cursos: ["alg", "geo"], calc: "calculadora básica" },
  2: { n: "Ciencias Humanas y Servicios", cursos: ["mb"], calc: "sin calculadora" },
  3: { n: "Ciencias de la Vida y Medicina", cursos: ["algt", "qui"], calc: "calculadora básica" },
  4: { n: "Ingenierías y Carreras Técnicas", cursos: ["algt", "fis"], calc: "calculadora básica" },
  5: { n: "Tecnologías Superiores", cursos: ["alg", "mb"], calc: "sin calculadora" },
};
