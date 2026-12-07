/* Universidades y carreras de la página principal.
   u: universidades que ofrecen la carrera (espol, ug). Si un estudiante elige las dos universidades, solo ven las carreras
   que tienen las dos. Los nombres son los generales; cada universidad puede llamarlas un poco distinto.
   Para cambiar la lista basta con editar este archivo. Los logos van en img/logos/espol.png y img/logos/ug.png;
   si no están, se ve el nombre en su lugar. */
window.UNIVERSIDADES = {
  espol: { corto: "ESPOL", nombre: "Escuela Superior Politécnica del Litoral", logo: "img/logos/espol.png", color: "#002F6C" },
  ug: { corto: "UG", nombre: "Universidad de Guayaquil (Estatal)", logo: "img/logos/ug.png", color: "#1C4F9C" },
};
window.CARRERAS = [
  // ---------- Ingenierías y tecnología ----------
  { id: "civil", n: "Ingeniería Civil", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "industrial", n: "Ingeniería Industrial", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "quimica", n: "Ingeniería Química", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "alimentos", n: "Ingeniería en Alimentos", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "computacion", n: "Computación / Software", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "telematica", n: "Telemática", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "datos", n: "Ciencia de Datos e Inteligencia Artificial", a: "Ingenierías y tecnología", u: ["espol", "ug"] },
  { id: "telecom", n: "Telecomunicaciones", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "electricidad", n: "Electricidad", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "electronica", n: "Electrónica y Automatización", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "mecanica", n: "Ingeniería Mecánica", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "mecatronica", n: "Mecatrónica", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "materiales", n: "Ingeniería en Materiales", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "naval", n: "Ingeniería Naval", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "petroleos", n: "Petróleos", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "minas", n: "Minas", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "logistica", n: "Logística y Transporte", a: "Ingenierías y tecnología", u: ["espol"] },
  { id: "sistemas", n: "Sistemas de Información", a: "Ingenierías y tecnología", u: ["ug"] },
  // ---------- Ciencias ----------
  { id: "geologia", n: "Geología", a: "Ciencias", u: ["espol", "ug"] },
  { id: "biologia", n: "Biología", a: "Ciencias", u: ["espol", "ug"] },
  { id: "ambiental", n: "Ingeniería Ambiental", a: "Ciencias", u: ["espol", "ug"] },
  { id: "matematica", n: "Matemática", a: "Ciencias", u: ["espol"] },
  { id: "estadistica", n: "Estadística", a: "Ciencias", u: ["espol"] },
  { id: "oceanografia", n: "Oceanografía", a: "Ciencias", u: ["espol"] },
  { id: "acuicultura", n: "Acuicultura", a: "Ciencias", u: ["espol"] },
  { id: "agricola", n: "Ingeniería Agrícola y Biológica", a: "Ciencias", u: ["espol"] },
  { id: "agronomia", n: "Agronomía", a: "Ciencias", u: ["ug"] },
  { id: "veterinaria", n: "Medicina Veterinaria", a: "Ciencias", u: ["ug"] },
  // ---------- Salud ----------
  { id: "nutricion", n: "Nutrición y Dietética", a: "Salud", u: ["espol", "ug"] },
  { id: "medicina", n: "Medicina", a: "Salud", u: ["ug"] },
  { id: "odontologia", n: "Odontología", a: "Salud", u: ["ug"] },
  { id: "enfermeria", n: "Enfermería", a: "Salud", u: ["ug"] },
  { id: "obstetricia", n: "Obstetricia", a: "Salud", u: ["ug"] },
  { id: "farmacia", n: "Bioquímica y Farmacia", a: "Salud", u: ["ug"] },
  { id: "psicologia", n: "Psicología", a: "Salud", u: ["ug"] },
  // ---------- Negocios y economía ----------
  { id: "economia", n: "Economía", a: "Negocios y economía", u: ["espol", "ug"] },
  { id: "administracion", n: "Administración de Empresas", a: "Negocios y economía", u: ["espol", "ug"] },
  { id: "auditoria", n: "Contabilidad y Auditoría", a: "Negocios y economía", u: ["espol", "ug"] },
  { id: "turismo", n: "Turismo", a: "Negocios y economía", u: ["espol", "ug"] },
  { id: "negocios", n: "Negocios Internacionales / Comercio Exterior", a: "Negocios y economía", u: ["espol", "ug"] },
  { id: "mercadotecnia", n: "Mercadotecnia", a: "Negocios y economía", u: ["ug"] },
  // ---------- Diseño, comunicación y sociedad ----------
  { id: "grafico", n: "Diseño Gráfico", a: "Diseño, comunicación y sociedad", u: ["espol", "ug"] },
  { id: "productos", n: "Diseño de Productos", a: "Diseño, comunicación y sociedad", u: ["espol"] },
  { id: "audiovisual", n: "Producción para Medios de Comunicación", a: "Diseño, comunicación y sociedad", u: ["espol"] },
  { id: "arqueologia", n: "Arqueología", a: "Diseño, comunicación y sociedad", u: ["espol"] },
  { id: "arquitectura", n: "Arquitectura", a: "Diseño, comunicación y sociedad", u: ["ug"] },
  { id: "interiores", n: "Diseño de Interiores", a: "Diseño, comunicación y sociedad", u: ["ug"] },
  { id: "comunicacion", n: "Comunicación", a: "Diseño, comunicación y sociedad", u: ["ug"] },
  { id: "derecho", n: "Derecho", a: "Diseño, comunicación y sociedad", u: ["ug"] },
  { id: "sociologia", n: "Sociología", a: "Diseño, comunicación y sociedad", u: ["ug"] },
  { id: "trabajosocial", n: "Trabajo Social", a: "Diseño, comunicación y sociedad", u: ["ug"] },
  { id: "educacion", n: "Pedagogía / Educación", a: "Diseño, comunicación y sociedad", u: ["ug"] },
];
