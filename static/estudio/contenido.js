// Survey content: structure, answer keys and Spanish texts. English and French: contenido.en.js, contenido.fr.js,
// with the same keys and option values (same answers stored in every language). Source: ~/Doctorado/ICMI/surveys/pre_session_survey.md (approved PDF,
// 2026-12-10). Thesis statements: ~/Doctorado/Kialo/output/selection/chosen_claims_en_es.md.
// The answer keys below are the column names of the CSV export: change a key only before data collection starts.
window.ESTUDIO = (function () {
  // Stance scale: -STANCE_MAX (strongly disagree) .. +STANCE_MAX (strongly agree), 0 = neutral. Used for the
  // participant's own stance (pre and post) and the stance given to the others (post). Was 7 until 2026-12-15.
  const STANCE_MAX = 2;
  const VERSION_DATE = "2026-12-21";  // change it whenever a text or a scale changes (drafts saved with another date are not resumed)
  // Claims shown after the central statement: N_CLAIMS = 10 per thesis (decided 2026-12-18, = Kialo selection N),
  // chosen 2026-12-19 (Kialo/output/selection/survey_claims.json). Placeholders only fill a thesis without claims,
  // keeping the same order and wording as the paper/PDF version.
  const N_CLAIMS = 10;
  const PLACEHOLDER_CLAIMS = Array.from({ length: N_CLAIMS }, (_, i) => i + 1).map((i) => `[Afirmación ${i}: por definir]`);

  const theses = {
    ibu: { theme: "el ingreso básico universal",
      statement: "Los países ricos deberían otorgar a sus ciudadanos un ingreso básico universal (IBU).",
      statementInfo: { label: "¿Qué es un IBU?", text: "Un ingreso básico universal (IBU) es una suma de dinero que el Estado paga regularmente a cada persona, sin condiciones: la recibe todo el mundo, trabaje o no y sin importar cuánto gane." },
      // Kialo discussion 1634: Previous choice (B · Most voted), edited: -1.5.3.1 -1.2.4 +1.4.5 +1.2.3. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Un IBU podría erosionar los incentivos personales y sociales a la responsabilidad financiera, la superación personal y el trabajo duro; al menos para algunas personas.",  // 1.4 (con)
        "Un IBU reduciría las tasas de delincuencia.",  // 1.1 (pro)
        "Los IBU tendrían efectos económicos negativos en los países que los implementen.",  // 1.2 (con)
        "Un IBU aumentaría el sentido de derecho adquirido de las personas y les haría más difícil ver el valor del trabajo duro.",  // 1.4.3 (con)
        "Un IBU mejoraría la vida de muchas personas.",  // 1.6 (pro)
        "Un IBU provocaría una mayor inflación.",  // 1.2.1 (con)
        "Aunque un gobierno que introduce un IBU parece ayudar a los pobres a corto plazo, a largo plazo puede perjudicarlos al quitarles el incentivo para trabajar y desarrollar las habilidades necesarias para ser autosuficientes.",  // 1.4.4 (con)
        "Un IBU atraería más inmigración ilegal, lo que normalmente conlleva un aumento de la delincuencia.",  // 1.1.1 (con)
        "Algunas personas pueden estar motivadas por factores psicológicos y sociológicos, y no solo por factores externos. Por eso, es menos probable que un IBU cambie sustancialmente su comportamiento.",  // 1.4.5 (pro)
        "Los IBU aumentarían la productividad de los trabajadores.",  // 1.2.3 (pro)
      ] },
    refugiados: { theme: "la acogida de refugiados",
      statement: "Los países de altos ingresos deberían acoger un número significativo de refugiados.",
      // Kialo discussion 2214: Previous choice (D · Main threads), edited: -1.1.6 -1.5.2 -1.3.4 +1.4.3.2.1.1.2 +1.4.3.2.1.1.1 +1.4.3. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Existen mejores alternativas para ayudar a los refugiados que que los países de altos ingresos los acojan.",  // 1.4 (con)
        "Los países no tienen ninguna obligación con personas que no son sus ciudadanos o residentes.",  // 1.2 (con)
        "Acoger refugiados tiene consecuencias económicas, sanitarias y de seguridad negativas para los países de acogida.",  // 1.1 (con)
        "Debido a la situación particularmente precaria y vulnerable de los refugiados, los países de altos ingresos tienen la obligación moral de acogerlos.",  // 1.5 (pro)
        "A largo plazo, a la humanidad le conviene que los países de altos ingresos acojan refugiados.",  // 1.3 (pro)
        "Los países de altos ingresos podrían, en cambio, aumentar sus donaciones a la Agencia de la ONU para los Refugiados (ACNUR).",  // 1.4.1 (con)
        "Como parte de una comunidad global, todos somos ciudadanos del mundo y tenemos responsabilidades morales mutuas que trascienden las fronteras nacionales.",  // 1.2.4 (pro)
        "Que las personas estén dispuestas a correr grandes riesgos para pedir asilo en países de altos ingresos sugiere que las situaciones de las que huyen son particularmente peligrosas, y que huir de ellas puede causar menos daño en total.",  // 1.4.3.2.1.1.2 (pro)
        "La forma de evitar que los refugiados hagan viajes largos y difíciles, y el daño que estos viajes les causan, no es negarles la entrada a los países de altos ingresos, sino organizarles un paso seguro para llegar a ellos.",  // 1.4.3.2.1.1.1 (pro) adapted
        "Los países de altos ingresos podrían pagar a países de menores ingresos, geográficamente más cercanos a los países de origen de los refugiados, para que los acojan.",  // 1.4.3 (con)
      ] },
    carceles: { theme: "las cárceles",
      statement: "El foco principal de las cárceles debería ser la rehabilitación y la reinserción, no el castigo.",
      // Kialo discussion 2903: Previous choice (B · Most voted), no edits. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Apartar a un preso de la sociedad busca proteger al público impidiendo nuevos delitos y castigar al infractor por su conducta delictiva.",  // 1.4 (con)
        "Es más moral que las cárceles se enfoquen en la rehabilitación que en el castigo.",  // 1.2 (pro)
        "La amenaza del castigo es una forma eficaz de disuadir a quienes delinquirían por primera vez.",  // 1.3 (con)
        "La rehabilitación reduce la probabilidad de que un delincuente reincida, lo que aporta el mayor beneficio a la comunidad.",  // 1.1 (pro)
        "Si el foco está en la rehabilitación, a las víctimas de delitos se les niega la justicia. El castigo es necesario para respetar su sufrimiento.",  // 1.5 (con)
        "Está demostrado que la disuasión basada en el castigo es ineficaz para disuadir a potenciales delincuentes de cometer delitos.",  // 1.3.5 (pro)
        "La criminología clásica sugiere que el castigo es la forma más rápida de cambiar la conducta. Por lo tanto, el castigo debería ser el medio preferido para disuadir delitos futuros.",  // 1.3.4 (con)
        "El deseo de hacer sufrir a otros es inhumano y no tiene cabida en la sociedad moderna.",  // 1.5.4 (pro)
        "La rehabilitación puede fingirse.",  // 1.1.2.4.1 (con)
        "Que la rehabilitación sea difícil de medir objetivamente no es un argumento contra su uso, sino solo un reconocimiento de lo difícil que es implementarla.",  // 1.1.2.4.6 (pro)
      ] },
    servicio: { theme: "el servicio obligatorio",
      statement: "Debería introducirse el servicio comunitario/militar obligatorio.",
      // Kialo discussion 2854: Previous choice (B · Most voted), edited: -1.6.11 +1.1.8; 1.2 reworded. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "El servicio obligatorio es una vulneración injusta del derecho de los ciudadanos a la libertad y la autodeterminación.",  // 1.6 (con)
        "El servicio obligatorio es un derroche de recursos.",  // 1.3 (con)
        "Introducir el servicio comunitario obligatorio traería muchos beneficios a la sociedad.",  // 1.7 (pro)
        "Los ciudadanos tienen el deber moral de servir a su sociedad a cambio de los diversos derechos y privilegios que esta les otorga.",  // 1.4 (pro)
        "Hacer el servicio comunitario/militar aporta beneficios a las personas que participan.",  // 1.1 (pro)
        "Las personas obligadas a hacer el servicio militar o comunitario contra su voluntad no realizarán su trabajo correctamente; es decir, son poco confiables.",  // 1.2 (con) adapted
        "El servicio obligatorio les quita a las personas dos años de su vida, durante los cuales se ve muy afectada su capacidad de hacer cosas importantes, como desarrollarse y mantener sus círculos sociales.",  // 1.6.9 (con)
        "Muchos ciudadanos son oprimidos por sus Estados. Las minorías étnicas, las mujeres y otros grupos sufren por el patriarcado arraigado, el racismo y sistemas de privilegio que los excluyen. Estos ciudadanos no tienen el deber moral de servir a un Estado cómplice o pasivo ante su marginación.",  // 1.4.1 (con)
        "Servir a la sociedad expone al conscripto a cualidades altruistas y a expresiones de gratitud. Estas experiencias ayudan a construir un vínculo moral apasionado con la humanidad y con la comunidad.",  // 1.7.3.3 (pro)
        "El servicio forzado puede ser muy dañino para quienes lo hacen sin quererlo.",  // 1.1.8 (con)
      ] },
  };
  for (const t of Object.values(theses)) if (!t.claims) t.claims = PLACEHOLDER_CLAIMS.slice();

  // Statements of one thesis: T (central) first, then claims 1..n. Uses the Spanish texts unless given others.
  function statements(thesisId, from) {
    const t = (from || theses)[thesisId];
    // A claim is a string, or { text, info } when a term needs explaining: info = { label, text }, shown behind an
    // info toggle. The central statement can have one too (statementInfo).
    return [{ id: "T", text: t.statement, info: t.statementInfo }].concat(t.claims.map((c, i) => (typeof c === "string"
      ? { id: String(i + 1), text: c } : { id: String(i + 1), text: c.text, info: c.info })));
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
  };
  const SEATS = ["A", "B", "C", "D", "E"];

  // CSV columns, in order, for one thesis.
  function answerKeys(thesisId) {
    const ids = statements(thesisId).map((s) => s.id);
    return ["consent"]
      .concat(Array.from({ length: 44 }, (_, i) => bfiKey(i + 1)))
      .concat(ids.map((i) => `stance_${i}`), ["sure_T"])  // certainty only for the central statement (2026-12-21)
      .concat(ids.filter((i) => i !== "T").flatMap((i) => [`relevance_${i}`, `persuasive_${i}`]))
      .concat(["familiarity", "familiarity_text", "age", "gender", "gender_text", "birth_country", "residence_country",
        "native_languages", "education", "occupation",
        "pol_rank_1", "pol_rank_2", "pol_rank_3", "pol_other", "pol_interest"]);
  }

  // Post-session CSV columns, in order. Seat columns always cover A–E (the participant's own seat stays empty).
  function postAnswerKeys(thesisId) {
    const ids = statements(thesisId).map((s) => s.id);
    return ids.map((i) => `stance_${i}`).concat(["sure_T"])  // certainty on T, as in the pre (2026-12-21)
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
    naturalnessAnchors: ["Nada natural", "Completamente natural"],
    unsaid: "¿Sientes que algún argumento no se dijo en el debate? Si es así, ¿cuál? ¿Querías decirlo tú? ¿Por qué no lo hiciste?",
    comments: "¿Hay algo más que quieras contarnos sobre el debate?",
    thanks: "¡Gracias por tu participación!",
  };

  const text = {
    title: "Encuesta previa al debate",
    // Parts and sections, as in the paper version
    parts: [
      "Parte 0. Antes de comenzar",
      "Parte 1. Tu personalidad",
      "Parte 2. Tu opinión sobre el tema",
      "Parte 3. Sobre ti",
    ],
    steps: {
      bfi1: "1a. Cómo te ves (1 de 2)",
      bfi2: "1b. Cómo te ves (2 de 2)",
      thesis: "2a. La afirmación central",
      claims: "2b. Tu postura sobre los argumentos",
      quality: "2c. Relevancia y persuasividad de los argumentos",
      familiarity: "2d. Tu cercanía con el tema",
      about: "3a. Información general",
      politics: "3b. Opiniones políticas",
    },
    welcome: (minutes, theme) => `Gracias por participar en este estudio. Esta encuesta toma ${minutes}. Te preguntamos tu ` +
      `opinión sobre algunas afirmaciones sobre ${theme}, y algunos datos sobre ti.`,
    study: "Estudio de debates en grupo",
    minutes: "entre 20 y 30 minutos",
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
    // Part 2 of the pre (2026-12-21): every scale with its 5 labels
    stanceAnchors5: ["Totalmente en desacuerdo", "En desacuerdo", "Neutral", "De acuerdo", "Totalmente de acuerdo"],
    thesisQ: "¿Cuál es tu postura frente a la siguiente afirmación?",
    sureQ: "¿Qué tan seguro/a estás de tu postura sobre este tema?",
    sureAnchors: ["Nada seguro/a", "Poco seguro/a", "Moderadamente seguro/a", "Bastante seguro/a", "Totalmente seguro/a"],
    claimsIntro: "A continuación verás 10 argumentos relacionados con el tema. Para cada uno, distingue entre: (1) si estás " +
      "personalmente de acuerdo, (2) qué tan relevante es para discutir el tema, incluso si no estás de acuerdo, y (3) qué tan " +
      "convincente te resulta como argumento. En esta página, solo (1); en la siguiente, (2) y (3).",
    thesisRef: "Afirmación central:",
    claimStanceQ: "¿Qué tan de acuerdo o en desacuerdo estás con esta afirmación?",
    qualityIntro: "Ahora, los mismos 10 argumentos. Para cada uno, independientemente de si estás de acuerdo o no, indica (2) " +
      "qué tan relevante es para discutir el tema y (3) qué tan convincente te resulta como argumento.",
    relevanceQ: "Independientemente de tu postura personal, ¿qué tanto contribuye este argumento a resolver o decidir sobre el tema principal?",
    relevanceAnchors: ["Nada relevante", "Poco relevante", "Moderadamente relevante", "Bastante relevante", "Muy relevante"],
    persuasiveQ: "¿Qué tan convincente te parece este argumento para apoyar o refutar la tesis principal?",
    persuasiveAnchors: ["Nada convincente", "Poco convincente", "Moderadamente convincente", "Bastante convincente", "Muy convincente"],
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
    interestAnchors: ["Nada", "Mucho"],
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
    savesNote: "Tus respuestas se guardan cada vez que avanzas: si sales, puedes volver a entrar con tu código y continuar donde quedaste.",
    saveFailed: "No pudimos guardar tus respuestas en el servidor (revisa tu conexión). Siguen guardadas en esta pestaña y se volverá a intentar al avanzar.",
    inProgress: "En curso: puedes continuar donde quedaste.",
    continueSurvey: "Continuar",
  };

  // Big Five Inventory (44 items, 1–5). Source: Benet-Martínez & John (1998), JPSP 75(3), Appendix (Spanish BFI, © 1996 O. P. John and V. Benet-Martínez); verbatim, Spanish order.
  // [n, text]: n = item number in the English BFI (answer key bfi_NN, same in every language); shown in this order.
  const bfi = {
    instructions: "Las siguientes expresiones le describen a usted con más o menos precisión. Por ejemplo, ¿está de acuerdo en que usted es alguien “chistoso, a quien le gusta bromear”? Por favor escoja un número para cada una de las siguientes expresiones, indicando así hasta qué punto está de acuerdo o en desacuerdo en cómo le describe a usted.",
    stem: "Me veo a mí mismo-a como alguien que…",
    labels: ["Muy en desacuerdo", "Ligeramente en desacuerdo", "Ni de acuerdo ni en desacuerdo", "Ligeramente de acuerdo", "Muy de acuerdo"],
    items: [
        [1, "es bien hablador"],
        [2, "tiende a ser criticón"],
        [3, "es minucioso en el trabajo"],
        [4, "es depresivo, melancólico"],
        [5, "es original, se le ocurren ideas nuevas"],
        [6, "es reservado"],
        [7, "es generoso y ayuda a los demás"],
        [8, "puede a veces ser algo descuidado"],
        [9, "es calmado, controla bien el estrés"],
        [10, "tiene intereses muy diversos"],
        [11, "está lleno de energía"],
        [35, "prefiere trabajos que son rutinarios"],
        [12, "inicia disputas con los demás"],
        [13, "es un trabajador cumplidor, digno de confianza"],
        [14, "con frecuencia se pone tenso"],
        [21, "tiende a ser callado"],
        [30, "valora lo artístico, lo estético"],
        [18, "tiende a ser desorganizado"],
        [24, "es emocionalmente estable, difícil de alterar"],
        [20, "tiene una imaginación activa"],
        [28, "persevera hasta terminar el trabajo"],
        [37, "es a veces maleducado con los demás"],
        [25, "es inventivo"],
        [22, "es generalmente confiado"],
        [23, "tiende a ser flojo, vago"],
        [19, "se preocupa mucho por las cosas"],
        [31, "es a veces tímido, inhibido"],
        [17, "es indulgente, no le cuesta perdonar"],
        [33, "hace las cosas de manera eficiente"],
        [29, "es temperamental, de humor cambiante"],
        [15, "es ingenioso, analítico"],
        [16, "irradia entusiasmo"],
        [27, "es a veces frío y distante"],
        [38, "hace planes y los sigue cuidadosamente"],
        [34, "mantiene la calma en situaciones difíciles"],
        [40, "le gusta reflexionar, jugar con las ideas"],
        [32, "es considerado y amable con casi todo el mundo"],
        [39, "se pone nervioso con facilidad"],
        [44, "es educado en arte, música, o literatura"],
        [26, "es asertivo, no teme expresar lo que quiere"],
        [42, "le gusta cooperar con los demás"],
        [43, "se distrae con facilidad"],
        [36, "es extrovertido, sociable"],
        [41, "tiene pocos intereses artísticos"],
      ],
  };

  // BFI scoring key (English item numbers, as in the answer keys bfi_NN); R = reverse-scored (6 − answer). Scores are
  // computed in the analysis, not here. Matches Benet-Martínez & John (1998), Table 3, mapped to the English numbering.
  const BFI_KEY = {
    E: [1, "6R", 11, 16, "21R", 26, "31R", 36],
    A: ["2R", 7, "12R", 17, 22, "27R", 32, "37R", 42],
    C: [3, "8R", 13, "18R", "23R", 28, 33, 38, "43R"],
    N: [4, "9R", 14, 19, "24R", 29, 34, "39R"],
    O: [5, 10, 15, 20, 25, 30, "35R", 40, "41R", 44],
  };
  const bfiKey = (n) => `bfi_${String(n).padStart(2, "0")}`;

  const LANGS = { es: "Español", en: "English", fr: "Français" };
  const packs = { es: { theses, options, text, post, ui, bfi } };
  // Called by contenido.en.js and contenido.fr.js: { theses, placeholder(i), options, text, post, ui }.
  function add(lang, pack) {
    for (const t of Object.values(pack.theses)) if (!t.claims) t.claims = PLACEHOLDER_CLAIMS.map((_, i) => pack.placeholder(i + 1));
    // French: no validated BFI text yet (BFI-Fr, Plaisant et al., 2010, to be obtained): English items until then.
    if (!pack.bfi) pack.bfi = Object.assign({ pending: true }, packs.en ? packs.en.bfi : bfi);
    packs[lang] = pack;
  }
  // Everything a survey needs in one language (Spanish if the language is unknown).
  function inLang(lang) {
    const l = packs[lang] ? lang : "es", p = packs[l];
    return Object.assign({ lang: l, SEATS, STANCE_MAX, bfiKey, statements: (id) => statements(id, p.theses), answerKeys, postAnswerKeys,
      version: { pre: `pre-${l}-${VERSION_DATE}`, post: `post-${l}-${VERSION_DATE}` } }, p);
  }

  return { theses, statements, options, answerKeys, BFI_KEY, bfiKey, postAnswerKeys, text, post, ui, SEATS, STANCE_MAX, VERSION_DATE, LANGS,
    add, in: inLang };
})();
