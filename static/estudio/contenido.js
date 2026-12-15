// Survey content: structure, answer keys and Spanish texts. English and French: contenido.en.js, contenido.fr.js,
// with the same keys and option values (same answers stored in every language). Source: ~/Doctorado/ICMI/surveys/pre_session_survey.md (approved PDF,
// 2026-12-10). Thesis statements: ~/Doctorado/Kialo/output/selection/chosen_claims_en_es.md.
// The answer keys below are the column names of the CSV export: change a key only before data collection starts.
window.ESTUDIO = (function () {
  // Stance scale: -STANCE_MAX (strongly disagree) .. +STANCE_MAX (strongly agree), 0 = neutral. Used for the
  // participant's own stance (pre and post) and the stance given to the others (post). Was 7 until 2026-12-15.
  const STANCE_MAX = 2;
  const VERSION_DATE = "2026-12-15";  // change it whenever a text or a scale changes
  // Claims shown after the central statement. Still to be chosen (protocol §12.3): replace the placeholders,
  // keeping the same order and wording as the paper/PDF version.
  const PLACEHOLDER_CLAIMS = [1, 2, 3, 4, 5].map((i) => `[Afirmación ${i}: por definir]`);

  const theses = {
    ibu: { theme: "el ingreso básico universal",
      statement: "Los países ricos deberían otorgar a sus ciudadanos un ingreso básico universal (IBU)." },
    refugiados: { theme: "la acogida de refugiados",
      statement: "Los países de altos ingresos deberían acoger un número significativo de refugiados." },
    carceles: { theme: "las cárceles",
      statement: "El foco principal de las cárceles debería ser la rehabilitación y la reinserción, no el castigo." },
    servicio: { theme: "el servicio obligatorio",
      statement: "Debería introducirse el servicio comunitario/militar obligatorio." },
    drogas_prohibir: { theme: "la política de drogas",
      statement: "Prohibir la producción, distribución, posesión y consumo de todas las drogas." },
    drogas_medicinal: { theme: "la política de drogas",
      statement: "Permitir el uso de drogas exclusivamente con fines medicinales." },
    drogas_legalizar: { theme: "la política de drogas",
      statement: "Legalizar la mayoría de las drogas, pero con condiciones y controles que garanticen la seguridad de los consumidores." },
    drogas_despenalizar: { theme: "la política de drogas",
      statement: "Despenalizar la posesión y el consumo personal de todas las drogas." },
    estado_mundial: { theme: "la idea de un Estado mundial",
      statement: "Todas las naciones deberían unirse para formar un único Estado mundial." },
  };
  for (const t of Object.values(theses)) if (!t.claims) t.claims = PLACEHOLDER_CLAIMS.slice();

  // Statements of one thesis: T (central) first, then claims 1..n. Uses the Spanish texts unless given others.
  function statements(thesisId, from) {
    const t = (from || theses)[thesisId];
    return [{ id: "T", text: t.statement }].concat(t.claims.map((text, i) => ({ id: String(i + 1), text })));
  }

  const options = {
    familiarity: [[1, "Nunca"], [2, "Un poco", "alguna vez al año"], [3, "Algo", "todos los meses"],
      [4, "Bastante", "varias veces al mes"], [5, "Mucho", "todas las semanas"]],
    gender: [["mujer", "Mujer"], ["hombre", "Hombre"], ["no_binario", "No binario"],
      ["describe", "Prefiero describirlo:"], ["na", "Prefiero no decir"]],
    education: [["media", "Educación media"], ["tecnica", "Técnico-profesional"],
      ["pregrado", "Universitaria (pregrado)"], ["magister", "Magíster"], ["doctorado", "Doctorado"]],
    // Political positions to rank: value, label, hint. Same order in every language (alphabetical in Spanish).
    positions: [
      ["centrismo", "Centrismo", "entre la izquierda y la derecha"],
      ["conservadurismo", "Conservadurismo", "tradición, orden y cambios graduales"],
      ["ecologismo", "Ecologismo", "el medioambiente como prioridad"],
      ["liberalismo", "Liberalismo", "libertades individuales y libre mercado"],
      ["nacionalismo", "Nacionalismo", "la nación y su identidad primero"],
      ["socialdemocracia", "Socialdemocracia", "economía de mercado con un Estado de bienestar fuerte"],
      ["socialismo", "Socialismo", "propiedad colectiva y menos desigualdad"],
    ],
    // Post-session 4a
    naturalness: [[1, "Nada natural"], [2, "Un poco"], [3, "Algo"], [4, "Bastante"], [5, "Completamente natural"]],
  };
  const SEATS = ["A", "B", "C", "D", "E"];

  // CSV columns, in order, for one thesis.
  function answerKeys(thesisId) {
    const ids = statements(thesisId).map((s) => s.id);
    return ["consent"]
      .concat(ids.map((i) => `stance_${i}`))
      .concat(ids.flatMap((i) => [`sure_${i}`, `important_${i}`]))
      .concat(["familiarity", "familiarity_text", "age", "gender", "gender_text", "birth_country", "residence_country",
        "native_languages", "education", "occupation",
        "pol_rank_1", "pol_rank_2", "pol_rank_3", "pol_other", "pol_interest"]);
  }

  // Post-session CSV columns, in order. Seat columns always cover A–E (the participant's own seat stays empty).
  function postAnswerKeys(thesisId) {
    const ids = statements(thesisId).map((s) => s.id);
    return ids.map((i) => `stance_${i}`)
      .concat(ids.map((i) => `change_${i}`), ["change_reason"])
      .concat(SEATS.map((x) => `others_stance_${x}`), SEATS.map((x) => `others_ideology_${x}`))
      .concat(SEATS.map((x) => `closeness_${x}`), ["naturalness", "unsaid_argument", "comments"]);
  }

  // Post-session survey text. Source: ~/Doctorado/ICMI/surveys/post_session_survey.md (approved 2026-12-10).
  const post = {
    title: "Encuesta posterior al debate",
    introTitle: "Antes de comenzar",
    // Parts and sections, as in the paper version
    parts: [
      "Parte 1. Tu opinión",
      "Parte 2. Las otras personas",
      "Parte 3. Las otras personas y tú",
      "Parte 4. Comentarios",
    ],
    steps: {
      stance: "1a. Tu opinión ahora",
      change: "1b. ¿Cambió tu opinión?",
      others_stance: "2a. Su postura al final de la conversación",
      others_ideology: "2b. Su cercanía ideológica contigo",
      closeness: "3a. Su relación contigo antes de hoy",
    },
    welcome: (minutes) => `Gracias por participar en el debate. Esta encuesta toma ${minutes}.`,
    seatMap: "Plano de asientos",
    minutes: "entre 15 y 20 minutos",
    intro: [
      "Responde lo que piensas ahora. No intentes recordar lo que respondiste en la primera encuesta.",
      "No hay respuestas correctas ni incorrectas.",
      "Tus respuestas son confidenciales y se guardan con un código de participante.",
    ],
    seatInfo: (seat) => `Tu asiento es el ${seat}. A las demás personas las identificamos por la letra de su asiento.`,
    stanceIntro: "Para cada afirmación, marca cuánto estás de acuerdo o en desacuerdo con ella ahora, después del debate.",
    changeIntro: "Para cada afirmación, ¿cuánto sientes que cambió tu opinión durante el debate?",
    changeAnchors: ["No cambió nada", "Cambió completamente"],
    changeReason: "Si tu opinión cambió, ¿qué te hizo cambiar? Puedes mencionar un argumento y el asiento de la " +
      "persona que lo dijo.",
    optional: "(opcional)",
    othersStanceIntro: "Al final de la conversación, ¿dónde posicionas a cada una de las otras personas respecto de la afirmación central?",
    othersIdeologyIntro: "En una escala de 1 a 5, ¿qué tan cerca de ti crees que está ideológicamente cada una de las otras personas?",
    othersIdeologyAnchors: ["Nada cerca", "Muy cerca"],
    cantTell: "No sé",
    seat: (x) => `Asiento ${x}`,
    closenessIntro: "Antes de hoy, ¿qué tan cercana era tu relación con cada una de las otras personas?",
    closenessAnchors: ["Nada cercana", "Muy cercana"],
    didNotKnow: "No la conocía antes de hoy",
    naturalness: "¿Qué tan natural se sintió el debate, considerando las cámaras y los micrófonos?",
    unsaid: "¿Sientes que algún argumento no se dijo en el debate? Si es así, ¿cuál? ¿Querías decirlo tú? ¿Por qué no lo hiciste?",
    comments: "¿Hay algo más que quieras contarnos sobre el debate?",
    thanks: "¡Gracias por tu participación!",
  };

  const text = {
    title: "Encuesta previa al debate",
    // Parts and sections, as in the paper version
    parts: [
      "Parte 0. Antes de comenzar",
      "Parte 1. Tu opinión sobre el tema",
      "Parte 2. Sobre ti",
    ],
    steps: {
      stance: "1a. Tu postura",
      hold: "1b. Cómo sostienes estas opiniones",
      familiarity: "1c. Tu cercanía con el tema",
      about: "2a. Información general",
      politics: "2b. Opiniones políticas",
    },
    welcome: (minutes, theme) => `Gracias por participar en este estudio. Esta encuesta toma ${minutes}. Te preguntamos tu ` +
      `opinión sobre algunas afirmaciones sobre ${theme}, y algunos datos sobre ti.`,
    study: "Estudio de debates en grupo",
    minutes: "entre 15 y 20 minutos",
    intro: [
      "No hay respuestas correctas ni incorrectas. Queremos saber lo que piensas.",
      "Tus respuestas son confidenciales. Se guardan con un código de participante, nunca con tu nombre.",
      "Todas las preguntas son obligatorias. En las más personales puedes elegir “Prefiero no decir”.",
    ],
    consentInfo: "Tus respuestas a esta encuesta se usan para formar los grupos de discusión y como datos de " +
      "investigación. El formulario completo de consentimiento informado se leerá y firmará el día del debate, " +
      "antes de comenzar cualquier grabación.",
    consentBox: "Leí la información anterior y acepto responder esta encuesta.",
    stanceIntro: "Para cada afirmación, marca cuánto estás de acuerdo o en desacuerdo con ella en este momento.",
    stanceAnchors: ["Muy en desacuerdo", "Ni de acuerdo ni en desacuerdo", "Muy de acuerdo"],
    holdIntro: "Para cada afirmación, ¿cuánta seguridad tienes en tu opinión, y qué tan importante es el tema para ti?",
    sure: "Seguridad en tu opinión",
    important: "Importancia del tema para ti",
    holdAnchors: ["Nada", "Mucho"],
    familiarity: (theme) => `Antes de hoy, ¿cuánto habías pensado o conversado sobre ${theme}?`,
    age: "Edad (años)",
    ageRange: (a, b) => `La edad debe estar entre ${a} y ${b} años.`,
    gender: "Género",
    genderDescribe: "Describe tu género",
    birthCountry: "País de nacimiento",
    residenceCountry: "País donde vives",
    nativeLanguages: "Lengua(s) materna(s)",
    education: "Máximo nivel educacional completado",
    occupation: "Ocupación actual o área de estudio",
    familiarityText: "Si quieres, cuéntanos más sobre tu cercanía con este tema.",
    optional: "(opcional)",
    positions: "¿Qué posiciones políticas sientes más cercanas? Ordena las 3 primeras, donde 1 es la más cercana.",
    positionsHelp: "Es posible que tu posición personal no esté en la lista. Aun así, elige y ordena las 3 que sientas más cercanas. Toca una opción para darle el siguiente lugar, y tócala de nuevo para quitarla.",
    positionsMissing: "Ordena 3 posiciones políticas o elige “Prefiero no decir”.",
    positionOther: "Si te identificas con una posición que no está en la lista, escríbela aquí.",
    interestAnchors: ["Nada", "Ni poco ni mucho", "Mucho"],
    preferNot: "Prefiero no decir",
    interest: "¿Cuánto te interesa la política?",
    thanks: "¡Gracias! Te contactaremos para confirmar la fecha del debate.",
  };

  // Page texts: login, "Tus encuestas", navigation and messages.
  const ui = {
    locale: "es-CL",
    pageTitle: "Encuestas del estudio",
    language: "Idioma",
    loading: "Cargando…",
    demo: "DEMO: no se envía nada",
    exit: "Salir",
    // Shown before starting each survey
    noBack: ["Tómate tu tiempo y lee con calma.", "Una vez que avances a la página siguiente, no podrás volver atrás " +
      "ni cambiar tus respuestas."],
    noBackShort: "Revisa tus respuestas: no podrás volver a esta página.",
    start: "Comenzar",
    next: "Siguiente",
    step: (i, n) => `Paso ${i} de ${n}`,
    missing: "Responde todas las preguntas para continuar. Las que faltan están marcadas.",
    sendTitle: "Enviar",
    send: "Enviar respuestas",
    sending: "Enviando…",
    incomplete: "Falta responder algunas preguntas.",
    goPending: "Ir a la primera pendiente",
    allDone: "Respondiste todas las preguntas.",
    sendFinal: "Una vez enviadas, las respuestas no se pueden cambiar.",
    expiredKept: "Tu sesión expiró. Vuelve a ingresar con tu código: tus respuestas siguen guardadas en esta pestaña.",
    sendFailed: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo. Tus respuestas siguen guardadas en esta pestaña.",
    loginIntro: "Ingresa tu código personal para responder tus encuestas.",
    code: "Código de acceso",
    codeHelp: "Es el código que te enviamos por correo. Puedes escribirlo con o sin guion.",
    enter: "Entrar",
    captchaLoad: "No se pudo cargar la verificación de seguridad. Recarga la página.",
    captchaWait: "Espera un momento a que termine la verificación de seguridad.",
    captchaFailed: "No pudimos completar la verificación de seguridad. Inténtalo de nuevo.",
    badCode: "Código incorrecto. Revisa que lo escribiste igual que en el correo.",
    locked: (time) => "Por seguridad, el ingreso quedó bloqueado por demasiados intentos" + (time ? ` hasta las ${time}` : "") +
      ". Si necesitas entrar antes, escríbenos al correo desde el que recibiste tu código.",
    noConnection: "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.",
    homeTitle: "Tus encuestas",
    homeFailed: "No pudimos cargar tus encuestas. Revisa tu conexión y recarga la página.",
    expired: "Tu sesión expiró. Vuelve a ingresar con tu código.",
    badThesis: "Hay un problema con tu inscripción. Escríbenos para revisarlo.",
    doneText: "Enviada. ¡Gracias!",
    available: "Disponible",
    answer: "Responder",
    done: "Enviada",
    notYet: "Aún no",
    postClosed: "Se habilita al terminar el debate.",
    already: "Esta encuesta ya había sido enviada.",
    autoExit: ["Por seguridad, la sesión se cerrará sola en ", " segundos."],
    seeSurveys: "Ver mis encuestas",
  };

  const LANGS = { es: "Español", en: "English", fr: "Français" };
  const packs = { es: { theses, options, text, post, ui } };
  // Called by contenido.en.js and contenido.fr.js: { theses, placeholder(i), options, text, post, ui }.
  function add(lang, pack) {
    for (const t of Object.values(pack.theses)) if (!t.claims) t.claims = PLACEHOLDER_CLAIMS.map((_, i) => pack.placeholder(i + 1));
    packs[lang] = pack;
  }
  // Everything a survey needs in one language (Spanish if the language is unknown).
  function inLang(lang) {
    const l = packs[lang] ? lang : "es", p = packs[l];
    return Object.assign({ lang: l, SEATS, STANCE_MAX, statements: (id) => statements(id, p.theses), answerKeys, postAnswerKeys,
      version: { pre: `pre-${l}-${VERSION_DATE}`, post: `post-${l}-${VERSION_DATE}` } }, p);
  }

  return { theses, statements, options, answerKeys, postAnswerKeys, text, post, ui, SEATS, STANCE_MAX, VERSION_DATE, LANGS,
    add, in: inLang };
})();
