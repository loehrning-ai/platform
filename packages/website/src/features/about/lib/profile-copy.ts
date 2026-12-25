import type { Locale } from "@/lib/i18n/locale";

/** Kept on one line, whatever the column's width. */
const NBSP = "\u00a0";

export type ProfileOfferId = "test" | "workshop" | "app";

export type ProfileOffer = Readonly<{
  id: ProfileOfferId;
  title: string;
  text: readonly string[];
  /** Proof on this site, the strongest first. */
  links: readonly Readonly<{ label: string; href: string }>[];
}>;

export type ProfileMilestone = Readonly<{
  period: string;
  role: string;
  company: string;
  description: string;
}>;

export type ProfileStudy = Readonly<{
  id: "degree" | "oxford" | "pisa";
  place: string;
  title: string;
  detail: string;
}>;

export type ProfilePublication = Readonly<{
  year: string;
  title: string;
  /** Authors and source, as in a reference list. */
  source: string;
  /** What it is about, in the language of the page. */
  about: string;
  href: string;
}>;

type ProfileCopy = Readonly<{
  metadata: Readonly<{
    title: string;
    description: string;
    socialTitle: string;
    portraitAlt: string;
  }>;
  breadcrumbHome: string;
  personJobTitle: string;
  personDescription: string;
  knowsAbout: readonly string[];
  hero: Readonly<{
    title: string;
    intro: readonly string[];
    write: string;
  }>;
  offers: Readonly<{
    title: string;
    intro: string;
    items: readonly ProfileOffer[];
  }>;
  timeline: Readonly<{
    title: string;
    ariaLabel: string;
    notice: string;
    milestones: readonly ProfileMilestone[];
  }>;
  studies: Readonly<{ title: string; items: readonly ProfileStudy[] }>;
  publications: Readonly<{
    title: string;
    items: readonly ProfilePublication[];
  }>;
  contact: Readonly<{
    title: string;
    intro: string;
    subject: string;
    email: string;
    direct: string;
    linksLabel: string;
    linkedIn: string;
    linkedInCompany: string;
    github: string;
    feedbackPrefix: string;
    feedbackLabel: string;
  }>;
}>;

const PODCAST_PAPER = {
  year: "2024",
  title:
    "Artificial intelligence trend analysis on healthcare podcasts using topic modeling and sentiment analysis: a data-driven approach",
  href: "https://doi.org/10.1007/s12065-023-00878-4",
} as const;

const TRIAL_PAPER = {
  year: "2021",
  title:
    "Identifying a Trial Population for Clinical Studies on Diabetes Drug Testing with Neural Networks",
  href: "https://dl.gi.de/handle/20.500.12116/37772",
} as const;

export const PROFILE_COPY: Readonly<Record<Locale, ProfileCopy>> = {
  de: {
    metadata: {
      title: "Über Tim Löhr",
      description:
        "Ich bin Tim Löhr und baue loehrning.ai. Hier stehen meine beruflichen Stationen, mein Studium, wobei ich dir helfen kann und wie du mich erreichst.",
      socialTitle: "Tim Löhr von loehrning.ai",
      portraitAlt: "Tim Löhr vor der Golden Gate Bridge",
    },
    breadcrumbHome: "Start",
    personJobTitle: "Kurator von loehrning.ai",
    personDescription:
      "Tim Löhr baut loehrning.ai: acht Aufgaben, mit denen man eine KI prüft, dazu Workshops, Kurse, Apps, ein Buch und ein Blog.",
    knowsAbout: [
      "KI-Kompetenz",
      "Data Engineering",
      "Dateninfrastruktur",
      "AI-native Workflows",
      "EU AI Act",
    ],
    hero: {
      title: `Ich bin Tim${NBSP}Löhr`,
      intro: [
        "Ich habe an der FAU Erlangen-Nürnberg Informatik studiert. Angefangen habe ich 2021 als Werkstudent bei Amazon, danach war ich Data Scientist bei Apple und Red Bull und zuletzt Data Engineer bei Meta.",
        "Seit 2026 baue ich loehrning.ai. Hier findest du acht Aufgaben, mit denen du deine KI prüfst, dazu Workshops, Kurse und Apps von mir.",
      ],
      write: "Schreib mir",
    },
    offers: {
      title: "Was ich für dich tun kann",
      intro: "Bei diesen drei Dingen helfe ich gern. Schreib mir, wenn eins davon zu euch passt.",
      items: [
        {
          id: "test",
          title: "Eine Aufgabe für deine KI testen",
          text: [
            "Wenn ihr überlegt, eine Arbeit an eine KI abzugeben, kann ich das vorher mit euren Beispielen ausprobieren und aufschreiben, was dabei schiefgeht.",
            "Wie so eine Aufgabe aussieht, siehst du am Fahrplan. Dazu gehören ein Blatt, eine Frage und eine Lösung, die vorher feststeht.",
          ],
          links: [
            { label: "Aufgabe mit dem Fahrplan", href: "/tests/fahrplan" },
            { label: "So teste ich", href: "/so-teste-ich" },
          ],
        },
        {
          id: "workshop",
          title: "Einen Workshop mit deinem Team machen",
          text: [
            "Dein Team übt an einem Fall, was KI bei der Arbeit kann und wo man nachprüfen muss. Das Thema kommt aus meiner Liste oder aus eurem Betrieb.",
            `Den Workshop „Sind deine Daten bereit für KI?“ habe ich am 25.${NBSP}September 2026 live gehalten. Die Folien und das Material kannst du dir kostenlos ansehen.`,
          ],
          links: [
            {
              label: "Diesen Workshop ansehen",
              href: "/workshops/datenbereitschaft-fuer-ki",
            },
            { label: "Alle Workshops", href: "/workshops" },
          ],
        },
        {
          id: "app",
          title: "Eine kleine App bauen",
          text: [
            "Vielleicht fällt bei euch jede Woche dieselbe Arbeit an, und kein Werkzeug passt richtig dazu. Dann kann schon eine kleine App helfen.",
            "Für Lebensläufe habe ich zum Beispiel CV Engine gebaut. Du füllst eine Textdatei aus und bekommst ein PDF. Passt der Text nicht auf eine Seite, sagt dir die App Bescheid.",
          ],
          links: [
            {
              label: "CV Engine ausprobieren",
              href: "/open-source/tools/cv-engine/live",
            },
            { label: "Alle Apps", href: "/open-source" },
          ],
        },
      ],
    },
    timeline: {
      title: "Berufliche Stationen",
      ariaLabel: "Berufliche Stationen, die neueste zuerst",
      notice:
        "Die Unternehmen nenne ich nur als berufliche Stationen. Sie unterstützen oder empfehlen loehrning.ai nicht.",
      milestones: [
        {
          period: "Seit 2026",
          role: "Mein eigenes Projekt",
          company: "loehrning.ai",
          description:
            "Hier entstehen Aufgaben, mit denen du eine KI prüfst, dazu Workshops, Kurse, Apps, ein Buch und ein Blog.",
        },
        {
          period: "2025 bis 2026",
          role: "Data Engineer",
          company: "Meta",
          description: "Datenqualität, Pipelines und Analytics-Systeme.",
        },
        {
          period: "2024 bis 2025",
          role: "Data Scientist",
          company: "Red Bull",
          description:
            "KI-Werkzeuge für Fachbereiche, MLOps und Supply-Chain-Analytics.",
        },
        {
          period: "2022 bis 2024",
          role: "Data Scientist",
          company: "Apple",
          description: "Analytics, Datenmodelle und operative Auswertung.",
        },
        {
          period: "2021",
          role: "Werkstudent",
          company: "Amazon",
          description: "Meine erste Arbeit mit Daten, neben dem Studium.",
        },
      ],
    },
    studies: {
      title: "Studium",
      items: [
        {
          id: "degree",
          place: "Erlangen",
          title: "M.Sc. Informatik",
          detail:
            "FAU Erlangen-Nürnberg, Abschluss mit Auszeichnung und Deutschlandstipendium. Meine Schwerpunkte waren Daten, Machine Learning und Software Engineering.",
        },
        {
          id: "oxford",
          place: "Oxford",
          title: "Oxford ML Summer School",
          detail: "Sommerschule zu NLP und Finance.",
        },
        {
          id: "pisa",
          place: "Pisa",
          title: "Scuola Superiore Sant’Anna",
          detail: "Innovation Management (EELISA).",
        },
      ],
    },
    publications: {
      title: "Publikationen",
      items: [
        {
          ...PODCAST_PAPER,
          source:
            "Philipp Dumbach, Leo Schwinn, Tim Löhr, Phi Long Do und Bjoern M. Eskofier. In: Evolutionary Intelligence 17, Seiten 2145 bis 2166.",
          about: "Fachartikel über KI-Trends in Healthcare-Podcasts.",
        },
        {
          ...TRIAL_PAPER,
          source:
            "Tim Löhr. In: SKILL 2021, Gesellschaft für Informatik, Seiten 127 bis 138.",
          about:
            "Konferenzbeitrag über die Auswahl der Teilnehmenden für Diabetes-Studien.",
        },
      ],
    },
    contact: {
      title: "Schreib mir",
      intro:
        "Schreib am besten gleich dazu, worum es geht und wer damit arbeiten soll. Der Knopf öffnet dein Mailprogramm.",
      subject: "Beratung, Workshop oder App",
      email: "E-Mail schreiben",
      direct: "Meine Adresse:",
      linksLabel: "Weitere Kontaktwege",
      linkedIn: "Auf LinkedIn schreiben",
      linkedInCompany: "loehrning.ai auf LinkedIn",
      github: "Mein GitHub-Profil",
      feedbackPrefix: "Hast du einen Fehler gefunden? Dann melde ihn über",
      feedbackLabel: "die Kontaktseite",
    },
  },
  en: {
    metadata: {
      title: "About Tim Löhr",
      description:
        "I am Tim Löhr and I build loehrning.ai. Here are my past jobs, my studies, what I can help you with and how to reach me.",
      socialTitle: "Tim Löhr of loehrning.ai",
      portraitAlt: "Tim Löhr in front of the Golden Gate Bridge",
    },
    breadcrumbHome: "Home",
    personJobTitle: "Curator of loehrning.ai",
    personDescription:
      "Tim Löhr builds loehrning.ai: eight tasks for testing an AI, along with workshops, courses, apps, a book and a blog.",
    knowsAbout: [
      "AI literacy",
      "Data engineering",
      "Data infrastructure",
      "AI-native workflows",
      "EU AI Act",
    ],
    hero: {
      title: `I am Tim${NBSP}Löhr`,
      intro: [
        "I studied computer science at FAU Erlangen-Nuremberg. I started in 2021 as a working student at Amazon, then worked as a data scientist at Apple and Red Bull and most recently as a data engineer at Meta.",
        "I have been building loehrning.ai since 2026. It has eight tasks you can test your AI with, and workshops, courses and apps I made.",
      ],
      write: "Write to me",
    },
    offers: {
      title: "What I can do for you",
      intro: "I am happy to help with these three things. Write to me if one of them suits you.",
      items: [
        {
          id: "test",
          title: "Test a task for your AI",
          text: [
            "If you are thinking about handing a piece of work to an AI, I can try it with your examples first and write down what goes wrong.",
            "The timetable shows what such a task looks like. It has a sheet, a question and a solution that is fixed beforehand.",
          ],
          links: [
            {
              label: "The timetable task (in German)",
              href: "/tests/fahrplan",
            },
            { label: "How I test (in German)", href: "/so-teste-ich" },
          ],
        },
        {
          id: "workshop",
          title: "Run a workshop with your team",
          text: [
            "Your team works through a case and practises what AI can do at work and where people need to check it. The topic comes from my list or from your own company.",
            `I ran the workshop “Are your data ready for AI?” live on 25${NBSP}September 2026. You can look at the slides and the material for free.`,
          ],
          links: [
            {
              label: "See this workshop",
              href: "/workshops/datenbereitschaft-fuer-ki",
            },
            { label: "All workshops", href: "/workshops" },
          ],
        },
        {
          id: "app",
          title: "Build a small app",
          text: [
            "Maybe the same work comes up every week and no tool really fits it. Even a small app can help then.",
            "For CVs, for example, I built CV Engine. You fill in a text file and get a PDF. If the text does not fit on one page, the app tells you.",
          ],
          links: [
            {
              label: "Try CV Engine",
              href: "/open-source/tools/cv-engine/live",
            },
            { label: "All apps", href: "/open-source" },
          ],
        },
      ],
    },
    timeline: {
      title: "Professional timeline",
      ariaLabel: "Professional roles, newest first",
      notice:
        "I name these companies only as past roles. They do not endorse or support loehrning.ai.",
      milestones: [
        {
          period: "Since 2026",
          role: "My own project",
          company: "loehrning.ai",
          description:
            "Tasks for testing AI, workshops, courses, apps, a book and a blog.",
        },
        {
          period: "2025 to 2026",
          role: "Data engineer",
          company: "Meta",
          description: "Data quality, pipelines and analytics systems.",
        },
        {
          period: "2024 to 2025",
          role: "Data scientist",
          company: "Red Bull",
          description:
            "AI tools for specialist teams, MLOps and supply-chain analytics.",
        },
        {
          period: "2022 to 2024",
          role: "Data scientist",
          company: "Apple",
          description: "Analytics, data models and operational analysis.",
        },
        {
          period: "2021",
          role: "Working student",
          company: "Amazon",
          description: "My first job with data, alongside my studies.",
        },
      ],
    },
    studies: {
      title: "Studies",
      items: [
        {
          id: "degree",
          place: "Erlangen",
          title: "M.Sc. Computer Science",
          detail:
            "FAU Erlangen-Nuremberg, graduated with distinction and a Deutschlandstipendium. My focus was data, machine learning and software engineering.",
        },
        {
          id: "oxford",
          place: "Oxford",
          title: "Oxford ML Summer School",
          detail: "Summer school on NLP and finance.",
        },
        {
          id: "pisa",
          place: "Pisa",
          title: "Scuola Superiore Sant’Anna",
          detail: "Innovation Management (EELISA).",
        },
      ],
    },
    publications: {
      title: "Publications",
      items: [
        {
          ...PODCAST_PAPER,
          source:
            "Philipp Dumbach, Leo Schwinn, Tim Löhr, Phi Long Do and Bjoern M. Eskofier. In: Evolutionary Intelligence 17, pages 2145 to 2166.",
          about: "Journal article on AI trends in healthcare podcasts.",
        },
        {
          ...TRIAL_PAPER,
          source:
            "Tim Löhr. In: SKILL 2021, Gesellschaft für Informatik, pages 127 to 138.",
          about:
            "Conference paper on choosing participants for diabetes studies.",
        },
      ],
    },
    contact: {
      title: "Write to me",
      intro:
        "It helps if you say what it is about and who will work with it. The button opens your mail program.",
      subject: "Consulting, workshop or app",
      email: "Send an email",
      direct: "My address:",
      linksLabel: "Other ways to reach me",
      linkedIn: "Message me on LinkedIn",
      linkedInCompany: "loehrning.ai on LinkedIn",
      github: "My GitHub profile",
      feedbackPrefix: "Have you found a mistake? You can report it through",
      feedbackLabel: "the contact page",
    },
  },
} as const;
