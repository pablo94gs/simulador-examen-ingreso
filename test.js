/* Test de orientación vocacional (pedido de Pablo, 11-dic-2026): da el porcentaje de afinidad con cada carrera (y aparte con las
   carreras de preferencia que el estudiante eligió en la página principal; sin destacar ninguna carrera en particular, 21-dic-2026), explica el porqué con las respuestas del propio estudiante y dice en qué universidades está cada carrera.
   Cada respuesta suma a uno o más RASGOS; cada carrera pesa unos rasgos (w) y su afinidad es el promedio ponderado de ellos.
   Universidades: UG y ESPOL salen de universidades.js; las demás, de oferta.js (revisado en las páginas oficiales). */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), CLAVE = "test_vocacional_v2";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
  const guardar = v => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch {} };

  const RASGOS = {
    dia: "descubrir qué tiene un paciente", cui: "cuidar a personas que te necesitan", san: "mantener la calma ante sangre y emergencias", fin: "el trabajo manual muy preciso",
    lab: "el laboratorio", men: "entender las emociones y la mente", mov: "recuperar el movimiento del cuerpo", ali: "los alimentos y la nutrición", bebe: "acompañar embarazos y partos",
    cue: "el cuerpo humano", equ: "la tecnología médica", hab: "ayudar a otros a comunicarse", ani: "los animales", sac: "asumir una formación larga y exigente",
    pla: "el campo y los cultivos", mar: "el mar y la vida acuática", amb: "proteger el ambiente", tie: "la Tierra, sus rocas y recursos",
    mat: "las matemáticas", inv: "investigar y experimentar", pro: "la programación", dat: "analizar datos", maq: "las máquinas y los motores", ele: "los circuitos y los robots",
    con: "construir obras", pqu: "transformar materiales en productos", log: "mejorar procesos",
    dib: "el dibujo y el diseño", esp: "diseñar espacios", med: "los videos y los medios", jue: "la animación y los videojuegos", esc: "leer y escribir", art: "la música y las artes", coc: "la cocina",
    ens: "enseñar", nin: "trabajar con niños", ley: "defender lo justo", soc: "entender la sociedad", his: "la historia y las culturas", idi: "los idiomas", fil: "las grandes preguntas", dep: "el deporte",
    lid: "dirigir y emprender", ven: "negociar y vender", din: "manejar dinero y cuentas", ord: "el orden y la organización", mun: "el comercio entre países", via: "viajar y atender visitantes", pub: "crear campañas",
  };
  const LETRA = { R: "fin mov maq ele con pla tie dep coc mar equ", I: "dia lab cue mat inv pro dat amb pqu fil", A: "dib esp med jue esc art pub", S: "cui men hab bebe ens nin soc san ani",
    E: "lid ven ley mun via sac", C: "din ord log his idi ali" };
  const PERFIL = { R: ["Práctico", "Te gusta hacer cosas con las manos, usar equipos y ver resultados concretos."], I: ["Investigador", "Te gusta entender cómo funcionan las cosas y resolver problemas con ciencia y datos."],
    A: ["Creativo", "Te gusta crear, diseñar y expresarte."], S: ["Social", "Te gusta ayudar, enseñar, cuidar y trabajar con personas."], E: ["Emprendedor", "Te gusta dirigir, convencer y asumir retos."],
    C: ["Organizado", "Te gusta el orden, los procedimientos claros y planificar."] };

  // [rasgos, texto]. Se responde de «Me encanta» a «No me gusta».
  const PARTES = [
    ["Salud y cuerpo humano", "¿Cuánto te gustaría…?", [
      ["dia3", "Averiguar qué enfermedad tiene una persona a partir de sus síntomas"], ["cui3", "Cuidar a un paciente, un niño o un adulto mayor que no puede valerse solo"],
      ["san3", "Atender una emergencia con sangre y heridas sin bloquearte"], ["fin3", "Hacer un trabajo manual muy fino y preciso, como reparar una muela o suturar"],
      ["lab3", "Analizar muestras de sangre o preparar un medicamento en un laboratorio"], ["cue3", "Estudiar a fondo los huesos, los músculos y los órganos"],
      ["mov3", "Ayudar a alguien a volver a caminar después de una lesión"], ["ali3", "Aprender cómo los alimentos afectan la salud y armar planes de alimentación"],
      ["bebe3", "Acompañar a una mujer durante su embarazo y su parto"], ["equ3", "Manejar equipos de rayos X, ecografía o resonancia"],
      ["hab3", "Ayudar a un niño a hablar, oír o comunicarse mejor"], ["men3", "Escuchar a alguien que sufre y ayudarle a entender lo que siente"],
      ["sac3", "Estudiar muchos años y hacer turnos de noche si la carrera lo exige"]]],
    ["Ciencia, naturaleza y tecnología", "¿Cuánto te gustaría…?", [
      ["mat3", "Resolver problemas difíciles de matemáticas"], ["inv3 lab1", "Hacer experimentos para descubrir por qué pasa algo"], ["pro3", "Programar una aplicación o una página web"],
      ["dat3", "Analizar datos y gráficos para encontrar patrones"], ["maq3", "Desarmar, reparar o mejorar un motor o una máquina"], ["ele3", "Armar un circuito o un robot"],
      ["con3", "Planear y construir un puente, una casa o una carretera"], ["pqu3", "Transformar materias primas en productos: jabón, plástico, combustible, alimentos"], ["ani3", "Curar y cuidar animales"],
      ["pla3", "Trabajar en el campo con cultivos"], ["mar3", "Estudiar el mar, los peces o la crianza de camarón"], ["amb3", "Reducir la contaminación y proteger un bosque o un río"],
      ["tie3", "Explorar montañas, volcanes, rocas o minerales"]]],
    ["Arte, comunicación y sociedad", "¿Cuánto te gustaría…?", [
      ["dib3", "Dibujar o diseñar un logotipo, un afiche o un producto"], ["esp3", "Diseñar cómo se ve y se usa una casa o una habitación"], ["med3", "Grabar y editar videos, pódcast o programas"],
      ["jue3", "Crear personajes, animaciones o videojuegos"], ["esc3", "Leer mucho y escribir historias, noticias o ensayos"], ["art3", "Tocar música, actuar, bailar o pintar"], ["coc3 ali1", "Cocinar e inventar recetas"],
      ["ens3", "Explicar un tema hasta que los demás lo entiendan"], ["nin3", "Jugar con niños pequeños y enseñarles"], ["ley3", "Defender a alguien y argumentar en un debate"],
      ["soc3", "Entender por qué hay pobreza, violencia o desigualdad y qué hacer"], ["his3", "Conocer la historia y las culturas antiguas"], ["idi3", "Aprender y usar otros idiomas"],
      ["fil3", "Pensar en preguntas sobre la verdad, la vida y lo justo"], ["dep3 mov1", "Entrenar y preparar a un equipo deportivo"]]],
    ["Negocios y organización", "¿Cuánto te gustaría…?", [
      ["lid3", "Dirigir un equipo o tener tu propia empresa"], ["ven3", "Negociar y convencer a un cliente"], ["din3", "Llevar las cuentas y decidir en qué invertir el dinero"],
      ["ord3", "Organizar documentos, horarios y procedimientos sin errores"], ["log3", "Encontrar cómo una fábrica puede producir más rápido y mejor"], ["mun3", "Comprar y vender productos entre países"],
      ["via3", "Recibir a turistas y organizar viajes"], ["pub3", "Inventar una campaña para que un producto se haga famoso"]]],
  ];
  // Situaciones: una sola opción. Cada opción suma a sus rasgos.
  const SITUA = [
    ["En una feria de carreras solo puedes entrar a un lugar. ¿A cuál entras?", [["dia2 cue2 san2", "Un hospital simulado, para atender un caso"], ["pro2 ele2 maq1", "Un taller de robots y programación"], ["dib2 med2 jue2 art1", "Un estudio de diseño y video"], ["lid2 ven2 din2", "Un juego de negocios con dinero virtual"]]],
    ["Un compañero se desmaya en clase. ¿Qué es lo primero que harías?", [["san3 dia2 cui1", "Revisar cómo respira y darle primeros auxilios"], ["men2 cui2", "Calmar a los demás y acompañarlo cuando despierte"], ["lid2 ord2", "Organizar quién llama a emergencias y quién busca ayuda"], ["inv1 dat1 mat1", "Más tarde, investigar qué lo pudo causar"]]],
    ["Tienes una tarde libre. ¿Qué documental eliges?", [["cue2 dia1 sac1 fin1", "Una operación de corazón paso a paso"], ["amb2 ani2 mar2 pla1", "La vida en la selva y el mar del Ecuador"], ["con2 maq2 tie1", "Cómo se construyó una obra gigantesca"], ["his2 soc2 fil1 ley1", "Un juicio que cambió la historia"]]],
    ["¿Con qué te gustaría trabajar casi todos los días?", [["cui2 men1 nin1 hab1", "Con personas que necesitan apoyo"], ["dat2 mat2 din1 ord1", "Con números y datos"], ["lab2 pqu2 inv2", "Con muestras y equipos de laboratorio"], ["dib2 esp2 esc1 art1", "Con ideas que luego todos pueden ver"]]],
    ["En un trabajo en grupo, ¿qué papel tomas?", [["lid3 ven1", "El que dirige y reparte las tareas"], ["inv2 dat1 mat1", "El que investiga y resuelve lo difícil"], ["dib2 med1 pub2", "El que hace que se vea increíble"], ["ens2 men1 idi1", "El que explica y ayuda a que todos entiendan"]]],
    ["¿Qué te daría más orgullo dentro de 15 años?", [["san1 dia2 cui2 sac2", "Haber salvado o mejorado la vida de pacientes"], ["con2 maq1 ele1 pro1 pqu1", "Haber creado una obra o un invento que muchos usan"], ["ley2 soc2 ens1", "Haber defendido o educado a mucha gente"], ["lid2 mun1 din2", "Haber levantado una empresa que da trabajo"]]],
    ["¿En qué ambiente te ves trabajando?", [["san2 cui1 equ2 bebe1", "Un hospital o una clínica"], ["pla2 amb2 tie2 mar1 ani1", "Al aire libre, en el campo o el mar"], ["pro1 din1 ord2 log1", "Una oficina o una empresa"], ["nin1 ens2 dep1 art1", "Una escuela, una cancha o un escenario"]]],
    ["Si ayudaras a una persona con un problema de salud, ¿cómo preferirías hacerlo?", [["dia3 sac1", "Encontrar la causa y decidir el tratamiento"], ["cui2 mov2 hab1", "Acompañarla en su recuperación, sesión a sesión"], ["lab2 equ2", "Hacer los exámenes que permiten saber qué tiene"], ["men3", "Ayudarla a manejar sus emociones"], ["ali2 dep1", "Mejorar su alimentación y sus hábitos"], ["log1 pro1 ele1", "Prefiero otro tipo de problema: crear herramientas, no atender personas"]]],
    ["¿Qué materia disfrutas más?", [["cue2 ani1 amb1 bebe1", "Biología"], ["lab2 pqu2", "Química"], ["mat2 con1 ele1 maq1", "Matemáticas o Física"], ["esc2 idi2 fil1", "Lengua o idiomas"], ["his2 soc2 ley1", "Historia o Ciudadanía"], ["dib2 art2 dep1", "Arte o Educación Física"]]],
    ["¿Qué reto te parece más interesante?", [["fin3 cue1", "Una tarea milimétrica que exige pulso firme"], ["pro2 dat2", "Un error de programación que nadie encuentra"], ["ven2 mun1 pub1", "Un cliente muy difícil de convencer"], ["nin2 hab2 ens1", "Un niño al que le cuesta aprender"]]],
  ];
  const RESP = [[1, "Me encanta"], [.67, "Me gusta"], [.3, "Me da igual"], [0, "No me gusta"]];

  // Carreras que no están en la UG ni en ESPOL (id, nombre). Solo salen si oferta.js confirma alguna universidad.
  const EXTRA = [["fisioterapia", "Fisioterapia"], ["laboratorio", "Laboratorio Clínico"], ["imagen", "Imagenología y Radiología"], ["biomedicina", "Biomedicina"], ["psicoclinica", "Psicología Clínica"]];
  // w = pesos de los rasgos; d = a qué se dedica.
  const W = {
    medicina: ["dia3 san3 cue3 sac2 cui2", "Previenes, diagnosticas y tratas enfermedades. Es la formación más larga: carrera, internado y, si quieres, especialidad."],
    enfermeria: ["cui3 san3 cue1 sac2 ord1 men1", "Cuidas al paciente de principio a fin: procedimientos, medicación, vigilancia y acompañamiento."],
    odontologia: ["fin3 cue2 dia2 cui1 san1 esp1", "Diagnosticas y tratas dientes y encías, con mucho trabajo manual de precisión."],
    obstetricia: ["bebe3 cui2 san2 cue2 sac1", "Acompañas el embarazo, el parto y la salud de la mujer y del recién nacido."],
    farmacia: ["lab3 pqu2 inv2 dia1 ord1", "Estudias, elaboras y controlas medicamentos, y haces análisis químicos y biológicos."],
    nutricion: ["ali3 cue2 cui1 coc1 dat1 dep1", "Evalúas cómo se alimentan las personas y diseñas planes para mejorar su salud."],
    fonoaudiologia: ["hab3 cui2 nin2 men1 cue1", "Ayudas a niños y adultos con problemas de habla, voz, audición o lenguaje."],
    ocupacional: ["mov2 cui3 men1 nin1 hab1 art1", "Ayudas a personas con una lesión o discapacidad a recuperar su vida diaria."],
    respiratoria: ["cue2 equ3 san2 cui2 sac1", "Atiendes a pacientes con problemas para respirar y manejas ventiladores."],
    psicologia: ["men3 cui1 inv1 soc1 fil1", "Estudias la conducta y las emociones y ayudas a las personas a sentirse mejor."],
    fisioterapia: ["mov3 cue2 cui2 dep2", "Recuperas el movimiento de las personas con ejercicios y técnicas manuales."],
    laboratorio: ["lab3 equ1 cue1 ord2 dat1 inv1", "Haces los exámenes de sangre, orina y tejidos que permiten diagnosticar."],
    imagen: ["equ3 cue3 san1 ele1 ord1", "Obtienes las imágenes del interior del cuerpo: rayos X, tomografía, ecografía."],
    biomedicina: ["inv3 lab2 cue2 dat1 dia1", "Investigas las enfermedades en el laboratorio para crear pruebas y tratamientos."],
    psicoclinica: ["men3 dia2 cui2 cue1", "Evalúas y tratas problemas de salud mental con terapia."],
    veterinaria: ["ani3 dia2 san2 cue1 pla1", "Previenes y curas las enfermedades de los animales."],
    biologia: ["inv3 ani2 amb2 mar1 pla1 lab1", "Investigas a los seres vivos y su ambiente, en el campo y en el laboratorio."],
    civil: ["con3 mat2 maq1 lid1 esp1", "Diseñas y construyes edificios, puentes, vías y obras de agua."],
    industrial: ["log3 mat1 lid2 dat2 ord1", "Mejoras cómo produce y trabaja una empresa."],
    mecatronica: ["ele3 maq3 pro2 mat1", "Creas robots y máquinas automáticas."],
    telematica: ["pro3 ele2 mat1 ord1", "Creas y administras redes y servicios de comunicación digital."],
    datos: ["dat3 pro3 mat3", "Usas datos y programación para predecir y tomar decisiones."],
    quimica: ["pqu3 lab2 mat2 log1", "Diseñas procesos para transformar materias primas en productos."],
    alimentos: ["pqu3 ali3 lab2 coc1 log1", "Creas y controlas alimentos seguros y de calidad en la industria."],
    geologia: ["tie3 inv2 amb1 mat1", "Estudias la Tierra, sus minerales y los riesgos como sismos y volcanes."],
    grafico: ["dib3 pub2 med2 art1", "Comunicas ideas con imágenes: marcas, afiches, libros y pantallas."],
    economia: ["dat3 din2 soc2 mat2", "Analizas cómo se usan los recursos y cómo decide la gente y los países."],
    administracion: ["lid3 din2 ven2 ord2", "Planificas, organizas y diriges empresas."],
    auditoria: ["din3 ord3 dat1 ley1", "Llevas y revisas las cuentas e impuestos de las empresas."],
    turismo: ["via3 idi2 his1 ven1 amb1", "Organizas viajes y experiencias para visitantes."],
    negocios: ["mun3 ven2 idi2 lid2", "Llevas empresas y productos a otros países."],
    arquitectura: ["esp3 dib2 con3 art1 mat1", "Diseñas los espacios donde vive y trabaja la gente."],
    sistemas: ["pro2 ord2 dat2 lid1 log1", "Conectas la tecnología con lo que necesita una empresa."],
    software: ["pro3 mat1 inv1 jue1 log1", "Diseñas y construyes programas y aplicaciones."],
    ti: ["pro2 ele2 ord2 ens1", "Mantienes redes, servidores y sistemas funcionando y seguros."],
    agronomia: ["pla3 inv1 amb1 lid1 tie1", "Haces que los cultivos rindan más y mejor."],
    agropecuaria: ["pla3 ani3 lid1 ali1", "Manejas fincas con cultivos y animales."],
    ambiental: ["amb3 inv2 lab1 tie1 mar1", "Previenes y reparas los daños al ambiente."],
    produccion: ["log3 pqu2 maq2 lid1", "Organizas la fabricación para que sea eficiente y segura."],
    interiores: ["esp3 dib2 art1 ven1", "Diseñas interiores cómodos, útiles y bonitos."],
    multimedia: ["med3 jue2 dib2 art1", "Produces videos, sonido y contenido digital."],
    politicas: ["ley2 soc3 lid2 his1", "Estudias el poder y el Estado y propones políticas públicas."],
    comunicacion: ["med2 esc3 soc1 idi1 pub1", "Informas y cuentas historias en medios y organizaciones."],
    derecho: ["ley3 esc2 soc1 fil1 ven1", "Defiendes derechos, asesoras y resuelves conflictos con la ley."],
    edbasica: ["ens3 nin3 esc1 ord1", "Enseñas a niños de escuela las bases de todas las materias."],
    edinicial: ["nin3 ens2 art2 cui2", "Acompañas el desarrollo de los más pequeños."],
    gastronomia: ["coc3 art1 ali1 lid1 via1", "Cocinas, creas platos y diriges restaurantes."],
    psicoeducativa: ["men3 ens2 nin2 hab1", "Ayudas a los estudiantes con sus dificultades de aprendizaje y emocionales."],
    publicidad: ["pub3 dib1 ven2 med1 esc1", "Creas campañas para marcas y causas."],
    sociologia: ["soc3 inv1 his2 dat1 fil1", "Investigas cómo funcionan los grupos y la sociedad."],
    pedinformatica: ["ens3 pro3 nin1", "Enseñas computación y el uso de la tecnología."],
    pedlengua: ["ens3 esc3 idi1 art1", "Enseñas lengua y literatura."],
    pedquimica: ["ens3 lab2 inv1 cue1", "Enseñas Química y Biología."],
    pedartes: ["ens3 art3 dib1 his1", "Enseñas arte y humanidades."],
    pedmatematicas: ["ens3 mat3 inv1", "Enseñas Matemáticas y Física."],
    pedidiomas: ["ens3 idi3 via1 esc1", "Enseñas idiomas nacionales y extranjeros."],
    peddeporte: ["ens3 dep3 mov1 nin1", "Enseñas educación física y hábitos saludables."],
    pedfilosofia: ["ens3 fil3 esc1 his1", "Enseñas a pensar y debatir sobre las grandes preguntas."],
    pedhistoria: ["ens3 his3 soc2", "Enseñas historia y ciencias sociales."],
    deportivo: ["dep3 mov2 lid1 cue1", "Preparas a deportistas y equipos para competir."],
    comercioexterior: ["mun3 ord2 ven1 log2", "Gestionas importaciones, exportaciones y aduanas."],
    econinternacional: ["mun3 dat2 din2 soc1", "Analizas la economía y el comercio entre países."],
    finanzas: ["din3 dat2 mat2 lid1", "Decides cómo invertir y cuidar el dinero."],
    gestioninfo: ["ord3 dat2 pro1 lid1", "Organizas la información que usa una empresa para decidir."],
    mercadotecnia: ["ven3 pub3 dat1 lid1", "Investigas qué quiere la gente y cómo ofrecérselo."],
    computacion: ["pro3 mat2 inv2 dat1", "Creas programas, sistemas inteligentes y tecnología nueva."],
    telecom: ["ele3 pro1 mat2 equ1", "Diseñas redes de internet, telefonía y satélites."],
    electricidad: ["ele3 mat2 maq2 con1", "Generas y llevas la energía eléctrica a casas e industrias."],
    electronica: ["ele3 pro2 maq1 mat1 log1", "Automatizas equipos e industrias con circuitos y control."],
    mecanica: ["maq3 mat2 con1 ele1", "Diseñas y mantienes máquinas, motores y sistemas térmicos."],
    materiales: ["pqu3 inv2 maq1 lab1 mat1", "Creas y pruebas metales, plásticos y materiales nuevos."],
    naval: ["mar2 maq3 con2 mat2", "Diseñas y construyes barcos."],
    petroleos: ["tie3 maq2 pqu2 mat1", "Extraes y manejas petróleo y gas."],
    minas: ["tie3 con2 maq2 amb1", "Explotas minerales de forma segura y responsable."],
    logistica: ["log3 ord2 mun2 dat1", "Organizas el transporte y la entrega de productos."],
    matematica: ["mat3 inv2 dat1 fil1", "Estudias y aplicas las matemáticas a fondo."],
    estadistica: ["dat3 mat3 inv1 ord1", "Conviertes datos en conclusiones confiables."],
    oceanografia: ["mar3 inv2 amb2 mat1", "Estudias el mar, sus corrientes y el clima."],
    acuicultura: ["mar3 ani2 pqu1 lid1", "Crías camarones, peces y otras especies acuáticas."],
    agricola: ["pla3 maq1 inv2 amb1 con1", "Aplicas la ingeniería y la biología al campo: riego, suelos y cultivos."],
    productos: ["dib3 maq1 con1 pub1 inv1", "Diseñas objetos útiles y atractivos que se puedan fabricar."],
    audiovisual: ["med3 art1 esc2 lid1", "Produces cine, televisión y contenido para medios."],
    arqueologia: ["his3 inv2 tie2 fil1", "Descubres cómo vivían los pueblos antiguos."],
    auditoriaespol: ["din3 ord3 dat2 lid1", "Controlas y revisas las finanzas y la gestión de las empresas."],
    animacion: ["jue3 dib2 pro1 med2 art1", "Creas animación, efectos y videojuegos."],
  };
  const pesos = t => t.split(" ").map(x => [x.slice(0, -1), +x.slice(-1)]);
  const OFERTA = window.OFERTA || { universidades: {}, carreras: {} };

  const ITEMS = PARTES.flatMap(([, , l]) => l);
  // respuestas: r = { "g12": 0…3 (posición en RESP), "s3": opción }
  function calcular(r) {
    const suma = {}, max = {}, de = {};                        // de[rasgo] = respuestas que más aportaron
    const anotar = (t, v, w, frase, fuerte) => { suma[t] = (suma[t] || 0) + v * w; (de[t] ??= []).push({ v, w, frase, fuerte }); };
    ITEMS.forEach(([ts, txt], i) => { const v = RESP[r["g" + i]]; for (const [t, w] of pesos(ts)) { max[t] = (max[t] || 0) + w; anotar(t, v[0], w, txt, v[1]); } });
    SITUA.forEach(([preg, ops], i) => { const el = r["s" + i];
      // el rasgo solo suma a su máximo la mitad de lo que ofrece la situación: no elegirla no significa que no te guste
      ops.forEach(([ts, txt], k) => { for (const [t, w] of pesos(ts)) { if (k === el) { max[t] = (max[t] || 0) + w; anotar(t, 1, w, txt, "Elegiste"); } else max[t] = (max[t] || 0) + w * .25; } }); });
    const T = {}; for (const t in RASGOS) T[t] = (suma[t] || 0) / (max[t] || 1);
    const puntaje = id => { const w = pesos(W[id][0]), n = w.reduce((a, x) => a + x[1], 0); let p = w.reduce((a, [t, x]) => a + x * T[t], 0) / n;
      for (const [t, x] of w) if (x === 3) p *= 1 - .3 * Math.max(0, .85 - T[t]);      // cuanto menos te gusta algo esencial de la carrera, más baja
      return p; };
    return { T, de, puntaje };
  }
  const UU = window.UNIVERSIDADES || {};
  const nomU = u => u === "ug" ? "Universidad de Guayaquil" : u === "espol" ? "ESPOL" : (UU[u]?.nombre || u).replace(/ \(.*\)$/, "");
  const lugarU = u => `pública, ${UU[u]?.ciudad || "Guayaquil"}`;
  function catalogo() {
    const base = (window.CARRERAS || []).filter(c => W[c.id]).map(c => ({ id: c.id, n: c.n, u: c.u, b: c.b }));
    const extra = EXTRA.filter(([id]) => (OFERTA.carreras[id] || []).length).map(([id, n]) => ({ id, n, u: [] }));
    return [...base, ...extra];
  }
  const otras = id => (OFERTA.carreras[id] || []).map(([k, como]) => ({ ...OFERTA.universidades[k], como })).filter(o => o.nombre);
  const CERCA = ["Guayaquil", "Samborondón", "Milagro"];
  function universidades(c) {
    const li = o => `<li><a href="${esc(o.web)}" target="_blank" rel="noopener">${esc(o.nombre)}</a> (${esc(o.tipo)}, ${esc(o.ciudad)})${o.como ? `<br><small>Se llama: ${esc(o.como)}</small>` : ""}</li>`;
    const o = otras(c.id).filter(x => !c.u.some(u => UU[u] && x.nombre === (window.OFERTA?.universidades?.[u]?.nombre))), cerca = o.filter(x => CERCA.includes(x.ciudad)), lejos = o.filter(x => !CERCA.includes(x.ciudad));
    const l = [...c.u.map(u => `<li><b>${nomU(u)}</b> (${lugarU(u)})${u === "ug" && c.b ? ` · examen del bloque ${c.b}` : ""}</li>`), ...cerca.map(li)];
    return (l.length ? `<ul>${l.join("")}</ul>` : "") + (lejos.length ? `<details class="voc-mas"${l.length ? "" : " open"}><summary>En otras ciudades (${lejos.length})</summary><ul>${lejos.map(li).join("")}</ul></details>` : "");
  }
  /** Las respuestas del estudiante que más empujaron esta carrera y las que menos encajan. */
  function razones(id, R) {
    const a = [], c = [], vistos = new Set();
    for (const [t, w] of pesos(W[id][0]).sort((x, y) => y[1] - x[1])) for (const d of R.de[t] || []) {
      if (vistos.has(d.frase)) continue;
      if (d.v >= .67) { a.push([w * d.w * d.v, d]); vistos.add(d.frase); }
      else if (d.v < .31 && w >= 2 && d.w === 3) { c.push([w * (1 - d.v), d]); vistos.add(d.frase); }
    }
    const top = l => l.sort((x, y) => y[0] - x[0]).map(x => x[1]);
    return { favor: top(a).slice(0, 5), contra: top(c).slice(0, 2) };
  }
  const cita = d => `<li><span class="voc-r${d.fuerte === "Elegiste" ? " el" : ""}">${d.fuerte}</span> ${esc(d.frase)}</li>`;

  // ---------- pantallas ----------
  let est = leer(), pag = 0;
  const PAGS = PARTES.length + 1, total = ITEMS.length + SITUA.length;
  const cuenta = () => Object.keys(est.r || {}).length;
  const desde = p => PARTES.slice(0, p).reduce((a, x) => a + x[2].length, 0);
  const claves = p => p < PARTES.length ? PARTES[p][2].map((_, i) => "g" + (desde(p) + i)) : SITUA.map((_, i) => "s" + i);
  function abrir() {
    est = leer(); est.r ??= {};
    if (cuenta() >= total) return resultado();
    pag = Array.from({ length: PAGS }, (_, i) => i).find(p => claves(p).some(k => est.r[k] === undefined)) || 0;
    pagina(); window.SIM.ver("test");
  }
  function pagina() {
    const sit = pag === PARTES.length, [tit, sub, lista] = sit ? ["Situaciones", "Elige la opción que más se parece a ti", SITUA] : PARTES[pag], d = desde(pag);
    $("test-cuerpo").innerHTML = `<h2 class="titulo" style="margin-bottom:6px">Test de orientación vocacional</h2>
      <p class="origen" style="margin:0 0 14px">${total} preguntas en ${PAGS} partes, unos 10 minutos. Responde lo que de verdad disfrutas, no lo que otros esperan de ti. Tus respuestas se guardan en este dispositivo.</p>
      <div class="voc-pasos">${Array.from({ length: PAGS }, (_, i) => `<i class="${i < pag ? "ya" : i === pag ? "act" : ""}"></i>`).join("")}</div>
      <div class="mini2">Parte ${pag + 1} de ${PAGS}</div><h3 style="margin:2px 0 4px">${esc(tit)}</h3><p style="margin:0 0 14px">${esc(sub)}</p>
      ${sit ? lista.map(([q, ops], i) => `<fieldset class="voc-sit"><legend>${i + 1}. ${esc(q)}</legend><div class="ops-ug">${ops.map(([, t], k) =>
          `<button class="op-ug" aria-checked="${est.r["s" + i] === k}" role="radio" data-voc="s${i}:${k}">${esc(t)}</button>`).join("")}</div></fieldset>`).join("")
        : `<ol class="test-lista">${lista.map(([, t], i) => `<li class="test-preg"><span>${esc(t)}</span><span class="test-ops">${RESP.map(([, n], k) =>
          `<button class="chip" data-voc="g${d + i}:${k}" aria-pressed="${est.r["g" + (d + i)] === k}">${n}</button>`).join("")}</span></li>`).join("")}</ol>`}
      <div class="acciones">${pag ? `<button class="btn" data-vocir="${pag - 1}">← Parte anterior</button>` : ""}
        <button class="btn fuerte" id="voc-sig" data-vocir="${pag + 1}">${pag + 1 === PAGS ? "Ver mis resultados" : "Siguiente parte"} →</button><span class="origen" id="voc-faltan"></span></div>`;
    faltan(); window.scrollTo(0, 0);
  }
  function faltan() { const f = claves(pag).filter(k => est.r[k] === undefined).length; $("voc-sig").disabled = f > 0; $("voc-faltan").textContent = f ? `Te falta${f === 1 ? "" : "n"} ${f} en esta parte.` : ""; }

  function ficha(c, p, k, R) {
    const z = razones(c.id, R), w = pesos(W[c.id][0]).filter(([t, x]) => x >= 2 && R.T[t] >= .5).sort((a, b) => b[1] * R.T[b[0]] - a[1] * R.T[a[0]]).slice(0, 3).map(([t]) => RASGOS[t]);
    const une = l => l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l[0], elige = c.u.length > 0, ya = window.SIM.elegida?.(c.id);
    return `<article class="voc-car${k ? "" : " uno"}"><header><div class="voc-pct" style="--p:${p}"><b>${p} %</b></div><div><div class="mini2">${k ? `${k + 1}.ª opción` : "La carrera que más se acerca a tus gustos"}</div>
        <h3>${esc(c.n)}</h3><p>${esc(W[c.id][1])}</p></div></header>
      <div class="voc-cols"><section><h4>${k < 5 ? "Por qué te la sugerimos" : "Por qué ese porcentaje"}</h4>${w.length ? `<p>Tus respuestas muestran interés por ${une(w)}${k < 5 ? ": es lo central de esta carrera" : ", que también cuenta en esta carrera, pero otras encajan mejor contigo"}.</p>` : ""}
        ${z.favor.length ? `<p class="voc-sub">Lo que respondiste en el test:</p><ul class="voc-ul">${z.favor.map(cita).join("")}</ul>` : ""}
        ${z.contra.length ? `<p class="voc-sub">Piénsalo también: la carrera lo exige y tú respondiste</p><ul class="voc-ul">${z.contra.map(cita).join("")}</ul>` : ""}</section>
      <section><h4>Dónde estudiarla</h4>${universidades(c)}
        ${elige ? `<button class="btn${ya ? "" : " fuerte"}" data-testcar="${c.id}"${ya ? " disabled" : ""}>${ya ? "Ya está en tus carreras" : "Prepararme para esta carrera"}</button>` : `<p class="origen">Todavía no tenemos curso de preparación para el examen de estas universidades.</p>`}</section></div></article>`;
  }
  function resultado() {
    const R = calcular(est.r), l = catalogo().map(c => [c, Math.round(R.puntaje(c.id) * 100), R.puntaje(c.id)]).sort((a, b) => b[2] - a[2]);
    const perfil = Object.entries(LETRA).map(([k, ts]) => { const v = ts.split(" ").map(t => R.T[t]).sort((a, b) => b - a).slice(0, 5); return [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100)]; }).sort((a, b) => b[1] - a[1]);
    const fila = ([c, p]) => `<div class="fila-tema"><span>${esc(c.n)}</span><span class="pista"><i style="width:${p}%"></i></span><b>${p} %</b></div>`;
    const plano = l[0][1] < 50;
    // Carreras de preferencia (las elegidas en la página principal): si no están entre las cinco primeras, igual tienen su ficha.
    const pref = (window.SIM.elegidas?.() || []).map(id => l.findIndex(([c]) => c.id === id)).filter(i => i >= 0);
    const filaPref = i => { const [c, p] = l[i]; return `<div class="fila-tema"><span>${esc(c.n)} <small class="origen">(puesto ${i + 1} de ${l.length})</small></span><span class="pista"><i style="width:${p}%"></i></span><b>${p} %</b></div>`; };
    $("test-cuerpo").innerHTML = `<h2 class="titulo" style="margin-bottom:6px">Tus resultados</h2>
      <p class="origen" style="margin:0 0 16px">El porcentaje mide cuánto coinciden tus respuestas con lo que se hace en cada carrera. No mide tu capacidad ni la probabilidad de ingresar.</p>
      ${plano ? `<div class="aviso"><span>Ninguna carrera pasó del 50 %: marcaste pocas cosas que te gusten. Toma estas sugerencias como un punto de partida y repite el test con calma.</span></div>` : ""}
      ${l.slice(0, 5).map(([c, p], k) => ficha(c, p, k, R)).join("")}
      <section class="seccion"><h3>Tus carreras de preferencia</h3>${pref.length
        ? `<p class="origen">Tu afinidad con cada carrera que elegiste, te haya salido o no entre las cinco primeras.</p><div class="por-tema">${pref.map(filaPref).join("")}</div>
          ${pref.filter(i => i >= 5).map(i => `<details class="sol"><summary>¿Y ${esc(l[i][0].n)}? Tu afinidad es del ${l[i][1]} %: mira por qué y dónde estudiarla</summary>${ficha(l[i][0], l[i][1], i, R)}</details>`).join("")}`
        : `<p class="origen">Todavía no eliges carreras en la página principal. Cuando las elijas, aquí verás tu afinidad con cada una.</p>`}</section>
      <section class="seccion"><h3>Tu perfil</h3><div class="perfil">${perfil.slice(0, 2).map(([k]) => `<div class="ficha"><b>${PERFIL[k][0]}</b><span>${PERFIL[k][1]}</span></div>`).join("")}</div>
        <div class="por-tema" style="margin-top:16px">${perfil.map(([k, p]) => `<div class="fila-tema"><span>${PERFIL[k][0]}</span><span class="pista"><i style="width:${p}%"></i></span><b>${p} %</b></div>`).join("")}</div></section>
      <details class="sol"><summary>Ver las ${l.length} carreras con su porcentaje</summary><div class="por-tema" style="margin-top:12px">${l.map(fila).join("")}</div></details>
      <p class="origen" style="margin-top:18px">Las universidades salen de la oferta que publica cada una, consultada en diciembre de 2026. La lista puede no ser completa (de otras ciudades solo revisamos las carreras de la salud): confirma la oferta vigente antes de inscribirte.
        Este test es una guía según tus gustos, no una evaluación psicológica: conversa también con tu familia y con el orientador de tu colegio.</p>
      <div class="acciones"><button class="btn fuerte" id="voc-imprimir">Imprimir o guardar en PDF</button><button class="btn" id="test-otra">Repetir el test</button><button class="btn" data-ir="inicio">Volver al inicio</button></div>`;
    window.SIM.ver("test"); window.scrollTo(0, 0);
  }
  $("test-cuerpo")?.addEventListener("click", e => {
    const v = e.target.closest("[data-voc]"), ir = e.target.closest("[data-vocir]"), car = e.target.closest("[data-testcar]");
    if (v) { const [k, n] = v.dataset.voc.split(":"); est.r[k] = +n; guardar(est);
      v.parentElement.querySelectorAll("[data-voc]").forEach(b => b.setAttribute(b.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", String(b === v))); faltan(); }
    else if (ir) { const p = +ir.dataset.vocir; if (p >= PAGS) { cuenta() >= total ? resultado() : abrir(); } else { pag = p; pagina(); } }
    else if (e.target.id === "test-otra") { if (confirm("¿Repetir el test? Se borrarán tus respuestas anteriores.")) { est = { r: {} }; guardar(est); pag = 0; pagina(); } }
    else if (e.target.id === "voc-imprimir") window.print();
    else if (car) window.SIM.elegirCarrera(car.dataset.testcar);
  });
  window.TESTVOC = { abrir, total, _: { calcular, W, ITEMS, SITUA, RASGOS, pesos, catalogo, EXTRA } };
})();
