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
  // Pedido de Pablo (29-dic-2026): cuatro universidades más, por ahora solo con su oferta y su examen («prox»: la preparación aún no está).
  epn: { corto: "EPN", nombre: "Escuela Politécnica Nacional (Quito)", logo: "img/logos/epn.png", color: "#021E40", ciudad: "Quito" }, // preparación lista desde el 29-dic-2026 (cursos de razonamiento y simulador),
  espoch: { corto: "ESPOCH", nombre: "Escuela Superior Politécnica de Chimborazo (Riobamba)", logo: "img/logos/espoch.png", color: "#BC0613", prox: true, ciudad: "Riobamba" },
  espe: { corto: "ESPE", nombre: "Universidad de las Fuerzas Armadas ESPE (Sangolquí)", logo: "img/logos/espe.png", color: "#00723D", prox: true, ciudad: "Sangolquí" },
  uce: { corto: "UCE", nombre: "Universidad Central del Ecuador (Quito)", logo: "img/logos/uce.png", color: "#0076BD", prox: true, ciudad: "Quito" },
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

/* Oferta de grado de EPN, ESPOCH, ESPE y UCE (investigada el 29-dic-2026 en sus páginas oficiales; sin tecnologías superiores).
   Cada carrera: [nombre oficial, id (si ya existe en CARRERAS se le suma la universidad), área del menú]. En ESPE, el grupo del
   examen de admisión (temario oficial SI-2026). Fuentes:
   EPN https://www.epn.edu.ec/oferta-de-grado/ · ESPOCH Informe de Rendición de Cuentas 2025, tabla 6 ·
   ESPE https://www.espe.edu.ec/hub-carreras/ · UCE «Oferta académica vigente de grado 2024» + carreras nuevas de 2025 (prensa). */
window.OFERTA_NUEVA = {
  epn: [
    ["Economía", "economia", 5], ["Física", "fisica", 1], ["Matemática", "matematica", 1], ["Matemática Aplicada", "matapl", 1],
    ["Administración de Empresas", "administracion", 5], ["Ingeniería de la Producción", "produccion", 1], ["Ingeniería Civil", "civil", 1],
    ["Ingeniería Ambiental", "ambiental", 2], ["Electricidad", "electricidad", 1], ["Electrónica y Automatización", "electronica", 1],
    ["Telecomunicaciones", "telecom", 1], ["Tecnologías de la Información", "ti", 1], ["Seguridad de Redes de Información", "ciberseguridad", 1],
    ["Ciencias de la Computación", "computacion", 1], ["Software", "software", 1], ["Sistemas de Información", "sistemas", 1],
    ["Ciencia de Datos e Inteligencia Artificial", "datos", 1], ["Geología", "geologia", 2], ["Petróleos", "petroleos", 1], ["Mecánica", "mecanica", 1],
    ["Materiales", "materiales", 1], ["Mecatrónica", "mecatronica", 1], ["Ingeniería Química", "quimica", 2], ["Agroindustria", "agroindustria", 2],
  ],
  espoch: [
    ["Contabilidad y Auditoría", "auditoria", 5], ["Administración de Empresas", "administracion", 5], ["Finanzas", "finanzas", 5], ["Mercadotecnia", "mercadotecnia", 5],
    ["Gestión del Transporte", "gestransporte", 5], ["Economía y Comercio", "economia", 5], ["Gestión de la Inteligencia de Negocios", "intnegocios", 5], ["Derecho", "derecho", 4],
    ["Física", "fisica", 1], ["Matemática", "matematica", 1], ["Estadística", "estadistica", 1], ["Ingeniería Química", "quimica", 2], ["Ingeniería Ambiental", "ambiental", 2],
    ["Química", "quimicapura", 2], ["Bioquímica y Farmacia", "farmacia", 6], ["Zootecnia", "zootecnia", 2], ["Agroindustria", "agroindustria", 2], ["Medicina Veterinaria", "veterinaria", 2],
    ["Diseño Gráfico", "grafico", 3], ["Telecomunicaciones", "telecom", 1], ["Electrónica y Automatización", "electronica", 1], ["Software", "software", 1], ["Telemática", "telematica", 1],
    ["Electricidad", "electricidad", 1], ["Tecnologías de la Información", "ti", 1], ["Ingeniería Automotriz", "automotriz", 1], ["Ingeniería Industrial", "industrial", 1],
    ["Mecánica", "mecanica", 1], ["Mantenimiento Industrial", "mantenimiento", 1], ["Recursos Naturales Renovables", "recursos", 2], ["Turismo", "turismo", 5],
    ["Agronomía", "agronomia", 2], ["Ingeniería Forestal", "forestal", 2], ["Minas", "minas", 1], ["Geología Ambiental", "geologia", 2], ["Geomática", "geoespacial", 1],
    ["Gastronomía", "gastronomia", 4], ["Medicina", "medicina", 6], ["Nutrición y Dietética", "nutricion", 6], ["Promoción de la Salud", "promocionsalud", 6],
  ],
  espe: [
    ["Administración de Empresas", "administracion", 5, 1], ["Comercio Exterior", "comercioexterior", 5, 1], ["Contabilidad y Auditoría", "auditoria", 5, 1],
    ["Mercadotecnia", "mercadotecnia", 5, 1], ["Economía", "economia", 5, 1], ["Administración y Negocios Digitales", "negociosdigitales", 5, 1],
    ["Educación Inicial", "edinicial", 4, 2], ["Educación Básica", "edbasica", 4, 2], ["Pedagogía de la Actividad Física y Deporte", "peddeporte", 4, 2],
    ["Pedagogía de los Idiomas Nacionales y Extranjeros", "pedidiomas", 4, 2], ["Relaciones Internacionales", "relaciones", 4, 2], ["Turismo", "turismo", 5, 2],
    ["Medicina", "medicina", 6, 3], ["Agropecuaria", "agropecuaria", 2, 3], ["Biotecnología", "biotecnologia", 2, 3],
    ["Electromecánica", "electromecanica", 1, 4], ["Electrónica y Automatización", "electronica", 1, 4], ["Ingeniería Ambiental", "ambiental", 2, 4],
    ["Ingeniería Automotriz", "automotriz", 1, 4], ["Ingeniería Civil", "civil", 1, 4], ["Mecánica", "mecanica", 1, 4], ["Mecatrónica", "mecatronica", 1, 4],
    ["Ingeniería Geoespacial", "geoespacial", 1, 4], ["Tecnologías de la Información", "ti", 1, 4], ["Petroquímica", "petroquimica", 1, 4],
    ["Software", "software", 1, 4], ["Ingeniería en Telecomunicaciones", "telecom", 1, 4],
  ],
  uce: [
    ["Artes Escénicas", "escenicas", 3], ["Artes Musicales", "musica", 3], ["Artes Plásticas", "plasticas", 3], ["Danza", "danza", 3], ["Arquitectura", "arquitectura", 3],
    ["Administración de Empresas", "administracion", 5], ["Administración Pública", "adpublica", 5], ["Contabilidad y Auditoría", "auditoria", 5],
    ["Economía", "economia", 5], ["Estadística", "estadistica", 1], ["Finanzas", "finanzas", 5], ["Ciencias Políticas", "politicas", 4], ["Historia", "historia", 4],
    ["Sociología", "sociologia", 4], ["Trabajo Social", "trabajosocial", 4], ["Comunicación", "comunicacion", 4], ["Antropología", "antropologia", 4], ["Filosofía", "filosofia", 4],
    ["Ciencias Policiales y Seguridad Ciudadana", "policiales", 4], ["Derecho", "derecho", 4], ["Educación Básica", "edbasica", 4], ["Educación Inicial", "edinicial", 4],
    ["Pedagogía de la Informática", "pedinformatica", 4], ["Pedagogía de las Matemáticas y la Física", "pedmatematicas", 4], ["Pedagogía de la Química y Biología", "pedquimica", 4],
    ["Pedagogía de los Idiomas Nacionales y Extranjeros", "pedidiomas", 4], ["Pedagogía de la Historia y las Ciencias Sociales", "pedhistoria", 4],
    ["Pedagogía de la Lengua y la Literatura", "pedlengua", 4], ["Pedagogía Técnica de la Mecatrónica", "pedmecatronica", 4], ["Psicopedagogía", "psicopedagogia", 4],
    ["Enfermería", "enfermeria", 6], ["Imagenología y Radiología", "imagen", 6], ["Laboratorio Clínico", "laboratorio", 6], ["Medicina", "medicina", 6], ["Obstetricia", "obstetricia", 6],
    ["Odontología", "odontologia", 6], ["Atención Prehospitalaria y Emergencias", "prehospitalaria", 6], ["Fisioterapia", "fisioterapia", 6], ["Fonoaudiología", "fonoaudiologia", 6],
    ["Terapia Ocupacional", "ocupacional", 6], ["Psicología", "psicologia", 6], ["Psicología Clínica", "psicoclinica", 6], ["Psicología Educativa", "psicoeducativa", 4],
    ["Pedagogía de la Actividad Física y Deporte", "peddeporte", 4], ["Entrenamiento Deportivo", "deportivo", 4], ["Computación", "computacion", 1], ["Diseño Industrial", "disindustrial", 3],
    ["Ingeniería Civil", "civil", 1], ["Mecánica", "mecanica", 1], ["Sistemas de Información", "sistemas", 1], ["Ciencia de Datos e Inteligencia Artificial", "datos", 1],
    ["Ingeniería Ambiental", "ambiental", 2], ["Geología", "geologia", 2], ["Minas", "minas", 1], ["Petróleos", "petroleos", 1], ["Bioprocesos", "bioprocesos", 2],
    ["Ingeniería Química", "quimica", 2], ["Matemática", "matematica", 1], ["Medicina Veterinaria", "veterinaria", 2], ["Agronomía", "agronomia", 2], ["Turismo", "turismo", 5],
    ["Biología", "biologia", 2], ["Recursos Naturales Renovables", "recursos", 2], ["Química", "quimicapura", 2], ["Bioquímica y Farmacia", "farmacia", 6],
  ],
};
/* Examen de admisión de cada una (lo que hay que preparar). */
window.EXAMEN_NUEVO = {
  epn: { n: "Evaluación para la Admisión a Carreras de Tercer Nivel", d: "Prueba de aptitud, igual para todas las carreras: 50 preguntas en 60 minutos, en computadora (aptitud matemática 20, aptitud espacial 15, aptitud verbal 15).",
    temas: ["Aptitud matemática: razonamiento lógico y numérico, aritmética, álgebra y geometría plana básica", "Aptitud espacial: figuras, rotaciones, desarrollos, dominós, vistas", "Aptitud verbal: sinónimos, antónimos, analogías, lectura comprensiva, completar oraciones"],
    web: "https://www.epn.edu.ec/wp-content/uploads/2025/12/3.-Guia-de-Estudio.pdf" },
  espoch: { n: "Evaluación de Ingreso", d: "Un solo examen para todas las carreras, con los contenidos priorizados de los 3 años de bachillerato. Pesa el 50 % del puntaje de postulación.",
    temas: ["Matemáticas", "Física", "Química", "Biología", "Lengua y Literatura", "Historia y Ciudadanía", "Emprendimiento"], web: "https://www.espoch.edu.ec/admision-de-carrera" },
  espe: { n: "Evaluación de conocimientos ESPE", d: "Presencial, 90 minutos. Las materias dependen del grupo de la carrera (temario oficial SI-2026).",
    grupos: { 1: ["Álgebra", "Geometría analítica"], 2: ["Matemática básica"], 3: ["Álgebra (con trigonometría)", "Química"], 4: ["Álgebra (con trigonometría)", "Física"] },
    web: "https://drive.google.com/file/d/10Wxo291GA9EPnXekqGkjx8UNtSOmBS0o/view" },
  uce: { n: "Evaluación de Capacidades y Competencias", d: "Prueba de aptitud (no de conocimientos), igual para todas las carreras: 150 preguntas en 2 horas, virtual. En Artes se suma una prueba de aptitudes artísticas.",
    temas: ["Razonamiento verbal", "Razonamiento numérico", "Razonamiento lógico y abstracto"], web: "https://admision.uce.edu.ec/" },
};
(() => {                                     // suma la oferta nueva a CARRERAS (una carrera con el mismo id se comparte)
  const C = window.CARRERAS, por = new Map(C.map(c => [c.id, c]));
  for (const [u, lista] of Object.entries(window.OFERTA_NUEVA)) for (const [n, id, a, g] of lista) {
    let c = por.get(id);
    if (!c) { c = { id, n, u: [], a }; C.push(c); por.set(id, c); }
    if (!c.u.includes(u)) c.u.push(u);
    if (c.n !== n) (c.nom ??= {})[u] = n;          // nombre propio en esa universidad
    if (g) (c.grupo ??= {})[u] = g;
  }
})();
