// Pre-session survey content (Spanish). Source: ~/Doctorado/ICMI/surveys/pre_session_survey.md (approved PDF,
// 2026-12-10). Thesis statements: ~/Doctorado/Kialo/output/selection/chosen_claims_en_es.md.
// The answer keys below are the column names of the CSV export: change a key only before data collection starts.
window.ESTUDIO = (function () {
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

  // Statements of one thesis: T (central) first, then claims 1..n.
  function statements(thesisId) {
    const t = theses[thesisId];
    return [{ id: "T", text: t.statement }].concat(t.claims.map((text, i) => ({ id: String(i + 1), text })));
  }

  const options = {
    familiarity: [[1, "Nunca"], [2, "Un poco"], [3, "Algo"], [4, "Bastante"], [5, "Mucho"]],
    gender: [["mujer", "Mujer"], ["hombre", "Hombre"], ["no_binario", "No binario"],
      ["describe", "Prefiero describirlo:"], ["na", "Prefiero no decir"]],
    education: [["media", "Educación media"], ["tecnica", "Técnico-profesional"],
      ["pregrado", "Universitaria (pregrado)"], ["magister", "Magíster"], ["doctorado", "Doctorado"]],
    // 1 = very interested ... 4 = not at all (ESS coding)
    interest: [[1, "Mucho"], [2, "Bastante"], [3, "Poco"], [4, "Nada"]],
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
      .concat(["familiarity", "age", "gender", "gender_text", "birth_country", "residence_country",
        "native_languages", "education", "occupation", "left_right", "pol_interest"]);
  }

  // Post-session CSV columns, in order. Seat columns always cover A–E (the participant's own seat stays empty).
  function postAnswerKeys(thesisId) {
    const ids = statements(thesisId).map((s) => s.id);
    return ids.map((i) => `stance_${i}`)
      .concat(ids.map((i) => `change_${i}`), ["change_reason"])
      .concat(SEATS.map((x) => `others_stance_${x}`), SEATS.map((x) => `others_lr_${x}`))
      .concat(SEATS.map((x) => `closeness_${x}`), ["naturalness", "comments"]);
  }

  // Post-session survey text. Source: ~/Doctorado/ICMI/surveys/post_session_survey.md (approved 2026-12-10).
  const post = {
    title: "Encuesta posterior al debate",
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
    othersStanceIntro: "¿Dónde crees que está cada una de las otras personas respecto de la afirmación central, " +
      "según lo que viste y escuchaste en el debate?",
    othersLrIntro: "En política, a veces se habla de “izquierda” y “derecha”. ¿Dónde ubicarías a cada una de las " +
      "otras personas en esta escala?",
    cantTell: "No sé",
    seat: (x) => `Asiento ${x}`,
    closenessIntro: "Antes de hoy, ¿qué tan cercana era tu relación con cada una de las otras personas?",
    closenessAnchors: ["Nada cercana", "Muy cercana"],
    didNotKnow: "No la conocía antes de hoy",
    naturalness: "¿Qué tan natural se sintió el debate, considerando las cámaras y los micrófonos?",
    comments: "¿Hay algo más que quieras contarnos sobre el debate?",
    thanks: "¡Gracias por tu participación!",
  };

  const text = {
    title: "Encuesta previa al debate",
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
    gender: "Género",
    birthCountry: "País de nacimiento",
    residenceCountry: "País donde vives",
    nativeLanguages: "Lengua(s) materna(s)",
    education: "Máximo nivel educacional completado",
    occupation: "Ocupación actual o área de estudio",
    leftRight: "En política, a veces se habla de “izquierda” y “derecha”. ¿Dónde te ubicarías en esta escala? " +
      "Marca una casilla.",
    leftRightAnchors: ["Extrema izquierda", "Centro", "Extrema derecha"],
    preferNot: "Prefiero no decir",
    interest: "¿Cuánto te interesa la política?",
    thanks: "¡Gracias! Te contactaremos para confirmar la fecha del debate.",
  };

  return { theses, statements, options, answerKeys, postAnswerKeys, text, post, SEATS,
    version: { pre: "pre-es-2026-12-11", post: "post-es-2026-12-11" } };
})();
