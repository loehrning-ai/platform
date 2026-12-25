import type { Locale } from "@/lib/i18n/locale";
import type {
  OpenSourceArtifact,
  SoftwareArtifactDeliveryMode,
  SoftwareArtifactStatus,
} from "./artifacts";

export const OPEN_SOURCE_PAGE_COPY = {
  de: {
    metadata: {
      title: "Apps, die ich gebaut habe",
      description:
        "reelcode macht aus einer Textdatei einen kurzen Film, CV Engine einen einseitigen Lebenslauf. Beide laufen auf deinem Rechner, der Code ist offen.",
      socialDescription:
        "Zwei Programme mit offenem Code, die du auf deinem eigenen Rechner startest.",
    },
    title: "Apps, die ich gebaut habe",
    introduction:
      "Du startest sie auf deinem eigenen Rechner. Der Code ist offen: Du darfst ihn lesen, ändern und weitergeben.",
    externalTab: ", öffnet in neuem Tab",
    contents: "Auf dieser Seite",
    wall: "Apps",
    actions: {
      guide: "Zur Anleitung",
      tryIt: "Im Browser ausprobieren",
      source: "Quellcode auf GitHub",
    },
    /** What this website itself has to offer: its public code. */
    website: {
      title: "Auch der Code dieser Website ist offen",
      before: "Er liegt ",
      repository: "auf GitHub",
      between: ". Für Texte, Bilder und ",
      courses: "Kurse",
      middle: " gelten eigene Regeln, sie stehen in der ",
      licensePolicy: "Lizenzrichtlinie",
      after: ".",
    },
  },
  en: {
    metadata: {
      title: "Apps I built",
      description:
        "reelcode turns a text file into a short film, CV Engine into a one-page CV. Both run on your own computer, and the code is open.",
      socialDescription:
        "Two programs with open code that you run on your own computer.",
    },
    title: "Apps I built",
    introduction:
      "You run them on your own computer. The code is open: you may read it, change it and pass it on.",
    externalTab: ", opens in a new tab",
    contents: "On this page",
    wall: "Apps",
    actions: {
      guide: "Read the guide",
      tryIt: "Try it in the browser",
      source: "Source code on GitHub",
    },
    website: {
      title: "The code of this website is open too",
      before: "It is ",
      repository: "on GitHub",
      between: ". Texts, pictures and ",
      courses: "courses",
      middle: " have their own rules, which you find in the ",
      licensePolicy: "license policy",
      after: ".",
    },
  },
} as const;

/**
 * Status, licence, language and revision as plain sentences. The words in
 * between are links on the page: licence and revision.
 */
export const TOOL_FACTS_COPY = {
  de: {
    statuses: {
      experimental: "Das Programm ist noch experimentell und kann sich ändern.",
      stable: "Das Programm ist stabil.",
      maintenance: "Das Programm bekommt nur noch Fehlerkorrekturen.",
      archived: "Das Programm wird nicht mehr weiterentwickelt.",
    },
    delivery: {
      "source-only": "Es läuft auf deinem Rechner.",
      "internal-route":
        "Es läuft auf deinem Rechner, ein Beispiel steht hier im Browser.",
      "external-service": "Es läuft bei einem anderen Anbieter.",
      "hosted-service":
        "Es läuft auf Servern von loehrning.ai bei Hetzner in der EU.",
    },
    language: (language: string) => `Sprache: ${language}.`,
    licenseBefore: "Lizenz: ",
    /** Named when the record has no license identifier. */
    license: "Lizenztext",
    revisionBefore: "Beschrieben ist der Stand ",
  },
  en: {
    statuses: {
      experimental: "The program is still experimental and may change.",
      stable: "The program is stable.",
      maintenance: "The program only receives bug fixes.",
      archived: "The program is no longer developed.",
    },
    delivery: {
      "source-only": "It runs on your computer.",
      "internal-route":
        "It runs on your computer, and an example is here in the browser.",
      "external-service": "It runs with another provider.",
      "hosted-service":
        "It runs on loehrning.ai servers at Hetzner in the EU.",
    },
    language: (language: string) => `Language: ${language}.`,
    licenseBefore: "License: ",
    license: "license text",
    revisionBefore: "This page describes revision ",
  },
} as const satisfies Record<
  Locale,
  {
    readonly statuses: Record<SoftwareArtifactStatus, string>;
    readonly delivery: Record<SoftwareArtifactDeliveryMode, string>;
    readonly language: (language: string) => string;
    readonly licenseBefore: string;
    readonly license: string;
    readonly revisionBefore: string;
  }
>;

/** Copy of the film or drawing with its timeline and play controls. */
export const SPECIMEN_COPY = {
  de: {
    ruler: (title: string) => `Zeitleiste ${title}`,
    play: "Abspielen",
    pause: "Anhalten",
    again: "Nochmal",
    chapters: (title: string) => `Szenen von ${title}`,
    scenes: "Die Szenen heißen",
  },
  en: {
    ruler: (title: string) => `Timeline ${title}`,
    play: "Play",
    pause: "Pause",
    again: "Again",
    chapters: (title: string) => `Scenes of ${title}`,
    scenes: "The scenes are called",
  },
} as const;

/** The drawn CV Engine build: chapters, button, live region, caption. */
export const CV_ENGINE_SPECIMEN_COPY = {
  de: {
    title: "Was passiert, wenn der Text zu lang wird",
    lead: "Eine zweite Seite druckt CV Engine nicht. Du änderst dann das Layout oder kürzt, und das Programm sagt dir, ob es reicht.",
    chapters: [
      "Das Programm liest cv.yaml",
      "Es setzt den Text auf die Seite",
      "Mit einer Station mehr beginnt eine zweite Seite, und der Build bricht ab",
      "Enger gesetzt passt alles wieder auf eine Seite",
    ],
    toy: "Noch eine Station",
    toyBack: "Zurück auf eine Seite",
    twoPages: "Zwei Seiten. Der Build bricht ab.",
    onePage: "Eine Seite. Exit 0.",
    onePageBadge: "1 Seite",
    twoPagesBadge: "2 Seiten",
    caption: "Die Zeichnung ist nachgestellt. So verhält sich engine/build.py.",
  },
  en: {
    title: "What happens when the text gets too long",
    lead: "CV Engine does not print a second page. You then change the layout or cut the text, and the program tells you whether that is enough.",
    chapters: [
      "The program reads cv.yaml",
      "It sets the text on the page",
      "One more job starts a second page, and the build stops",
      "Set tighter, everything fits on one page again",
    ],
    toy: "One more job",
    toyBack: "Back to one page",
    twoPages: "Two pages. The build stops.",
    onePage: "One page. Exit 0.",
    onePageBadge: "1 page",
    twoPagesBadge: "2 pages",
    caption: "The drawing is a reconstruction. This is how engine/build.py behaves.",
  },
} as const;

/** The real cv.yaml and the page CV Engine made from it, side by side. */
export const CV_EXAMPLE_COPY = {
  de: {
    input: "Das schreibst du in cv.yaml",
    output: "Das macht CV Engine daraus",
    file: "cv.yaml von Mira Kessler",
    page: "Die fertige A4-Seite: der Lebenslauf von Mira Kessler mit Berufserfahrung, Ausbildung, Kenntnissen und Projekten.",
    caption:
      "Mira Kessler ist erfunden, die Seite hat CV Engine gesetzt. Deutsche Überschriften kann das Programm seit Pull Request 24, der Stand in der Anleitung ist älter.",
    pdf: "Das PDF öffnen",
  },
  en: {
    input: "You write this in cv.yaml",
    output: "CV Engine turns it into this",
    file: "cv.yaml of Mira Kessler",
    page: "The finished A4 page: Mira Kessler's CV with experience, education, skills and projects.",
    caption:
      "Mira Kessler is invented, and CV Engine set the page. It was built with the version from pull request 24, which is newer than the one in the guide.",
    pdf: "Open the PDF",
  },
} as const;

/** An extra line under a tool's film, keyed by artifact id. */
export const STAGE_NOTES: Record<string, Record<Locale, string>> = {
  "tool:reelcode": {
    de: "Hier läuft er ohne Ton.",
    en: "It plays without sound here.",
  },
};

export const OPEN_SOURCE_DETAIL_COPY = {
  de: {
    breadcrumbHome: "Start",
    breadcrumbApps: "Apps",
    back: "Alle Apps",
    transcript: "Transkript lesen",
    videoLabel: "Video",
    open: "Öffnen",
    openInternal: "Im Browser ausprobieren",
    source: "Quellcode auf GitHub",
    externalTab: ", öffnet in neuem Tab",
    oneCommand: "Auf deinem Rechner starten",
    oneCommandLead:
      "Kopiere den Befehl in dein Terminal. Er lädt den Code, richtet alles ein und baut das Beispiel.",
    pictures: "So sieht es aus",
  },
  en: {
    breadcrumbHome: "Home",
    breadcrumbApps: "Apps",
    back: "All apps",
    transcript: "Read transcript",
    videoLabel: "Video",
    open: "Open",
    openInternal: "Try it in the browser",
    source: "Source code on GitHub",
    externalTab: ", opens in a new tab",
    oneCommand: "Run it on your computer",
    oneCommandLead:
      "Copy the command into your terminal. It downloads the code, sets everything up and builds the example.",
    pictures: "What it looks like",
  },
} as const;

export const SOFTWARE_GUIDE_COPY = {
  de: {
    copy: "Kopieren",
    copied: "Kopiert",
    copyCommand: (title: string) => `Befehl für ${title}`,
    howItWorks: "So funktioniert es",
    input: "Du gibst dem Programm ",
    outputBefore: "Heraus kommt ",
    dataFlow: "Wohin deine Daten gehen",
    prerequisites: "Das brauchst du",
    installation: "Schritt für Schritt installieren",
    usage: "So benutzt du es",
    integration: "Mit anderen Programmen",
    integrationTargets: "Arbeitet zusammen mit",
    limits: "Grenzen",
    documentation: "Zum Weiterlesen",
    externalTab: ", öffnet in neuem Tab",
  },
  en: {
    copy: "Copy",
    copied: "Copied",
    copyCommand: (title: string) => `Command for ${title}`,
    howItWorks: "How it works",
    input: "You give the program ",
    outputBefore: "You get ",
    dataFlow: "Where your data goes",
    prerequisites: "What you need",
    installation: "Install it step by step",
    usage: "How to use it",
    integration: "With other programs",
    integrationTargets: "Works with",
    limits: "Limits",
    documentation: "Read more",
    externalTab: ", opens in a new tab",
  },
} as const;

interface EnglishProcedure {
  readonly summary: string;
  readonly steps: readonly { readonly title: string; readonly detail: string }[];
}

/**
 * English display copy of one artifact. Lists are index-aligned with the
 * registry record. Commands, paths, hashes, chapter tokens and every other
 * publication fact always come from the registry.
 */
export interface ArtifactEnglishCopy {
  readonly eyebrow: string;
  readonly description: string;
  readonly language: string;
  readonly guide: {
    readonly statusNote: string;
    readonly dataFlow: string;
    readonly prerequisites: readonly {
      readonly label: string;
      readonly detail: string;
    }[];
    readonly installation: EnglishProcedure;
    readonly usage: EnglishProcedure;
    readonly integration: EnglishProcedure & {
      readonly targets?: readonly string[];
    };
    readonly documentation: { readonly label: string };
    readonly screenshot: { readonly alt: string };
    readonly demo?: readonly { readonly alt: string; readonly caption: string }[];
    readonly relatedLearning: readonly {
      readonly title: string;
      readonly description: string;
    }[];
    readonly formula?: { readonly process: string; readonly output: string };
    readonly quickstartNote?: string;
    readonly specimenAlt?: string;
    readonly outputFilmAlts?: readonly string[];
    readonly liveExample?: {
      readonly title: string;
      readonly summary: string;
      readonly links: readonly { readonly label: string; readonly detail: string }[];
    };
  };
}

const CV_ENGINE_ENGLISH_COPY: ArtifactEnglishCopy = {
  eyebrow: "Tool · CV rendering",
  description:
    "CV Engine turns a text file into a CV as a PDF, exactly one A4 page long. If the text gets too long, the program stops.",
  language: "English",
  guide: {
    statusNote:
      "The format of cv.yaml and the templates may still change. You run the tool yourself on your own computer; there is no hosted version. I cannot promise a reply to every issue. Before you configure anything, read docs/data-flow.md in the repository. It shows which data stays on your computer.",
    dataFlow:
      "The core runs entirely locally. Your cv.yaml, the fonts and the CSS stay in the program's folder. The PDF build needs neither network nor API key. Without configuration, the editor talks only to 127.0.0.1 and keeps documents in memory. Only the Supabase variant you host yourself (DEPLOY.md) saves them. The optional AI import and text generation send text to your provider with your key, or stay local with Ollama. The example here in the browser only loads finished pages of an invented person.",
    prerequisites: [
      {
        label: "Python 3.13",
        detail:
          "The engine and editor run on CPython 3.13; older versions are untested.",
      },
      {
        label: "Pango and Cairo",
        detail:
          "WeasyPrint uses these system libraries to typeset the PDF. Without them, the first build fails with a library error.",
      },
      {
        label: "Your own API key, optional",
        detail:
          "Only for PDF or DOCX import and generated text. The form, preview and PDF build work without a key.",
      },
    ],
    installation: {
      summary:
        "These are the same steps as in the one command, one by one. You need no account, no server and no key.",
      steps: [
        {
          title: "Install system libraries",
          detail:
            "On macOS, the command below is enough; on Debian or Ubuntu, use sudo apt install libpango-1.0-0 libpangoft2-1.0-0 libcairo2.",
        },
        {
          title: "Check out the reviewed source revision",
          detail:
            "This guide, its screenshots and checksums belong to exactly this revision.",
        },
        {
          title: "Create a Python virtual environment",
          detail:
            "It keeps the dependencies apart from your global Python installation.",
        },
        {
          title: "Install the dependencies",
          detail:
            "requirements.lock records the expected hash for every package. If one does not match, pip stops.",
        },
        {
          title: "Verify the installation with the test suite",
          detail:
            "The suite checks the renderer, schema, importer and security rules without a running server. End-to-end tests need a running editor and are excluded.",
        },
      ],
    },
    usage: {
      summary:
        "You write in the YAML file, try things in the editor and let the build check the page count.",
      steps: [
        {
          title: "Create and edit your local file",
          detail:
            "content/cv.yaml is the durable local source for your CV. Git ignores it so personal data cannot reach a fork by accident.",
        },
        {
          title: "Try the form and preview",
          detail:
            "Flask binds only to 127.0.0.1:5567. Form or raw YAML is on the left, the A4 page WeasyPrint prints on the right; the badge shows the page count, green for one page and red from two. This mode keeps everything in memory and does not write content/cv.yaml, so download the PDF before you stop the process.",
        },
        {
          title: "Change the layout instead of deleting content",
          detail:
            "Eight templates are included: classic, modern, sidebar, executive, technical, ats-compact, consulting and minimal. Themes set accent colour, font and density; you can override density per build.",
        },
        {
          title: "Let the build decide",
          detail:
            "engine/build.py renders the PDF and counts its pages. One page returns exit code 0 and writes output/cv.pdf. With two pages, no PDF is written; the command reports the first heading on the overflow page to stderr, for example First section on the overflow page: 'Projects', and returns exit code 1.",
        },
      ],
    },
    integration: {
      summary:
        "content/cv.yaml is a plain text file, so Git, the importer and CI work with it directly.",
      steps: [
        {
          title: "Version the CV",
          detail:
            "Every change becomes a diff you can still read years later. Version content/cv.yaml only in your own private repository.",
        },
        {
          title: "Import existing files",
          detail:
            "The importer converts rendercv YAML and plain text deterministically, without a provider or network. PDF and DOCX go through the selected AI provider with your key; without a key, this path stops with an error.",
        },
        {
          title: "Add the build to a pipeline",
          detail:
            "The build returns exit code 0 only for exactly one page. A pipeline can check that without extra code.",
        },
      ],
    },
    documentation: { label: "README in the repository" },
    screenshot: {
      alt: "The editor: YAML on the left, the A4 preview with its 1 page badge on the right.",
    },
    demo: [
      {
        alt: "The editor form at Experience: one card per entry with labelled fields for role, company, period and bullet points, plus reorder arrows.",
        caption:
          "In the form, every field has a visible label. You reorder and shorten lists without touching YAML.",
      },
      {
        alt: "The same screen with the YAML tab active: raw text with syntax highlighting on the left, the unchanged A4 preview on the right.",
        caption:
          "In the YAML tab you write the text directly. Form and file share one source.",
      },
      {
        alt: "The display panel open above the form: controls for accent colour, font, density and paper tone, then presets such as Default, Forest and Harvard Crimson.",
        caption:
          "If the text does not fit on one page, you change the font or the density here.",
      },
      {
        alt: "The finished PDF as one A4 page with header, experience, education, skills and projects.",
        caption:
          "The build delivers exactly one page.",
      },
    ],
    relatedLearning: [
      {
        title: "AI-native work course",
        description:
          "Practise reviewing AI output, such as the import from your old PDF.",
      },
    ],
    formula: {
      process: "WeasyPrint sets the A4 page from it and counts the pages",
      output: "cv.pdf with exactly one page",
    },
    quickstartNote:
      "You need Python 3.13 and Pango. On a Mac, brew install pango installs it. For Debian and Ubuntu, the command is in the guide. You do not need an API key.",
  },
};

const REELCODE_ENGLISH_COPY: ArtifactEnglishCopy = {
  eyebrow: "Tool · Motion design",
  description:
    "reelcode turns a text file into a short film with music, in four formats at once. With Claude Code, you describe the film in plain words.",
  language: "English",
  guide: {
    statusNote:
      "This is version 0.1. It is tested on macOS. On Linux it only runs in the automated checks, and it is not tested on Windows. The project.json format may still change. I cannot promise a reply to every issue.",
    dataFlow:
      "Everything renders on your computer. Chromium runs without network, and reelcode refuses outside addresses. Only the one-time setup needs the network, for about 1.2 GB of Chromium and Python packages. The optional ElevenLabs voice-over also needs the network and your own key.",
    prerequisites: [
      { label: "Node.js 20 or newer", detail: "For the CLI and the engine." },
      { label: "ffmpeg", detail: "Cuts and encodes the formats." },
      { label: "Python 3.12 or uv", detail: "For music and mixing on the beat." },
      {
        label: "Claude Code, optional",
        detail: "For the plugin that drives draft, review and fixes.",
      },
    ],
    installation: {
      summary: "These are the same steps as in the one command, one by one.",
      steps: [
        {
          title: "Check out the reviewed source revision",
          detail:
            "This guide, its films and checksums belong to exactly this revision.",
        },
        {
          title: "Install dependencies",
          detail: "npx then runs the copy in your checkout.",
        },
        {
          title: "Set up once",
          detail:
            "Downloads Chromium for Playwright (about 570 MB) and the Python packages (about 290 MB).",
        },
        {
          title: "Check the installation",
          detail: "doctor tells you what is still missing.",
        },
      ],
    },
    usage: {
      summary:
        "You describe the film in project.json, and reelcode renders every format.",
      steps: [
        {
          title: "Render the example film",
          detail: "A draft takes about a minute on Apple Silicon.",
        },
        {
          title: "Your own project from a template",
          detail:
            "Eight templates, such as data-story, product-launch or logo-sting.",
        },
        {
          title: "Render the final",
          detail: "60 frames per second with motion blur.",
        },
      ],
    },
    integration: {
      summary:
        "reelcode works best with a coding agent. The agent writes project.json, checks its draft on a contact sheet and fixes it.",
      targets: ["Claude Code", "other coding agents", "project.json", "MP4"],
      steps: [
        {
          title: "Add the marketplace in Claude Code",
          detail: "Once per machine.",
        },
        {
          title: "Install the plugin",
          detail: "Then you describe the film in plain words.",
        },
        {
          title: "Other agents",
          detail: "Have the agent read docs/AGENTS_GUIDE.md first.",
        },
      ],
    },
    documentation: { label: "README in the repository" },
    screenshot: {
      alt: "reelcode: the same line WE MAKE TYPE MOVE in 9:16, 1:1, 4:5 and 16:9.",
    },
    demo: [
      {
        alt: "Contact sheet with 32 frames from the example film, in six rows.",
        caption:
          "The agent checks its draft on a contact sheet like this one and then fixes it.",
      },
    ],
    relatedLearning: [
      {
        title: "AI-native work course",
        description: "Practise reviewing and fixing an agent's drafts.",
      },
    ],
    formula: {
      process:
        "Chromium draws every frame, ffmpeg turns the frames into films, and Python puts the music on the beat",
      output: "a film in four formats",
    },
    quickstartNote:
      "You need Node.js 20, ffmpeg and Python 3.12 or uv. The first time, the command downloads about 1.2 GB.",
    specimenAlt:
      "The example film moves type on the beat, from ON THE BEAT to REELCODE.",
    outputFilmAlts: [
      "The same film in 9:16, 1:1 and 4:5, with 16:9 below. All four run in sync.",
    ],
  },
};

/** Every published tool or project needs an entry here. */
export const ENGLISH_ARTIFACT_COPY: Readonly<
  Record<string, ArtifactEnglishCopy>
> = {
  "tool:cv-engine": CV_ENGINE_ENGLISH_COPY,
  "tool:reelcode": REELCODE_ENGLISH_COPY,
};

function overlaySteps<Step extends object>(
  steps: readonly Step[],
  english: EnglishProcedure["steps"],
): Step[] {
  return steps.map((step, index) => ({ ...step, ...english[index] }));
}

/**
 * Returns display copy only. Publication identifiers, URLs, commits, commands,
 * hashes, licenses, dimensions, and lifecycle fields always come from the
 * validated registry record.
 */
export function localizeOpenSourceArtifact<Artifact extends OpenSourceArtifact>(
  artifact: Artifact,
  locale: Locale,
): Artifact {
  const copy = ENGLISH_ARTIFACT_COPY[artifact.id];
  if (locale === "de" || !copy || artifact.kind === "video") {
    return artifact;
  }

  const guide = artifact.guide;
  const english = copy.guide;
  const specimen = guide.specimen;
  return {
    ...artifact,
    eyebrow: copy.eyebrow,
    description: copy.description,
    language: copy.language,
    guide: {
      ...guide,
      statusNote: english.statusNote,
      dataFlow: english.dataFlow,
      prerequisites: guide.prerequisites.map((item, index) => ({
        ...item,
        ...english.prerequisites[index],
      })),
      installation: {
        summary: english.installation.summary,
        steps: overlaySteps(guide.installation.steps, english.installation.steps),
      },
      usage: {
        summary: english.usage.summary,
        steps: overlaySteps(guide.usage.steps, english.usage.steps),
      },
      integration: {
        summary: english.integration.summary,
        targets: english.integration.targets ?? guide.integration.targets,
        steps: overlaySteps(guide.integration.steps, english.integration.steps),
      },
      documentation: { ...guide.documentation, ...english.documentation },
      screenshot: { ...guide.screenshot, ...english.screenshot },
      demo: guide.demo?.map((step, index) => ({
        ...step,
        ...english.demo?.[index],
      })),
      relatedLearning: guide.relatedLearning.map((item, index) => ({
        ...item,
        ...english.relatedLearning[index],
      })),
      formula:
        guide.formula && english.formula
          ? { ...guide.formula, ...english.formula }
          : guide.formula,
      quickstart:
        guide.quickstart && english.quickstartNote
          ? { ...guide.quickstart, note: english.quickstartNote }
          : guide.quickstart,
      specimen:
        specimen?.kind === "film" && english.specimenAlt
          ? { ...specimen, film: { ...specimen.film, alt: english.specimenAlt } }
          : specimen,
      outputFilms: guide.outputFilms?.map((film, index) => ({
        ...film,
        alt: english.outputFilmAlts?.[index] ?? film.alt,
      })),
      liveExample:
        guide.liveExample && english.liveExample
          ? {
              title: english.liveExample.title,
              summary: english.liveExample.summary,
              links: guide.liveExample.links.map((link, index) => ({
                ...link,
                ...english.liveExample?.links[index],
              })),
            }
          : guide.liveExample,
    },
  } as Artifact;
}
