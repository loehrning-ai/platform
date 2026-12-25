import type { Locale } from "@/lib/i18n/locale";
import { DIMENSIONS, QUESTIONS, RATING_BANDS, STAGE_BANDS } from "./questions";
import type {
  DimensionId,
  DimensionMeta,
  Question,
  RatingBand,
  StageBand,
} from "./types";

const DIMENSIONS_EN: readonly DimensionMeta[] = [
  {
    id: "grundlagen",
    name: "Understand AI",
    description: "What AI systems do and where their limits lie.",
  },
  {
    id: "urteil",
    name: "Judge outputs",
    description: "Deepfakes, bias, and the reliability of model output.",
  },
  {
    id: "recht",
    name: "Know the rules",
    description: "What the EU AI Act means for everyday AI use.",
  },
  {
    id: "verantwortung",
    name: "Work responsibly",
    description: "Data protection, transparency, and traceable decisions.",
  },
  {
    id: "praxis",
    name: "Apply AI at work",
    description: "Use AI deliberately and check the resulting work.",
  },
];

const QUESTIONS_EN: readonly Question[] = [
  {
    id: "g1",
    dimensionId: "grundlagen",
    text: "Could you explain what an AI language model does?",
    options: [
      {
        score: 1,
        text: "No, AI is a black box to me.",
        meaning: "The basic idea is still missing.",
      },
      {
        score: 2,
        text: "Roughly, but it would stay vague.",
        meaning: "You have a first picture, but no clear model yet.",
      },
      {
        score: 3,
        text: "Yes, I can say in my own words how it writes text.",
        meaning: "You can explain it to others.",
      },
      {
        score: 4,
        text: "Yes, including terms like training and hallucination.",
        meaning: "You know the terms everything else builds on.",
      },
    ],
  },
  {
    id: "g2",
    dimensionId: "grundlagen",
    text: "An AI chat answers convincingly. What do you assume?",
    options: [
      {
        score: 1,
        text: "If it reads fluently, it is probably right.",
        meaning: "A confident answer can still be wrong.",
      },
      {
        score: 2,
        text: "Errors are possible, but I rarely check.",
        meaning: "You see the risk, but have no routine yet.",
      },
      {
        score: 3,
        text: "AI can invent details, so I check important claims.",
        meaning: "You treat AI answers as material to check.",
      },
      {
        score: 4,
        text: "I spot high-risk answers and choose a suitable check.",
        meaning: "You link known failure modes to suitable controls.",
      },
    ],
  },
  {
    id: "u1",
    dimensionId: "urteil",
    text: "A video shows a public figure making an unusual statement. What do you do?",
    options: [
      {
        score: 1,
        text: "I take the video as genuine for now.",
        meaning:
          "You do not yet check for deepfakes.",
      },
      {
        score: 2,
        text: "I am sceptical but cannot tell how to spot a fake.",
        meaning: "You have doubts but no method to check.",
      },
      {
        score: 3,
        text: "I look for typical warning signs and the original source.",
        meaning: "You check before you share.",
      },
      {
        score: 4,
        text: "I spot manipulation patterns and show others how to check.",
        meaning:
          "Others can repeat your checking method.",
      },
    ],
  },
  {
    id: "u2",
    dimensionId: "urteil",
    text: "Why can an AI system disadvantage people in hiring or lending?",
    options: [
      {
        score: 1,
        text: "No idea, I thought AI was neutral.",
        meaning: "Training data can carry existing bias.",
      },
      {
        score: 2,
        text: "I have heard about bias, but could not explain it.",
        meaning: "You know the word bias, but not the mechanism.",
      },
      {
        score: 3,
        text: "I know AI takes on bias from its training data.",
        meaning: "You know where bias comes from.",
      },
      {
        score: 4,
        text: "I know examples and ways to detect and reduce bias.",
        meaning: "You link the risk to tests and countermeasures.",
      },
    ],
  },
  {
    id: "r1",
    dimensionId: "recht",
    text: "How well do you know the AI Act, the EU's AI regulation?",
    options: [
      {
        score: 1,
        text: "I have not heard of it.",
        meaning: "The legal framework is new to you.",
      },
      {
        score: 2,
        text: "I know the name, but not the content.",
        meaning: "You know that rules exist.",
      },
      {
        score: 3,
        text: "I know the basic idea of the risk classes.",
        meaning: "You can roughly follow its logic.",
      },
      {
        score: 4,
        text: "I know the roles and duties for a concrete case.",
        meaning: "You can assess concrete cases.",
      },
    ],
  },
  {
    id: "r2",
    dimensionId: "recht",
    text: "When must people be told they are talking to AI or seeing AI content?",
    options: [
      {
        score: 1,
        text: "No idea, I have never thought about it.",
        meaning: "AI transparency duties are new to you.",
      },
      {
        score: 2,
        text: "I assume there are rules but do not know them.",
        meaning: "You suspect a duty but cannot place it yet.",
      },
      {
        score: 3,
        text: "I know chatbots and certain AI content must be labelled.",
        meaning: "You know the labelling duty.",
      },
      {
        score: 4,
        text: "I know which cases need disclosure and how to do it.",
        meaning: "You turn the duty into a working step.",
      },
    ],
  },
  {
    id: "v1",
    dimensionId: "verantwortung",
    text: "You want to paste work content into an AI chat. What do you check first?",
    options: [
      {
        score: 1,
        text: "I paste in whatever I have.",
        meaning: "The data-protection check is still missing.",
      },
      {
        score: 2,
        text: "I hesitate with sensitive data but decide by gut feeling.",
        meaning: "You see the issue but lack clear rules.",
      },
      {
        score: 3,
        text: "I check for personal or confidential data.",
        meaning: "You check the data before you enter it.",
      },
      {
        score: 4,
        text: "I follow clear rules on which data may go in.",
        meaning: "Your handling is consistent and reviewable.",
      },
    ],
  },
  {
    id: "v2",
    dimensionId: "verantwortung",
    text: "AI helped you with an important decision. What do you record?",
    options: [
      {
        score: 1,
        text: "Nothing, the result is what counts.",
        meaning:
          "Later, no one can see what the AI contributed.",
      },
      {
        score: 2,
        text: "I remember roughly but write nothing down.",
        meaning: "The reasoning depends on your memory.",
      },
      {
        score: 3,
        text: "I note that I used AI and for what.",
        meaning: "Your AI use is traceable.",
      },
      {
        score: 4,
        text: "I record prompt, check, output and my decision.",
        meaning: "Others can check how the decision was reached.",
      },
    ],
  },
  {
    id: "p1",
    dimensionId: "praxis",
    text: "How do you approach a task that AI might help with?",
    options: [
      {
        score: 1,
        text: "I do everything by hand; AI does not occur to me.",
        meaning: "AI is not yet one of your tools.",
      },
      {
        score: 2,
        text: "I type a short line and take what comes.",
        meaning: "You try things, but without a method.",
      },
      {
        score: 3,
        text: "I give role, context and goal and refine with follow-ups.",
        meaning: "You steer the AI with clear instructions.",
      },
      {
        score: 4,
        text: "I build reusable workflows for recurring tasks.",
        meaning: "You work with AI systematically.",
      },
    ],
  },
  {
    id: "p2",
    dimensionId: "praxis",
    text: "How do you check what AI delivers for your work?",
    options: [
      {
        score: 1,
        text: "I usually take the result as it is.",
        meaning: "A review step is still missing.",
      },
      {
        score: 2,
        text: "I skim it, but trust it when in doubt.",
        meaning: "You read it but do not test it.",
      },
      {
        score: 3,
        text: "I check facts and adjust the tone before I use it.",
        meaning: "You stay responsible for the result.",
      },
      {
        score: 4,
        text: "I have fixed checks and know where AI tends to fail.",
        meaning: "Review is a fixed step in your work.",
      },
    ],
  },
];

const STAGE_BANDS_EN: readonly StageBand[] = [
  {
    level: 1,
    label: "Starting",
    min: 0,
    max: 20,
    blurb:
      "The basic concepts and checks are new. Start with how models work, typical errors and data rules.",
  },
  {
    level: 2,
    label: "Oriented",
    min: 20,
    max: 40,
    blurb:
      "You know several topics but do not yet check output and data with a fixed method.",
  },
  {
    level: 3,
    label: "Practised",
    min: 40,
    max: 60,
    blurb:
      "You use AI for everyday tasks and spot several risks. Work on the weaker fields.",
  },
  {
    level: 4,
    label: "Confident",
    min: 60,
    max: 80,
    blurb:
      "You use AI deliberately and can explain your checks. Clarify the legal and operational details of your role.",
  },
  {
    level: 5,
    label: "Independent",
    min: 80,
    max: 100,
    blurb:
      "You check AI output critically, protect data and document important decisions. Deepen the field with your lowest score.",
  },
];

const RATING_BANDS_EN: readonly RatingBand[] = [
  { min: 0, max: 25, label: "Starting" },
  { min: 25, max: 50, label: "Developing" },
  { min: 50, max: 75, label: "Established" },
  { min: 75, max: 100.01, label: "Strong" },
];

export const KI_CHECK_UI_COPY = {
  de: {
    quizTitle: "KI-Check: Wo stehst du?",
    question: "Frage",
    of: "von",
    topic: "Thema",
    progressLabel: "Fortschritt im KI-Check",
    chooseHint:
      "Wähle die Antwort, die am ehesten zu dir passt. Durchfallen kannst du nicht.",
    privacyBody:
      "Du brauchst kein Konto. Deine Antworten werden nur in diesem Browser ausgewertet und nicht gespeichert.",
    back: "Zurück",
    next: "Weiter",
    result: "Zum Ergebnis",
    resultTitle: "Hier stehst du gerade",
    overall: (score: number, level: number, label: string) =>
      `Dein Gesamtwert ist ${score} von 100. Das ist Stufe ${level} von 5: ${label}.`,
    selfAssessment: "Das Ergebnis beruht auf deiner eigenen Einschätzung.",
    canTitle: "Das kannst du schon",
    canEmpty:
      "Nach deinen Antworten ist hier noch nichts dabei. Der erste Schritt unten setzt kein Vorwissen voraus.",
    missingTitle: "Das fehlt dir noch",
    missingEmpty:
      "Nach deinen Antworten fehlt dir nichts davon. Prüf es an den Schritten unten nach.",
    nextTitle: "Deine nächsten Schritte",
    startCourse: "Kurs starten",
    courseOverview: "Mehr über den Kurs",
    courseAccess:
      "Der Kurs ist kostenlos. Du brauchst ein Konto, damit dein Fortschritt bleibt.",
    fieldsTitle: "Deine Werte in den fünf Themen",
    outOfHundred: (score: number) => `${score} von 100`,
    methodSummary: "So wird das Ergebnis berechnet",
    methodBody:
      "Je Thema ergeben zwei Antworten einen Wert von 0 bis 100, der Gesamtwert ist ihr Mittelwert. Unter 50 bei „KI verstehen“ empfiehlt der Check den Grundlagenkurs, sonst den Kurs zum schwächsten der anderen Themen. Eine Prüfung ist das nicht.",
    restart: "Check erneut starten",
  },
  en: {
    quizTitle: "AI check: where do you stand?",
    question: "Question",
    of: "of",
    topic: "Topic",
    progressLabel: "Progress through the AI check",
    chooseHint: "Choose the answer that fits you best. You cannot fail.",
    privacyBody:
      "You need no login. Your answers are scored only in this browser and are not stored.",
    back: "Back",
    next: "Next",
    result: "View result",
    resultTitle: "Where you stand now",
    overall: (score: number, level: number, label: string) =>
      `Your overall score is ${score} out of 100. That is level ${level} of 5: ${label}.`,
    selfAssessment: "The result is based on your own assessment.",
    canTitle: "What you can already do",
    canEmpty:
      "Your answers put nothing in this list yet. The first step below needs no prior knowledge.",
    missingTitle: "What you are still missing",
    missingEmpty:
      "By your answers you are missing none of this. Test it with the steps below.",
    nextTitle: "Your next steps",
    startCourse: "Start course",
    courseOverview: "More about the course",
    courseAccess:
      "The course is free. You need an account so that your progress is kept.",
    fieldsTitle: "Your scores in the five topics",
    outOfHundred: (score: number) => `${score} out of 100`,
    methodSummary: "How the result is calculated",
    methodBody:
      "Two answers per topic give a score from 0 to 100, and the overall score is their mean. Below 50 in “Understand AI” the check recommends the foundation course, otherwise the course for the weakest of the other topics. It is not an exam.",
    restart: "Restart check",
  },
} as const;

/** From this score on, an answer counts as something the learner can do. */
export const CAN_DO_SCORE = 3;

export interface QuestionFinding {
  /** Holds for the answers with score 3 and 4. */
  readonly can: string;
  /** Holds for the answers with score 1 and 2. */
  readonly missing: string;
}

/**
 * What an answer says about the learner, as one full sentence per question for
 * the result page. Each sentence has to be true for both answers it covers.
 */
export const KI_CHECK_FINDINGS: Readonly<
  Record<Locale, Readonly<Record<string, QuestionFinding>>>
> = {
  de: {
    g1: {
      can: "Du kannst in eigenen Worten erklären, wie ein Sprachmodell Text erzeugt.",
      missing: "Du kannst noch nicht klar erklären, was ein Sprachmodell macht.",
    },
    g2: {
      can: "Du prüfst wichtige Angaben nach, auch wenn die Antwort überzeugend klingt.",
      missing: "Überzeugend klingende Antworten prüfst du selten oder gar nicht nach.",
    },
    u1: {
      can: "Du prüfst ein auffälliges Video, bevor du es glaubst.",
      missing: "Dir fehlt ein Weg, ein gefälschtes Video zu erkennen.",
    },
    u2: {
      can: "Du weißt, warum eine KI Menschen benachteiligen kann.",
      missing: "Du kannst noch nicht erklären, warum eine KI Menschen benachteiligen kann.",
    },
    r1: {
      can: "Du kennst die Grundidee des AI Act.",
      missing: "Den Inhalt des AI Act kennst du noch nicht.",
    },
    r2: {
      can: "Du weißt, dass bestimmte KI-Inhalte gekennzeichnet werden müssen.",
      missing: "Du weißt noch nicht, wann man auf KI hinweisen muss.",
    },
    v1: {
      can: "Du achtest darauf, welche Daten in einen KI-Chat dürfen.",
      missing: "Dir fehlt eine klare Regel, welche Daten in einen KI-Chat dürfen.",
    },
    v2: {
      can: "Du hältst fest, wofür du KI genutzt hast.",
      missing: "Du schreibst noch nicht auf, wofür du KI genutzt hast.",
    },
    p1: {
      can: "Du arbeitest mit klaren Vorgaben, wenn du KI für eine Aufgabe nutzt.",
      missing: "Dir fehlt noch eine Methode, um eine Aufgabe mit KI anzugehen.",
    },
    p2: {
      can: "Du prüfst KI-Ergebnisse, bevor du sie für die Arbeit nutzt.",
      missing: "Du übernimmst KI-Ergebnisse, ohne sie richtig zu prüfen.",
    },
  },
  en: {
    g1: {
      can: "You can say in your own words how a language model writes text.",
      missing: "You cannot clearly explain yet what a language model does.",
    },
    g2: {
      can: "You check important claims, even when the answer sounds convincing.",
      missing: "You rarely or never check answers that sound convincing.",
    },
    u1: {
      can: "You check a suspicious video before you believe it.",
      missing: "You have no way yet to recognise a fake video.",
    },
    u2: {
      can: "You know why an AI system can put people at a disadvantage.",
      missing: "You cannot explain yet why an AI system can put people at a disadvantage.",
    },
    r1: {
      can: "You know the basic idea of the AI Act.",
      missing: "You do not know yet what the AI Act says.",
    },
    r2: {
      can: "You know that certain AI content has to be labelled.",
      missing: "You do not know yet when people have to be told about AI.",
    },
    v1: {
      can: "You pay attention to which data may go into an AI chat.",
      missing: "You have no clear rule yet for which data may go into an AI chat.",
    },
    v2: {
      can: "You record what you used AI for.",
      missing: "You do not write down yet what you used AI for.",
    },
    p1: {
      can: "You give AI clear instructions when you use it for a task.",
      missing: "You have no method yet for tackling a task with AI.",
    },
    p2: {
      can: "You check AI output before you use it for work.",
      missing: "You use AI output for work without really checking it.",
    },
  },
};

export const KI_CHECK_PAGE_COPY = {
  de: {
    title: "KI-Check: Wo stehst du?",
    description:
      "Zehn Fragen ordnen fünf Kompetenzfelder ein und führen zu einem passenden Kurs. Kein Login und keine Datenspeicherung.",
    applicationName: "KI-Check",
  },
  en: {
    title: "AI check: assess your current level",
    description:
      "Ten questions assess five AI competency fields and identify a relevant course. No login and no stored answers.",
    applicationName: "AI competency check",
  },
} as const;

export const KI_CHECK_CONTENT: Readonly<
  Record<
    Locale,
    {
      readonly dimensions: readonly DimensionMeta[];
      readonly questions: readonly Question[];
      readonly stageBands: readonly StageBand[];
      readonly ratingBands: readonly RatingBand[];
    }
  >
> = {
  de: {
    dimensions: DIMENSIONS,
    questions: QUESTIONS,
    stageBands: STAGE_BANDS,
    ratingBands: RATING_BANDS,
  },
  en: {
    dimensions: DIMENSIONS_EN,
    questions: QUESTIONS_EN,
    stageBands: STAGE_BANDS_EN,
    ratingBands: RATING_BANDS_EN,
  },
};

export function localizedDimension(
  locale: Locale,
  id: DimensionId,
): DimensionMeta {
  const dimension = KI_CHECK_CONTENT[locale].dimensions.find(
    (candidate) => candidate.id === id,
  );
  if (!dimension) throw new Error(`Unknown KI-Check dimension: ${id}`);
  return dimension;
}

export function localizedStage(locale: Locale, level: number): StageBand {
  const band = KI_CHECK_CONTENT[locale].stageBands.find(
    (candidate) => candidate.level === level,
  );
  if (!band) throw new Error(`Unknown KI-Check stage: ${level}`);
  return band;
}

export function localizedRating(locale: Locale, score: number): RatingBand {
  const bands = KI_CHECK_CONTENT[locale].ratingBands;
  return (
    bands.find((band) => score >= band.min && score < band.max) ??
    bands[bands.length - 1]
  );
}
