/* Universidades, bloques de conocimiento y carreras de la página principal.
   Carreras de la Universidad de Guayaquil: las de las portadas de sus 6 guías de estudio (bloques de conocimiento).
   Carreras de ESPOL: lista general, por verificar con la oferta oficial.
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
  { id: "civil", n: "Ingeniería Civil", u: ["espol", "ug"], b: 1, p: "RIC" },
  { id: "industrial", n: "Ingeniería Industrial", u: ["espol", "ug"], b: 1, p: "ECR" },
  { id: "mecatronica", n: "Mecatrónica", u: ["espol", "ug"], b: 1, p: "RIA" },
  { id: "telematica", n: "Telemática", u: ["espol", "ug"], b: 1, p: "IRC" },
  { id: "datos", n: "Ciencia de Datos e Inteligencia Artificial", u: ["espol", "ug"], b: 1, p: "ICR" },
  { id: "quimica", n: "Ingeniería Química", u: ["espol", "ug"], b: 2, p: "IRC" },
  { id: "alimentos", n: "Alimentos", u: ["espol", "ug"], b: 2, p: "IRS" },
  { id: "biologia", n: "Biología", u: ["espol", "ug"], b: 2, p: "IRS" },
  { id: "geologia", n: "Geología", u: ["espol", "ug"], b: 2, p: "RIC" },
  { id: "grafico", n: "Diseño Gráfico", u: ["espol", "ug"], b: 3, p: "AEC" },
  { id: "economia", n: "Economía", u: ["espol", "ug"], b: 5, p: "ICE" },
  { id: "administracion", n: "Administración de Empresas", u: ["espol", "ug"], b: 5, p: "ECS" },
  { id: "auditoria", n: "Contabilidad y Auditoría", u: ["espol", "ug"], b: 5, p: "CEI" },
  { id: "turismo", n: "Turismo", u: ["espol", "ug"], b: 5, p: "SEA" },
  { id: "negocios", n: "Negocios Internacionales", u: ["espol", "ug"], b: 5, p: "ESC" },
  { id: "nutricion", n: "Nutrición y Dietética", u: ["espol", "ug"], b: 6, p: "SIR" },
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
  { id: "computacion", n: "Computación", u: ["espol"], p: "IRC" },
  { id: "telecom", n: "Telecomunicaciones", u: ["espol"], p: "RIC" },
  { id: "electricidad", n: "Electricidad", u: ["espol"], p: "RIC" },
  { id: "electronica", n: "Electrónica y Automatización", u: ["espol"], p: "RIC" },
  { id: "mecanica", n: "Ingeniería Mecánica", u: ["espol"], p: "RIC" },
  { id: "materiales", n: "Ingeniería en Materiales", u: ["espol"], p: "IRC" },
  { id: "naval", n: "Ingeniería Naval", u: ["espol"], p: "RIC" },
  { id: "petroleos", n: "Petróleos", u: ["espol"], p: "RIE" },
  { id: "minas", n: "Minas", u: ["espol"], p: "RIC" },
  { id: "logistica", n: "Logística y Transporte", u: ["espol"], p: "CER" },
  { id: "matematica", n: "Matemática", u: ["espol"], p: "ICA" },
  { id: "estadistica", n: "Estadística", u: ["espol"], p: "ICE" },
  { id: "oceanografia", n: "Oceanografía", u: ["espol"], p: "IRS" },
  { id: "acuicultura", n: "Acuicultura", u: ["espol"], p: "RIE" },
  { id: "agricola", n: "Ingeniería Agrícola y Biológica", u: ["espol"], p: "RIS" },
  { id: "productos", n: "Diseño de Productos", u: ["espol"], p: "ARE" },
  { id: "audiovisual", n: "Producción para Medios de Comunicación", u: ["espol"], p: "AES" },
  { id: "arqueologia", n: "Arqueología", u: ["espol"], p: "IAR" },
];

/* Áreas para agrupar el menú de carreras. */
window.AREAS = {
  1: "Ciencia, tecnología e ingeniería", 2: "Bioindustria y recursos naturales", 3: "Diseño y creatividad",
  4: "Ciencias sociales, educación y cultura", 5: "Negocios y economía", 6: "Salud",
};
window.AREA_ESPOL = {
  computacion: 1, telecom: 1, electricidad: 1, electronica: 1, mecanica: 1, materiales: 1, naval: 1, petroleos: 1, minas: 1, logistica: 5,
  matematica: 1, estadistica: 1, oceanografia: 2, acuicultura: 2, agricola: 2, productos: 3, audiovisual: 3, arqueologia: 4,
};
