// English texts of the surveys. Same keys and option values as contenido.js. Sources: the English paper versions
// (~/Doctorado/ICMI/surveys/*.md) and the original Kialo thesis statements (chosen_claims_en_es.md).
window.ESTUDIO.add("en", {
  placeholder: (i) => `[Statement ${i}: to be defined]`,
  theses: {
    ibu: { theme: "universal basic income",
      statement: "Wealthy countries should provide citizens with a universal basic income (UBI).",
      statementInfo: { label: "What is a UBI?", text: "A universal basic income (UBI) is a sum of money that the State pays regularly to every person, with no conditions: everyone receives it, whether or not they work and whatever they earn." },
      // Kialo discussion 1634: Previous choice (B · Most voted), edited: -1.5.3.1 -1.2.4 +1.4.5 +1.2.3. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "A UBI may erode the personal and societal incentives for financial responsibility, self-improvement, and hard work; at least for some people.",  // 1.4 (con)
        "A UBI would reduce crime rates.",  // 1.1 (pro)
        "UBIs would have negative economic effects on the countries that implement them.",  // 1.2 (con)
        "A UBI would grow people's sense of entitlement and make it harder for them to see the value of hard work.",  // 1.4.3 (con)
        "A UBI would improve the lives of many people.",  // 1.6 (pro)
        "A UBI would lead to greater inflation.",  // 1.2.1 (con)
        "While a government introducing a UBI seems to help the poor in the short-term, in the long-term it can harm them by removing their incentive to work and develop skills needed for self-sufficiency.",  // 1.4.4 (con)
        "A UBI would attract more illegal immigration, which typically leads to increased crime rates.",  // 1.1.1 (con)
        "Some people may be motivated by psychological and sociological factors, rather than purely due to external factors. Therefore, a UBI is less likely to substantially change their behavior.",  // 1.4.5 (pro)
        "UBIs would increase the productivity of workers.",  // 1.2.3 (pro)
      ] },
    refugiados: { theme: "taking in refugees",
      statement: "High-income countries should take in significant numbers of refugees.",
      // Kialo discussion 2214: Previous choice (D · Main threads), edited: -1.1.6 -1.5.2 -1.3.4 +1.4.3.2.1.1.2 +1.4.3.2.1.1.1 +1.4.3. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "There are better alternatives to helping refugees than for high-income countries to take them in.",  // 1.4 (con)
        "Countries do not have any obligations to people who are not their citizens or residents.",  // 1.2 (con)
        "Taking in refugees has negative economic, health, and security-related consequences for host countries.",  // 1.1 (con)
        "Due to the particularly precarious and vulnerable position refugees are in, there is a moral obligation on high-income countries to take them in.",  // 1.5 (pro)
        "It is in the long-term interests of humanity for high-income countries to host refugees.",  // 1.3 (pro)
        "High-income countries could instead increase financial donations to the United Nations Refugee Agency (UNHCR).",  // 1.4.1 (con)
        "As part of a global community, we are all global citizens and have moral responsibilities towards each other that transcend national boundaries.",  // 1.2.4 (pro)
        "That people are willing to take significant risks in order to seek asylum in high-income countries suggests that the situations they are fleeing are particularly dangerous, and thus fleeing them may result in less overall harm.",  // 1.4.3.2.1.1.2 (pro)
        "The way to keep refugees from making long, difficult journeys, and from the harm these journeys cause, is not to refuse them entry to high-income countries, but to organise safe passage for them to get there.",  // 1.4.3.2.1.1.1 (pro) adapted
        "High-income countries could pay lower-income countries that are geographically closer to the refugees' home countries to take in refugees.",  // 1.4.3 (con)
      ] },
    carceles: { theme: "prisons",
      statement: "The primary focus of prisons should be rehabilitation and reintegration, not punishment.",
      // Kialo discussion 2903: Previous choice (B · Most voted), no edits. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Removing a prisoner from society is meant to protect the public by preventing any further criminal activity and punish the offender for their criminal behavior.",  // 1.4 (con)
        "It is more moral for prisons to focus on rehabilitation than punishment.",  // 1.2 (pro)
        "The threat of punishment is an effective way to deter first-time offenders.",  // 1.3 (con)
        "Rehabilitation reduces the likelihood of a criminal reoffending, providing the greatest benefit to the community.",  // 1.1 (pro)
        "By focusing on rehabilitation, victims of crime are denied justice. Punishment is necessary to respect their suffering.",  // 1.5 (con)
        "Punishment-based deterrence has been proven to be ineffective at dissuading potential criminals from committing crimes.",  // 1.3.5 (pro)
        "Classic criminology suggests that punishment is the fastest way to change behavior. As such, punishment should be the preferred means of deterring future crimes.",  // 1.3.4 (con)
        "The desire to make others suffer is inhumane and has no place in modern society.",  // 1.5.4 (pro)
        "Rehabilitation can be faked.",  // 1.1.2.4.1 (con)
        "Rehabilitation being hard to measure objectively is not an argument against its use, but only an acknowledgment of the difficulty of implementing it.",  // 1.1.2.4.6 (pro)
      ] },
    servicio: { theme: "obligatory service",
      statement: "Obligatory community/military service should be introduced.",
      // Kialo discussion 2854: Previous choice (B · Most voted), edited: -1.6.11 +1.1.8; 1.2 reworded. Source: ~/Doctorado/Kialo/output/selection/survey_claims.json
      claims: [
        "Obligatory service is an unfair infringement upon citizens' rights to freedom and self-determination.",  // 1.6 (con)
        "Obligatory service is a waste of resources.",  // 1.3 (con)
        "Introducing obligatory community service would lead to many benefits for society.",  // 1.7 (pro)
        "Citizens have a moral duty to serve their society in return for the various rights and privileges that they are granted by society.",  // 1.4 (pro)
        "Performing community/military service provides benefits for the individuals who participate.",  // 1.1 (pro)
        "People forced to do military or community service against their will will not do their work properly; that is, they are unreliable.",  // 1.2 (con) adapted
        "Obligatory service takes away two years of people's lives in which their ability to do important things, such as developing themselves and maintaining their social circles, is significantly harmed.",  // 1.6.9 (con)
        "Many citizens are oppressed by their states. Ethnic minorities, women, and other groups suffer as a result of ingrained patriarchy, racism, and systems of privilege which exclude them. These citizens do not have a moral duty to serve a state complicit in, or passive towards, their marginalization.",  // 1.4.1 (con)
        "Service to society exposes the conscript to altruistic qualities and expressions of gratitude. These experiences help construct a passionate moral companionship with humanity and the relevant community.",  // 1.7.3.3 (pro)
        "Forced service can be very harmful to unwilling workers.",  // 1.1.8 (con)
      ] },
  },
  // Big Five Inventory (44 items, 1–5). Source: John, Donahue & Kentle (1991), Big Five Inventory (BFI-44, © 1991 O. P. John); English order.
  // [n, text]: n = item number in the English BFI (answer key bfi_NN, same in every language); shown in this order.
  bfi: {
    instructions: "Here are a number of characteristics that may or may not apply to you. For example, do you agree that you are someone who likes to spend time with others? Please choose a number for each statement to indicate the extent to which you agree or disagree with that statement.",
    stem: "I see myself as someone who…",
    labels: ["Disagree strongly", "Disagree a little", "Neither agree nor disagree", "Agree a little", "Agree strongly"],
    items: [
        [1, "is talkative"],
        [2, "tends to find fault with others"],
        [3, "does a thorough job"],
        [4, "is depressed, blue"],
        [5, "is original, comes up with new ideas"],
        [6, "is reserved"],
        [7, "is helpful and unselfish with others"],
        [8, "can be somewhat careless"],
        [9, "is relaxed, handles stress well"],
        [10, "is curious about many different things"],
        [11, "is full of energy"],
        [12, "starts quarrels with others"],
        [13, "is a reliable worker"],
        [14, "can be tense"],
        [15, "is ingenious, a deep thinker"],
        [16, "generates a lot of enthusiasm"],
        [17, "has a forgiving nature"],
        [18, "tends to be disorganized"],
        [19, "worries a lot"],
        [20, "has an active imagination"],
        [21, "tends to be quiet"],
        [22, "is generally trusting"],
        [23, "tends to be lazy"],
        [24, "is emotionally stable, not easily upset"],
        [25, "is inventive"],
        [26, "has an assertive personality"],
        [27, "can be cold and aloof"],
        [28, "perseveres until the task is finished"],
        [29, "can be moody"],
        [30, "values artistic, aesthetic experiences"],
        [31, "is sometimes shy, inhibited"],
        [32, "is considerate and kind to almost everyone"],
        [33, "does things efficiently"],
        [34, "remains calm in tense situations"],
        [35, "prefers work that is routine"],
        [36, "is outgoing, sociable"],
        [37, "is sometimes rude to others"],
        [38, "makes plans and follows through with them"],
        [39, "gets nervous easily"],
        [40, "likes to reflect, play with ideas"],
        [41, "has few artistic interests"],
        [42, "likes to cooperate with others"],
        [43, "is easily distracted"],
        [44, "is sophisticated in art, music, or literature"],
      ],
  },
  options: {
    familiarity: [[1, "Never"], [2, "A little", "a few times a year"], [3, "Somewhat", "every month"],
      [4, "Quite a lot", "several times a month"], [5, "A great deal", "every week"]],
    gender: [["mujer", "Woman"], ["hombre", "Man"], ["no_binario", "Non-binary"],
      ["describe", "I prefer to describe it:"], ["na", "I prefer not to say"]],
    education: [["media", "Secondary school"], ["tecnica", "Technical / vocational"],
      ["pregrado", "Undergraduate degree"], ["magister", "Master’s"], ["doctorado", "PhD"]],
    positions: [
      ["centrismo", "Centrism", "between left and right"],
      ["conservadurismo", "Conservatism", "tradition, order and gradual change"],
      ["ecologismo", "Environmentalism", "the environment as a priority"],
      ["liberalismo", "Liberalism", "individual freedoms and free markets"],
      ["nacionalismo", "Nationalism", "the nation and its identity first"],
      ["socialdemocracia", "Social democracy", "market economy with a strong welfare state"],
      ["socialismo", "Socialism", "collective ownership and less inequality"],
    ],
  },
  text: {
    title: "Pre-debate survey",
    // Parts and sections, as in the paper version
    parts: [
      "Part 0. Before you begin",
      "Part 1. Your personality",
      "Part 2. Your opinion on the topic",
      "Part 3. About you",
    ],
    steps: {
      bfi1: "1a. How you see yourself (1 of 2)",
      bfi2: "1b. How you see yourself (2 of 2)",
      thesis: "2a. The central statement",
      claims: "2b. Your position on the arguments",
      quality: "2c. Relevance and persuasiveness of the arguments",
      familiarity: "2d. Your familiarity with the topic",
      about: "3a. General information",
      politics: "3b. Political views",
    },
    welcome: (minutes, theme) => `Thank you for taking part in this study. This survey takes ${minutes}. We ask for your ` +
      `opinion on some statements about ${theme}, and for some information about you.`,
    study: "Group debate study",
    minutes: "between 20 and 30 minutes",
    intro: [
      "There are no right or wrong answers. We want to know what you think.",
      "Your answers are confidential. They are stored under a participant code, never under your name.",
      "All questions are required. For the more personal ones, you can choose “I prefer not to say”.",
    ],
    consentInfo: "Your answers to this survey are used to put together the discussion groups and as research data. " +
      "The full informed consent form will be read and signed on the day of the debate, before any recording starts.",
    consentBox: "I have read the information above and I agree to answer this survey.",
    stanceIntro: "For each statement, mark how much you agree or disagree with it right now.",
    stanceAnchors: ["Strongly disagree", "Neither agree nor disagree", "Strongly agree"],
    stanceAnchors5: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
    thesisQ: "What is your position on the following statement?",
    sureQ: "How sure are you of your position on this topic?",
    sureAnchors: ["Not at all sure", "Slightly sure", "Moderately sure", "Quite sure", "Completely sure"],
    claimsIntro: "Next you will see 10 arguments related to the topic. For each one, keep apart: (1) whether you personally " +
      "agree with it, (2) how relevant it is for discussing the topic, even if you disagree, and (3) how convincing you find it " +
      "as an argument. On this page, only (1); on the next one, (2) and (3).",
    thesisRef: "Central statement:",
    claimStanceQ: "How much do you agree or disagree with this statement?",
    qualityIntro: "Now, the same 10 arguments. For each one, whether or not you agree with it, mark (2) how relevant it is for " +
      "discussing the topic and (3) how convincing you find it as an argument.",
    relevanceQ: "Regardless of your personal position, how much does this argument contribute to resolving or deciding the main issue?",
    relevanceAnchors: ["Not at all relevant", "Slightly relevant", "Moderately relevant", "Quite relevant", "Very relevant"],
    persuasiveQ: "How convincing do you find this argument for supporting or refuting the central statement?",
    persuasiveAnchors: ["Not at all convincing", "Slightly convincing", "Moderately convincing", "Quite convincing", "Very convincing"],
    familiarity: (theme) => `Before today, how much had you thought about or discussed ${theme}?`,
    age: "Age (years)",
    ageRange: (a, b) => `Age must be between ${a} and ${b} years.`,
    gender: "Gender",
    genderDescribe: "Describe your gender",
    birthCountry: "Country of birth",
    residenceCountry: "Country where you live",
    nativeLanguages: "Native language(s)",
    education: "Highest level of education completed",
    occupation: "Current occupation or field of study",
    familiarityText: "If you like, tell us more about your familiarity with this topic.",
    optional: "(optional)",
    positions: "Which political positions feel closest to you? Put the top 3 in order, where 1 is the closest.",
    positionsHelp: "Your own position may not be on the list. Even so, choose and order the 3 that feel closest to you. Tap an option to give it the next place, and tap it again to remove it.",
    positionsMissing: "Put 3 political positions in order or choose “I prefer not to say”.",
    positionOther: "If you identify with a position that is not on the list, write it here.",
    interestAnchors: ["Not at all", "Very much"],
    preferNot: "I prefer not to say",
    interest: "How interested are you in politics?",
    thanks: "Thank you! We will contact you to confirm the date of the debate.",
  },
  post: {
    title: "Post-debate survey",
    introTitle: "Before you begin",
    // Parts and sections, as in the paper version
    parts: [
      "Part 1. Your opinion",
      "Part 2. The other participants",
      "Part 3. The other participants and you",
      "Part 4. Comments",
    ],
    steps: {
      stance: "1a. Your opinion now",
      change: "1b. Did your opinion change?",
      others_stance: "2a. Their position at the end of the conversation",
      others_ideology: "2b. Their ideological closeness to you",
      closeness: "3a. Their relationship with you before today",
    },
    welcome: (minutes) => `Thank you for taking part in the debate. This survey takes ${minutes}.`,
    seatMap: "Seating plan",
    minutes: "between 15 and 20 minutes",
    intro: [
      "Answer what you think now. Do not try to remember the answers you gave in the first survey.",
      "There are no right or wrong answers.",
      "Your answers are confidential and stored under a participant code.",
    ],
    seatInfo: (seat) => `Your seat is ${seat}. The other participants are identified by the letter of their seat.`,
    stanceIntro: "For each statement, mark how much you agree or disagree with it now, after the debate.",
    changeIntro: "For each statement, how much do you feel your opinion changed during the debate?",
    changeAnchors: ["It did not change at all", "It changed completely"],
    changeReason: "If your opinion changed, what made it change? You can mention an argument and the seat of the person " +
      "who made it.",
    optional: "(optional)",
    othersStanceIntro: "At the end of the conversation, where do you place each of the other participants on the central statement?",
    othersIdeologyIntro: "On a scale from 1 to 5, how close to you ideologically do you think each of the other participants is?",
    othersIdeologyAnchors: ["Not close at all", "Very close"],
    cantTell: "Can’t tell",
    seat: (x) => `Seat ${x}`,
    closenessIntro: "Before today, how close were you to each of the other participants?",
    closenessAnchors: ["Not close at all", "Very close"],
    didNotKnow: "I did not know them before today",
    naturalness: "How natural did the debate feel, given the cameras and microphones?",
    naturalnessAnchors: ["Not at all natural", "Completely natural"],
    unsaid: "Do you feel that some argument was not made in the debate? If so, which one? Did you want to make it yourself? Why didn’t you?",
    comments: "Is there anything else you would like to tell us about the debate?",
    thanks: "Thank you for your participation!",
  },
  ui: {
    locale: "en-GB",
    pageTitle: "Study surveys",
    language: "Language",
    loading: "Loading…",
    demo: "DEMO: nothing is sent",
    exit: "Sign out",
    noBack: ["Take your time and read carefully.", "Once you move on to the next page, you will not be able to go back " +
      "or change your answers."],
    noBackShort: "Check your answers: you cannot come back to this page.",
    start: "Start",
    next: "Next",
    step: (i, n) => `Step ${i} of ${n}`,
    missing: "Answer all the questions to continue. The missing ones are highlighted.",
    sendTitle: "Submit",
    send: "Submit answers",
    sending: "Submitting…",
    incomplete: "Some questions are not answered yet.",
    goPending: "Go to the first one",
    allDone: "You answered all the questions.",
    sendFinal: "Once submitted, your answers cannot be changed.",
    expiredKept: "Your session expired. Sign in again with your code: your answers are still saved in this tab.",
    sendFailed: "Your answers could not be submitted. Check your connection and try again. They are still saved in this tab.",
    loginIntro: "Enter your personal code to answer your surveys.",
    code: "Access code",
    codeHelp: "It is the code we sent you by e-mail. You can type it with or without the hyphen.",
    enter: "Sign in",
    captchaLoad: "The security check could not be loaded. Reload the page.",
    captchaWait: "Please wait a moment for the security check to finish.",
    captchaFailed: "We could not complete the security check. Please try again.",
    badCode: "Wrong code. Check that you typed it exactly as in the e-mail.",
    locked: (time) => "For security, access is locked after too many attempts" + (time ? ` until ${time}` : "") +
      ". If you need to sign in earlier, write to the e-mail address that sent you your code.",
    noConnection: "We could not connect. Check your connection and try again.",
    homeTitle: "Your surveys",
    homeFailed: "We could not load your surveys. Check your connection and reload the page.",
    expired: "Your session expired. Sign in again with your code.",
    badThesis: "There is a problem with your registration. Please write to us so we can check it.",
    doneText: "Submitted. Thank you!",
    available: "Available",
    answer: "Answer",
    done: "Submitted",
    notYet: "Not yet",
    postClosed: "It opens when the debate ends.",
    already: "This survey had already been submitted.",
    autoExit: ["For security, you will be signed out automatically in ", " seconds."],
    seeSurveys: "See my surveys",
    savesNote: "Your answers are saved every time you move on: if you leave, you can sign in again with your code and continue where you left off.",
    saveFailed: "We could not save your answers on the server (check your connection). They are still kept in this tab, and we will try again when you move on.",
    inProgress: "In progress: you can continue where you left off.",
    continueSurvey: "Continue",
  },
});
