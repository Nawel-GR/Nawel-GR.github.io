// French texts of the surveys. Same keys and option values as contenido.js.
// DRAFT translation (2026-12-15): to be checked by a French speaker before use, above all the thesis statements.
window.ESTUDIO.add("fr", {
  placeholder: (i) => `[Affirmation ${i} : à définir]`,
  theses: {
    ibu: { theme: "le revenu universel",
      statement: "Les pays riches devraient verser à leurs citoyens un revenu universel (revenu de base).",
      statementInfo: { label: "Qu’est-ce que le revenu universel ?", text: "Le revenu universel (ou revenu de base) est une somme d’argent que l’État verse régulièrement à chaque personne, sans condition : tout le monde le reçoit, qu’il travaille ou non et quels que soient ses revenus." },
      // Kialo discussion 1634: Previous choice (B · Most voted), edited: -1.5.3.1 -1.2.4 +1.4.5 +1.2.3. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Un revenu universel pourrait affaiblir les incitations personnelles et sociales à la responsabilité financière, au développement personnel et au travail, du moins pour certaines personnes.",  // 1.4 (con)
        "Un revenu universel ferait baisser le taux de criminalité.",  // 1.1 (pro)
        "Un revenu universel aurait des effets économiques négatifs dans les pays qui le mettraient en place.",  // 1.2 (con)
        "Un revenu universel renforcerait chez les gens le sentiment que tout leur est dû et leur ferait perdre de vue la valeur du travail.",  // 1.4.3 (con)
        "Un revenu universel améliorerait la vie de beaucoup de gens.",  // 1.6 (pro)
        "Un revenu universel entraînerait une hausse de l’inflation.",  // 1.2.1 (con)
        "Si un revenu universel semble aider les plus pauvres à court terme, il peut leur nuire à long terme en leur ôtant l’envie de travailler et d’acquérir les compétences nécessaires à leur autonomie.",  // 1.4.4 (con)
        "Un revenu universel attirerait davantage d’immigration illégale, ce qui entraîne généralement une hausse de la criminalité.",  // 1.1.1 (con)
        "Certaines personnes peuvent être motivées par des facteurs psychologiques et sociologiques, et pas uniquement par des facteurs extérieurs. Il est donc moins probable qu’un revenu universel change sensiblement leur comportement.",  // 1.4.5 (pro)
        "Un revenu universel augmenterait la productivité des travailleurs.",  // 1.2.3 (pro)
      ] },
    refugiados: { theme: "l’accueil des réfugiés",
      statement: "Les pays à revenu élevé devraient accueillir un nombre important de réfugiés.",
      // Kialo discussion 2214: Previous choice (D · Main threads), edited: -1.1.6 -1.5.2 -1.3.4 +1.4.3.2.1.1.2 +1.4.3.2.1.1.1 +1.4.3. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Il existe de meilleures façons d’aider les réfugiés que de les accueillir dans les pays à revenu élevé.",  // 1.4 (con)
        "Les pays n’ont aucune obligation envers les personnes qui ne sont ni leurs citoyens ni leurs résidents.",  // 1.2 (con)
        "Accueillir des réfugiés a des conséquences négatives sur l’économie, la santé et la sécurité des pays d’accueil.",  // 1.1 (con)
        "En raison de la situation particulièrement précaire et vulnérable des réfugiés, les pays à revenu élevé ont l’obligation morale de les accueillir.",  // 1.5 (pro)
        "À long terme, il est dans l’intérêt de l’humanité que les pays à revenu élevé accueillent des réfugiés.",  // 1.3 (pro)
        "Les pays à revenu élevé pourraient plutôt augmenter leurs dons à l’Agence des Nations unies pour les réfugiés (HCR).",  // 1.4.1 (con)
        "En tant que membres d’une communauté mondiale, nous sommes tous citoyens du monde et avons les uns envers les autres des responsabilités morales qui dépassent les frontières nationales.",  // 1.2.4 (pro)
        "Le fait que des personnes soient prêtes à prendre de grands risques pour demander l’asile dans les pays à revenu élevé montre que les situations qu’elles fuient sont particulièrement dangereuses, et que les fuir peut causer moins de tort au total.",  // 1.4.3.2.1.1.2 (pro)
        "Pour éviter aux réfugiés des voyages longs et difficiles, et le tort que ces voyages leur causent, la solution n’est pas de leur refuser l’entrée dans les pays à revenu élevé, mais d’organiser pour eux un passage sûr jusqu’à ces pays.",  // 1.4.3.2.1.1.1 (pro) adapted
        "Les pays à revenu élevé pourraient payer des pays à revenu plus faible, géographiquement plus proches des pays d’origine des réfugiés, pour qu’ils les accueillent.",  // 1.4.3 (con)
      ] },
    carceles: { theme: "les prisons",
      statement: "L’objectif principal des prisons devrait être la réhabilitation et la réinsertion, et non la punition.",
      // Kialo discussion 2903: Previous choice (B · Most voted), no edits. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Retirer un détenu de la société vise à protéger le public en empêchant de nouveaux délits, et à punir l’auteur pour son comportement criminel.",  // 1.4 (con)
        "Il est plus moral que les prisons se concentrent sur la réhabilitation plutôt que sur la punition.",  // 1.2 (pro)
        "La menace de la punition est un moyen efficace de dissuader ceux qui commettraient un premier délit.",  // 1.3 (con)
        "La réhabilitation réduit le risque de récidive, ce qui apporte le plus grand bénéfice à la collectivité.",  // 1.1 (pro)
        "En privilégiant la réhabilitation, on prive les victimes de justice. La punition est nécessaire pour respecter leur souffrance.",  // 1.5 (con)
        "Il est démontré que la dissuasion fondée sur la punition est inefficace pour empêcher les délinquants potentiels de passer à l’acte.",  // 1.3.5 (pro)
        "La criminologie classique suggère que la punition est le moyen le plus rapide de changer un comportement. La punition devrait donc être le moyen privilégié pour dissuader de futurs délits.",  // 1.3.4 (con)
        "Le désir de faire souffrir autrui est inhumain et n’a pas sa place dans une société moderne.",  // 1.5.4 (pro)
        "La réhabilitation peut être simulée.",  // 1.1.2.4.1 (con)
        "Que la réhabilitation soit difficile à mesurer objectivement n’est pas un argument contre elle, mais seulement la reconnaissance de la difficulté de la mettre en œuvre.",  // 1.1.2.4.6 (pro)
      ] },
    servicio: { theme: "le service obligatoire",
      statement: "Un service civique/militaire obligatoire devrait être instauré.",
      // Kialo discussion 2854: Previous choice (B · Most voted), edited: -1.6.11 +1.1.8; 1.2 reworded. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Le service obligatoire est une atteinte injuste au droit des citoyens à la liberté et à l’autodétermination.",  // 1.6 (con)
        "Le service obligatoire est un gaspillage de ressources.",  // 1.3 (con)
        "Instaurer un service civique obligatoire apporterait de nombreux bénéfices à la société.",  // 1.7 (pro)
        "Les citoyens ont le devoir moral de servir leur société en échange des droits et privilèges qu’elle leur accorde.",  // 1.4 (pro)
        "Effectuer un service civique/militaire apporte des bénéfices aux personnes qui y participent.",  // 1.1 (pro)
        "Les personnes obligées d’effectuer un service militaire ou civique contre leur gré ne feront pas correctement leur travail ; autrement dit, elles ne sont pas fiables.",  // 1.2 (con) adapted
        "Le service obligatoire prend deux ans de la vie des gens, pendant lesquels leur capacité à faire des choses importantes, comme se développer et entretenir leurs relations, est fortement compromise.",  // 1.6.9 (con)
        "Beaucoup de citoyens sont opprimés par leur État. Les minorités ethniques, les femmes et d’autres groupes souffrent d’un patriarcat enraciné, du racisme et de systèmes de privilèges qui les excluent. Ces citoyens n’ont pas le devoir moral de servir un État complice ou passif face à leur marginalisation.",  // 1.4.1 (con)
        "Servir la société confronte l’appelé à l’altruisme et à des marques de gratitude. Ces expériences aident à construire un lien moral fort avec l’humanité et avec la communauté.",  // 1.7.3.3 (pro)
        "Un service forcé peut être très néfaste pour ceux qui l’effectuent contre leur gré.",  // 1.1.8 (con)
      ] },
  },
  options: {
    familiarity: [[1, "Jamais"], [2, "Un peu", "quelques fois par an"], [3, "Moyennement", "tous les mois"],
      [4, "Assez", "plusieurs fois par mois"], [5, "Beaucoup", "toutes les semaines"]],
    gender: [["mujer", "Femme"], ["hombre", "Homme"], ["no_binario", "Non binaire"],
      ["describe", "Je préfère le décrire :"], ["na", "Je préfère ne pas répondre"]],
    education: [["media", "Enseignement secondaire"], ["tecnica", "Formation technique ou professionnelle"],
      ["pregrado", "Licence (premier cycle universitaire)"], ["magister", "Master"], ["doctorado", "Doctorat"]],
    positions: [
      ["centrismo", "Centrisme", "entre la gauche et la droite"],
      ["conservadurismo", "Conservatisme", "tradition, ordre et changements progressifs"],
      ["ecologismo", "Écologisme", "l’environnement comme priorité"],
      ["liberalismo", "Libéralisme", "libertés individuelles et libre marché"],
      ["nacionalismo", "Nationalisme", "la nation et son identité d’abord"],
      ["socialdemocracia", "Social-démocratie", "économie de marché avec un État-providence fort"],
      ["socialismo", "Socialisme", "propriété collective et moins d’inégalités"],
    ],
  },
  text: {
    title: "Questionnaire avant le débat",
    // Parts and sections, as in the paper version
    parts: [
      "Partie 0. Avant de commencer",
      "Partie 1. Votre personnalité",
      "Partie 2. Votre opinion sur le sujet",
      "Partie 3. À propos de vous",
    ],
    steps: {
      bfi1: "1a. Comment vous vous voyez (1 sur 2)",
      bfi2: "1b. Comment vous vous voyez (2 sur 2)",
      thesis: "2a. L’affirmation centrale",
      claims: "2b. Votre position sur les arguments",
      quality: "2c. Pertinence et force de conviction des arguments",
      familiarity: "2d. Votre familiarité avec le sujet",
      about: "3a. Informations générales",
      politics: "3b. Opinions politiques",
    },
    welcome: (minutes, theme) => `Merci de participer à cette étude. Ce questionnaire prend ${minutes}. Nous vous demandons ` +
      `votre opinion sur quelques affirmations concernant ${theme}, ainsi que quelques informations sur vous.`,
    study: "Étude sur les débats en groupe",
    minutes: "entre 20 et 30 minutes",
    intro: [
      "Il n’y a pas de bonnes ou de mauvaises réponses. Nous voulons savoir ce que vous pensez.",
      "Vos réponses sont confidentielles. Elles sont enregistrées sous un code de participant, jamais sous votre nom.",
      "Toutes les questions sont obligatoires. Pour les plus personnelles, vous pouvez choisir « Je préfère ne pas répondre ».",
    ],
    consentInfo: "Vos réponses à ce questionnaire servent à former les groupes de discussion et constituent des données de " +
      "recherche. Le formulaire complet de consentement éclairé sera lu et signé le jour du débat, avant tout enregistrement.",
    consentBox: "J’ai lu les informations ci-dessus et j’accepte de répondre à ce questionnaire.",
    stanceIntro: "Pour chaque affirmation, indiquez à quel point vous êtes d’accord ou en désaccord avec elle en ce moment.",
    stanceAnchors: ["Pas du tout d’accord", "Ni d’accord ni en désaccord", "Tout à fait d’accord"],
    stanceAnchors5: ["Tout à fait en désaccord", "En désaccord", "Neutre", "D’accord", "Tout à fait d’accord"],
    thesisQ: "Quelle est votre position face à l’affirmation suivante ?",
    sureQ: "À quel point êtes-vous sûr(e) de votre position sur ce sujet ?",
    sureAnchors: ["Pas du tout sûr(e)", "Peu sûr(e)", "Moyennement sûr(e)", "Assez sûr(e)", "Tout à fait sûr(e)"],
    claimsIntro: "Vous allez maintenant voir 10 arguments liés au sujet. Pour chacun, distinguez bien : (1) si vous êtes " +
      "personnellement d’accord, (2) à quel point il est pertinent pour débattre du sujet, même si vous n’êtes pas d’accord, et " +
      "(3) à quel point il vous paraît convaincant en tant qu’argument. Sur cette page, seulement (1) ; sur la suivante, (2) et (3).",
    thesisRef: "Affirmation centrale :",
    claimStanceQ: "Dans quelle mesure êtes-vous d’accord ou en désaccord avec cette affirmation ?",
    qualityIntro: "Maintenant, les mêmes 10 arguments. Pour chacun, que vous soyez d’accord ou non, indiquez (2) à quel point " +
      "il est pertinent pour débattre du sujet et (3) à quel point il vous paraît convaincant en tant qu’argument.",
    relevanceQ: "Indépendamment de votre position personnelle, dans quelle mesure cet argument contribue-t-il à trancher ou à résoudre la question principale ?",
    relevanceAnchors: ["Pas du tout pertinent", "Peu pertinent", "Moyennement pertinent", "Assez pertinent", "Très pertinent"],
    persuasiveQ: "À quel point cet argument vous paraît-il convaincant pour soutenir ou réfuter la thèse principale ?",
    persuasiveAnchors: ["Pas du tout convaincant", "Peu convaincant", "Moyennement convaincant", "Assez convaincant", "Très convaincant"],
    familiarity: (theme) => `Avant aujourd’hui, à quelle fréquence aviez-vous réfléchi à ce sujet ou en aviez-vous discuté : ${theme} ?`,
    age: "Âge (années)",
    ageRange: (a, b) => `L’âge doit être compris entre ${a} et ${b} ans.`,
    gender: "Genre",
    genderDescribe: "Décrivez votre genre",
    birthCountry: "Pays de naissance",
    residenceCountry: "Pays où vous vivez",
    nativeLanguages: "Langue(s) maternelle(s)",
    education: "Plus haut niveau d’études achevé",
    occupation: "Profession actuelle ou domaine d’études",
    familiarityText: "Si vous le souhaitez, dites-nous-en plus sur votre familiarité avec ce sujet.",
    optional: "(facultatif)",
    positions: "De quelles positions politiques vous sentez-vous le plus proche ? Classez les 3 premières, 1 étant la plus proche.",
    positionsHelp: "Votre position personnelle n’est peut-être pas dans la liste. Même dans ce cas, choisissez et classez les 3 dont vous vous sentez le plus proche. Touchez une option pour lui donner la place suivante, et touchez-la de nouveau pour la retirer.",
    positionsMissing: "Classez 3 positions politiques ou choisissez « Je préfère ne pas répondre ».",
    positionOther: "Si vous vous identifiez à une position absente de la liste, écrivez-la ici.",
    interestAnchors: ["Pas du tout", "Beaucoup"],
    preferNot: "Je préfère ne pas répondre",
    interest: "À quel point vous intéressez-vous à la politique ?",
    thanks: "Merci ! Nous vous contacterons pour confirmer la date du débat.",
  },
  post: {
    title: "Questionnaire après le débat",
    introTitle: "Avant de commencer",
    // Parts and sections, as in the paper version
    parts: [
      "Partie 1. Votre opinion",
      "Partie 2. Les autres personnes",
      "Partie 3. Les autres personnes et vous",
      "Partie 4. Commentaires",
    ],
    steps: {
      stance: "1a. Votre opinion maintenant",
      change: "1b. Votre opinion a-t-elle changé ?",
      others_stance: "2a. Leur position à la fin de la conversation",
      others_ideology: "2b. Leur proximité idéologique avec vous",
      closeness: "3a. Leur relation avec vous avant aujourd’hui",
    },
    welcome: (minutes) => `Merci d’avoir participé au débat. Ce questionnaire prend ${minutes}.`,
    seatMap: "Plan des places",
    minutes: "entre 15 et 20 minutes",
    intro: [
      "Répondez selon ce que vous pensez maintenant. N’essayez pas de vous rappeler vos réponses au premier questionnaire.",
      "Il n’y a pas de bonnes ou de mauvaises réponses.",
      "Vos réponses sont confidentielles et enregistrées sous un code de participant.",
    ],
    seatInfo: (seat) => `Votre place est la ${seat}. Les autres personnes sont identifiées par la lettre de leur place.`,
    stanceIntro: "Pour chaque affirmation, indiquez à quel point vous êtes d’accord ou en désaccord avec elle maintenant, après le débat.",
    changeIntro: "Pour chaque affirmation, à quel point avez-vous le sentiment que votre opinion a changé pendant le débat ?",
    changeAnchors: ["Elle n’a pas du tout changé", "Elle a complètement changé"],
    changeReason: "Si votre opinion a changé, qu’est-ce qui l’a fait changer ? Vous pouvez mentionner un argument et la place " +
      "de la personne qui l’a avancé.",
    optional: "(facultatif)",
    othersStanceIntro: "À la fin de la conversation, où situez-vous chacune des autres personnes par rapport à l’affirmation centrale ?",
    othersIdeologyIntro: "Sur une échelle de 1 à 5, à quel point pensez-vous que chacune des autres personnes est idéologiquement proche de vous ?",
    othersIdeologyAnchors: ["Pas du tout proche", "Très proche"],
    cantTell: "Je ne sais pas",
    seat: (x) => `Place ${x}`,
    closenessIntro: "Avant aujourd’hui, à quel point étiez-vous proche de chacune des autres personnes ?",
    closenessAnchors: ["Pas du tout proche", "Très proche"],
    didNotKnow: "Je ne connaissais pas cette personne avant aujourd’hui",
    naturalness: "À quel point le débat vous a-t-il semblé naturel, compte tenu des caméras et des microphones ?",
    naturalnessAnchors: ["Pas du tout naturel", "Tout à fait naturel"],
    unsaid: "Avez-vous le sentiment qu’un argument n’a pas été avancé pendant le débat ? Si oui, lequel ? Vouliez-vous l’avancer vous-même ? Pourquoi ne l’avez-vous pas fait ?",
    comments: "Souhaitez-vous ajouter autre chose à propos du débat ?",
    thanks: "Merci de votre participation !",
  },
  ui: {
    locale: "fr-FR",
    pageTitle: "Questionnaires de l’étude",
    language: "Langue",
    loading: "Chargement…",
    demo: "DÉMO : rien n’est envoyé",
    exit: "Quitter",
    noBack: ["Prenez votre temps et lisez attentivement.", "Une fois passé à la page suivante, vous ne pourrez plus revenir " +
      "en arrière ni modifier vos réponses."],
    noBackShort: "Vérifiez vos réponses : vous ne pourrez pas revenir à cette page.",
    start: "Commencer",
    next: "Suivant",
    step: (i, n) => `Étape ${i} sur ${n}`,
    missing: "Répondez à toutes les questions pour continuer. Celles qui manquent sont signalées.",
    sendTitle: "Envoyer",
    send: "Envoyer les réponses",
    sending: "Envoi en cours…",
    incomplete: "Certaines questions sont encore sans réponse.",
    goPending: "Aller à la première",
    allDone: "Vous avez répondu à toutes les questions.",
    sendFinal: "Une fois envoyées, les réponses ne peuvent plus être modifiées.",
    expiredKept: "Votre session a expiré. Reconnectez-vous avec votre code : vos réponses sont toujours enregistrées dans cet onglet.",
    sendFailed: "L’envoi a échoué. Vérifiez votre connexion et réessayez. Vos réponses sont toujours enregistrées dans cet onglet.",
    loginIntro: "Saisissez votre code personnel pour répondre à vos questionnaires.",
    code: "Code d’accès",
    codeHelp: "C’est le code que nous vous avons envoyé par e-mail. Vous pouvez le saisir avec ou sans tiret.",
    enter: "Entrer",
    captchaLoad: "La vérification de sécurité n’a pas pu être chargée. Rechargez la page.",
    captchaWait: "Patientez un instant, la vérification de sécurité se termine.",
    captchaFailed: "La vérification de sécurité n’a pas abouti. Réessayez.",
    badCode: "Code incorrect. Vérifiez que vous l’avez saisi comme dans l’e-mail.",
    locked: (time) => "Par sécurité, l’accès est bloqué après un trop grand nombre de tentatives" + (time ? ` jusqu’à ${time}` : "") +
      ". Si vous devez entrer plus tôt, écrivez à l’adresse e-mail qui vous a envoyé votre code.",
    noConnection: "La connexion a échoué. Vérifiez votre connexion et réessayez.",
    homeTitle: "Vos questionnaires",
    homeFailed: "Vos questionnaires n’ont pas pu être chargés. Vérifiez votre connexion et rechargez la page.",
    expired: "Votre session a expiré. Reconnectez-vous avec votre code.",
    badThesis: "Il y a un problème avec votre inscription. Écrivez-nous pour que nous puissions vérifier.",
    doneText: "Envoyé. Merci !",
    available: "Disponible",
    answer: "Répondre",
    done: "Envoyé",
    notYet: "Pas encore",
    postClosed: "Il sera disponible à la fin du débat.",
    already: "Ce questionnaire avait déjà été envoyé.",
    autoExit: ["Par sécurité, la session se fermera automatiquement dans ", " secondes."],
    seeSurveys: "Voir mes questionnaires",
    savesNote: "Vos réponses sont enregistrées à chaque étape : si vous partez, vous pourrez revenir avec votre code et reprendre là où vous vous étiez arrêté·e.",
    saveFailed: "Nous n’avons pas pu enregistrer vos réponses sur le serveur (vérifiez votre connexion). Elles restent dans cet onglet, et nous réessaierons à l’étape suivante.",
    inProgress: "En cours : vous pouvez reprendre là où vous vous étiez arrêté·e.",
    continueSurvey: "Continuer",
  },
});
