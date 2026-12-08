/* Universidades, bloques de conocimiento y carreras de la página principal.
   Carreras de la Universidad de Guayaquil: las de las portadas de sus 6 guías de estudio (bloques de conocimiento).
   Carreras de ESPOL: las de su página oficial «Programa Curricular 2P 2026» (revisada el 8-dic-2026), con las
   materias del examen de cada una en «me» (fis Física, mat Matemáticas, qui Química, matb Matemática básica,
   arte Ciencia para arte).
   u: universidades que la ofrecen · b: bloque de la UG · p: perfil de intereses para el test de orientación
   (R realista, I investigador, A artístico, S social, E emprendedor, C convencional; la primera letra pesa más).
   Si un estudiante elige las dos universidades, solo ve las carreras que tienen las dos. */
window.UNIVERSIDADES = {
  espol: { corto: "ESPOL", nombre: "Escuela Superior Politécnica del Litoral", logo: "img/logos/espol.png", color: "#002F6C" },
  ug: { corto: "UG", nombre: "Universidad de Guayaquil (Estatal)", logo: "img/logos/ug.png", color: "#1C4F9C" },
};

/* Bloques de conocimiento de la UG: materias del examen en el orden de su guía. */
window.UG_BLOQUES = {
  1: { nombre: "Ciencia, Tecnología e Ingeniería", materias: ["fis", "len", "mat"] },
  2: { nombre: "Ciencias de la Bioindustria y Recursos Naturales", materias: ["mat", "len", "qui"] },
  3: { nombre: "Diseño y Creatividad", materias: ["mat", "len", "exp"] },
  4: { nombre: "Ciencias Sociales, Educación y Cultura", materias: ["len", "soc", "mat4"] },
  5: { nombre: "Negocios y Economía Global", materias: ["mat", "len", "emp"] },
  6: { nombre: "Ciencias de la Salud Humana", materias: ["qui", "mat", "bio"] },
};
window.UG_MATERIAS = {
  fis: "Física", mat: "Matemáticas", mat4: "Fundamentos de Matemáticas", len: "Lenguaje", qui: "Química",
  bio: "Biología", exp: "Expresión visual", soc: "Sociedad y cultura", emp: "Emprendimiento y gestión",
};

window.CARRERAS = [
  // ---------- en las dos universidades ----------
  { id: "civil", n: "Ingeniería Civil", u: ["espol", "ug"], b: 1, p: "RIC", me: ["mat", "fis"] },
  { id: "industrial", n: "Ingeniería Industrial", u: ["espol", "ug"], b: 1, p: "ECR", me: ["mat", "fis"] },
  { id: "mecatronica", n: "Mecatrónica", u: ["espol", "ug"], b: 1, p: "RIA", me: ["mat", "fis"] },
  { id: "telematica", n: "Telemática", u: ["espol", "ug"], b: 1, p: "IRC", me: ["mat", "fis"] },
  { id: "datos", n: "Ciencia de Datos e Inteligencia Artificial", u: ["espol", "ug"], b: 1, p: "ICR", me: ["mat"] },
  { id: "quimica", n: "Ingeniería Química", u: ["espol", "ug"], b: 2, p: "IRC", me: ["mat", "fis", "qui"] },
  { id: "alimentos", n: "Alimentos", u: ["espol", "ug"], b: 2, p: "IRS", me: ["mat", "fis"] },
  { id: "biologia", n: "Biología", u: ["espol", "ug"], b: 2, p: "IRS", me: ["mat"] },
  { id: "geologia", n: "Geología", u: ["espol", "ug"], b: 2, p: "RIC", me: ["mat", "fis"] },
  { id: "grafico", n: "Diseño Gráfico", u: ["espol", "ug"], b: 3, p: "AEC", me: ["arte"] },
  { id: "economia", n: "Economía", u: ["espol", "ug"], b: 5, p: "ICE", me: ["mat"] },
  { id: "administracion", n: "Administración de Empresas", u: ["espol", "ug"], b: 5, p: "ECS", me: ["mat"] },
  { id: "auditoria", n: "Contabilidad y Auditoría", u: ["ug"], b: 5, p: "CEI" },
  { id: "turismo", n: "Turismo", u: ["espol", "ug"], b: 5, p: "SEA", me: ["matb"] },
  { id: "negocios", n: "Negocios Internacionales", u: ["ug"], b: 5, p: "ESC" },
  { id: "nutricion", n: "Nutrición y Dietética", u: ["espol", "ug"], b: 6, p: "SIR", me: ["matb", "qui"] },
  // ---------- solo Universidad de Guayaquil ----------
  { id: "arquitectura", n: "Arquitectura", u: ["ug"], b: 1, p: "ARI" },
  { id: "sistemas", n: "Sistemas de Información", u: ["ug"], b: 1, p: "ICE" },
  { id: "software", n: "Software", u: ["ug"], b: 1, p: "IRC" },
  { id: "ti", n: "Tecnologías de la Información", u: ["ug"], b: 1, p: "IRC" },
  { id: "agronomia", n: "Agronomía", u: ["ug"], b: 2, p: "RIS" },
  { id: "agropecuaria", n: "Agropecuaria", u: ["ug"], b: 2, p: "REI" },
  { id: "ambiental", n: "Ingeniería Ambiental", u: ["ug"], b: 2, p: "IRS" },
  { id: "produccion", n: "Ingeniería de la Producción", u: ["ug"], b: 2, p: "REC" },
  { id: "veterinaria", n: "Medicina Veterinaria", u: ["ug"], b: 2, p: "IRS" },
  { id: "interiores", n: "Diseño de Interiores", u: ["ug"], b: 3, p: "ARE" },
  { id: "multimedia", n: "Multimedia y Producción Audiovisual", u: ["ug"], b: 3, p: "AER" },
  { id: "politicas", n: "Ciencias Políticas", u: ["ug"], b: 4, p: "ESI" },
  { id: "comunicacion", n: "Comunicación", u: ["ug"], b: 4, p: "ASE" },
  { id: "derecho", n: "Derecho", u: ["ug"], b: 4, p: "ESI" },
  { id: "edbasica", n: "Educación Básica", u: ["ug"], b: 4, p: "SAC" },
  { id: "edinicial", n: "Educación Inicial", u: ["ug"], b: 4, p: "SAR" },
  { id: "gastronomia", n: "Gastronomía", u: ["ug"], b: 4, p: "ARE" },
  { id: "psicoeducativa", n: "Psicología Educativa", u: ["ug"], b: 4, p: "SIA" },
  { id: "publicidad", n: "Publicidad", u: ["ug"], b: 4, p: "AES" },
  { id: "sociologia", n: "Sociología", u: ["ug"], b: 4, p: "ISA" },
  { id: "pedinformatica", n: "Pedagogía de la Informática", u: ["ug"], b: 4, p: "SIC" },
  { id: "pedlengua", n: "Pedagogía de la Lengua y la Literatura", u: ["ug"], b: 4, p: "SAI" },
  { id: "pedquimica", n: "Pedagogía de la Química y Biología", u: ["ug"], b: 4, p: "SIR" },
  { id: "pedartes", n: "Pedagogía de las Artes y las Humanidades", u: ["ug"], b: 4, p: "ASI" },
  { id: "pedmatematicas", n: "Pedagogía de las Matemáticas y la Física", u: ["ug"], b: 4, p: "SIC" },
  { id: "pedidiomas", n: "Pedagogía de los Idiomas Nacionales y Extranjeros", u: ["ug"], b: 4, p: "SAE" },
  { id: "peddeporte", n: "Pedagogía de la Actividad Física y Deporte", u: ["ug"], b: 4, p: "SRE" },
  { id: "pedfilosofia", n: "Pedagogía de la Filosofía", u: ["ug"], b: 4, p: "SIA" },
  { id: "pedhistoria", n: "Pedagogía de la Historia y las Ciencias Sociales", u: ["ug"], b: 4, p: "SIA" },
  { id: "deportivo", n: "Entrenamiento Deportivo", u: ["ug"], b: 4, p: "RSE" },
  { id: "comercioexterior", n: "Comercio Exterior", u: ["ug"], b: 5, p: "ECS" },
  { id: "econinternacional", n: "Economía Internacional", u: ["ug"], b: 5, p: "IEC" },
  { id: "finanzas", n: "Finanzas", u: ["ug"], b: 5, p: "CEI" },
  { id: "gestioninfo", n: "Gestión de la Información Gerencial", u: ["ug"], b: 5, p: "CEI" },
  { id: "mercadotecnia", n: "Mercadotecnia", u: ["ug"], b: 5, p: "EAS" },
  { id: "farmacia", n: "Bioquímica y Farmacia", u: ["ug"], b: 6, p: "ICR" },
  { id: "enfermeria", n: "Enfermería", u: ["ug"], b: 6, p: "SRI" },
  { id: "fonoaudiologia", n: "Fonoaudiología", u: ["ug"], b: 6, p: "SIA" },
  { id: "medicina", n: "Medicina", u: ["ug"], b: 6, p: "ISR" },
  { id: "obstetricia", n: "Obstetricia", u: ["ug"], b: 6, p: "SIR" },
  { id: "odontologia", n: "Odontología", u: ["ug"], b: 6, p: "IRS" },
  { id: "psicologia", n: "Psicología", u: ["ug"], b: 6, p: "SIA" },
  { id: "ocupacional", n: "Terapia Ocupacional", u: ["ug"], b: 6, p: "SRA" },
  { id: "respiratoria", n: "Terapia Respiratoria", u: ["ug"], b: 6, p: "SRI" },
  // ---------- solo ESPOL ----------
  { id: "computacion", n: "Computación", u: ["espol"], p: "IRC", me: ["mat", "fis"] },
  { id: "telecom", n: "Telecomunicaciones", u: ["espol"], p: "RIC", me: ["mat", "fis"] },
  { id: "electricidad", n: "Electricidad", u: ["espol"], p: "RIC", me: ["mat", "fis"] },
  { id: "electronica", n: "Electrónica y Automatización", u: ["espol"], p: "RIC", me: ["mat", "fis"] },
  { id: "mecanica", n: "Ingeniería Mecánica", u: ["espol"], p: "RIC", me: ["mat", "fis"] },
  { id: "materiales", n: "Ingeniería en Materiales", u: ["espol"], p: "IRC", me: ["mat", "fis"] },
  { id: "naval", n: "Ingeniería Naval", u: ["espol"], p: "RIC", me: ["mat", "fis"] },
  { id: "petroleos", n: "Petróleos", u: ["espol"], p: "RIE", me: ["mat", "fis"] },
  { id: "minas", n: "Minas", u: ["espol"], p: "RIC", me: ["mat", "fis"] },
  { id: "logistica", n: "Logística y Transporte", u: ["espol"], p: "CER", me: ["mat", "fis"] },
  { id: "matematica", n: "Matemática", u: ["espol"], p: "ICA", me: ["mat", "fis"] },
  { id: "estadistica", n: "Estadística", u: ["espol"], p: "ICE", me: ["mat"] },
  { id: "oceanografia", n: "Oceanografía", u: ["espol"], p: "IRS", me: ["mat", "fis"] },
  { id: "acuicultura", n: "Acuicultura", u: ["espol"], p: "RIE", me: ["mat", "fis"] },
  { id: "agricola", n: "Ingeniería Agrícola y Biológica", u: ["espol"], p: "RIS", me: ["mat"] },
  { id: "productos", n: "Diseño de Productos", u: ["espol"], p: "ARE", me: ["arte"] },
  { id: "audiovisual", n: "Producción para Medios de Comunicación", u: ["espol"], p: "AES", me: ["arte"] },
  { id: "arqueologia", n: "Arqueología", u: ["espol"], p: "IAR", me: ["matb"] },
  { id: "auditoriaespol", n: "Auditoría y Control de Gestión", u: ["espol"], p: "CEI", me: ["mat"] },
  { id: "animacion", n: "Animación Digital y Videojuegos", u: ["espol"], p: "AIR", me: ["arte"] },
];

/* Áreas para agrupar el menú de carreras. */
window.AREAS = {
  1: "Ciencia, tecnología e ingeniería", 2: "Bioindustria y recursos naturales", 3: "Diseño y creatividad",
  4: "Ciencias sociales, educación y cultura", 5: "Negocios y economía", 6: "Salud",
};
window.ESPOL_MATERIAS = {
  mat: { n: "Matemáticas", pdf: "https://www.espol.edu.ec/es/admision/sites/default/files/2024-05/programa_matematicas.pdf" },
  fis: { n: "Física", pdf: "https://www.espol.edu.ec/es/admision/sites/default/files/2024-05/programa_fisica.pdf" },
  qui: { n: "Química", pdf: "https://www.espol.edu.ec/es/admision/sites/default/files/2024-05/programa_quimica.pdf" },
  matb: { n: "Matemática básica", pdf: "https://www.espol.edu.ec/es/admision/sites/default/files/2024-05/programa_mat_basica.pdf" },
  arte: { n: "Ciencia para arte", pdf: "https://www.espol.edu.ec/es/admision/sites/default/files/2024-05/programa_ciencia_para_arte.pdf" },
};
window.AREA_ESPOL = {
  computacion: 1, telecom: 1, electricidad: 1, electronica: 1, mecanica: 1, materiales: 1, naval: 1, petroleos: 1, minas: 1, logistica: 5,
  matematica: 1, estadistica: 1, oceanografia: 2, acuicultura: 2, agricola: 2, productos: 3, audiovisual: 3, arqueologia: 4, auditoriaespol: 5, animacion: 3,
};
