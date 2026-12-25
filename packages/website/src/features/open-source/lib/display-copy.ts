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
        "reelcode macht kurze Filme aus bewegter Schrift, CV Engine bringt deinen Lebenslauf auf eine A4-Seite. Beide laufen auf deinem Rechner, der Code ist offen.",
      socialDescription:
        "Zwei Programme mit offenem Code, die du auf deinem eigenen Rechner startest.",
    },
    title: "Apps, die ich gebaut habe",
    introduction:
      "Eine App macht kurze Filme, die andere deinen Lebenslauf. Du startest sie auf deinem eigenen Rechner.",
    /** True while every published tool is free, English and experimental. */
    note: "Beide sind kostenlos, auf Englisch und noch experimentell. Zum Installieren brauchst du das Terminal.",
    externalTab: ", öffnet in neuem Tab",
    contents: "Auf dieser Seite",
    wall: "Apps",
    actions: {
      guide: "Zur Anleitung",
      tryIt: "Im Browser ausprobieren",
      source: "Quellcode auf GitHub",
    },
    /** The code of the apps and of this website, and what it does not cover. */
    website: {
      title: "Du darfst den Code weiterverwenden",
      before:
        "Den Code der Apps darfst du lesen, ändern und weitergeben. Der Code dieser Website liegt ebenfalls ",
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
        "reelcode makes short films with moving type, and CV Engine fits your CV on one A4 page. Both run on your own computer, and the code is open.",
      socialDescription:
        "Two programs with open code that you run on your own computer.",
    },
    title: "Apps I built",
    introduction:
      "One app makes short films, the other makes your CV. You run them on your own computer.",
    note: "Both are free, in English and still experimental. You need the terminal to install them.",
    externalTab: ", opens in a new tab",
    contents: "On this page",
    wall: "Apps",
    actions: {
      guide: "Read the guide",
      tryIt: "Try it in the browser",
      source: "Source code on GitHub",
    },
    website: {
      title: "You may reuse the code",
      before:
        "You may read the code of the apps, change it and pass it on. The code of this website is also ",
      repository: "on GitHub",
      between: ". Texts, pictures and ",
      courses: "courses",
      middle: " have their own rules, which you find in the ",
      licensePolicy: "licence policy",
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
  },
  en: {
    ruler: (title: string) => `Timeline ${title}`,
    play: "Play",
    pause: "Pause",
    again: "Again",
    chapters: (title: string) => `Scenes of ${title}`,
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
      "Mit einer Berufsstation mehr beginnt eine zweite Seite, und das Programm bricht ab",
      "Enger gesetzt passt alles wieder auf eine Seite",
    ],
    toy: "Noch eine Station",
    toyBack: "Zurück auf eine Seite",
    twoPages: "Zwei Seiten. Das Programm bricht ab.",
    onePage: "Alles passt auf eine Seite.",
    onePageBadge: "1 Seite",
    twoPagesBadge: "2 Seiten",
    caption: "Diese Zeichnung stellt nach, was das Programm dabei tut.",
  },
  en: {
    title: "What happens when the text gets too long",
    lead: "CV Engine does not print a second page. You then change the layout or cut the text, and the program tells you whether that is enough.",
    chapters: [
      "The program reads cv.yaml",
      "It sets the text on the page",
      "One more job starts a second page, and the program stops",
      "Set tighter, everything fits on one page again",
    ],
    toy: "One more job",
    toyBack: "Back to one page",
    twoPages: "Two pages. The program stops.",
    onePage: "Everything fits on one page.",
    onePageBadge: "1 page",
    twoPagesBadge: "2 pages",
    caption: "This drawing re-enacts what the program does.",
  },
} as const;

/** The real cv.yaml and the page CV Engine made from it, side by side. */
export const CV_EXAMPLE_COPY = {
  de: {
    input: "Das schreibst du in die Textdatei",
    output: "Das macht CV Engine daraus",
    file: "cv.yaml von Mira Kessler",
    page: "Die fertige A4-Seite: der Lebenslauf von Mira Kessler mit Berufserfahrung, Ausbildung, Kenntnissen und Projekten.",
    caption: "Mira Kessler ist erfunden, die Seite hat CV Engine gesetzt.",
    pdf: "Das PDF öffnen",
  },
  en: {
    input: "You write this in the text file",
    output: "CV Engine turns it into this",
    file: "cv.yaml of Mira Kessler",
    page: "The finished A4 page: Mira Kessler's CV with experience, education, skills and projects.",
    caption: "Mira Kessler is invented, and CV Engine set the page.",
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
    install: "Installieren",
    source: "Quellcode auf GitHub",
    externalTab: ", öffnet in neuem Tab",
    oneCommand: "Auf deinem Rechner starten",
    oneCommandLead:
      "Kopier den Befehl in dein Terminal. Er lädt den Code, richtet alles ein und baut das Beispiel.",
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
    install: "Install it",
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
    dataFlow: "Wohin deine Daten gehen",
    prerequisites: "Das brauchst du",
    installation: "Schritt für Schritt installieren",
    showSteps: "Schritte einzeln zeigen",
    hideSteps: "Schritte verbergen",
    showExamples: "Beispiele zeigen",
    hideExamples: "Beispiele verbergen",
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
    dataFlow: "Where your data goes",
    prerequisites: "What you need",
    installation: "Install it step by step",
    showSteps: "Show the single steps",
    hideSteps: "Hide the steps",
    showExamples: "Show examples",
    hideExamples: "Hide the examples",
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
      readonly title?: string;
      readonly targets?: readonly string[];
    };
    readonly documentation: { readonly label: string };
    readonly screenshot: { readonly alt: string };
    readonly demo?: readonly { readonly alt: string; readonly caption: string }[];
    readonly relatedLearning: readonly {
      readonly title: string;
      readonly description: string;
    }[];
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
    "CV Engine turns a text file into a CV as a PDF that is exactly one A4 page long. If the text gets too long, the program tells you.",
  language: "English",
  guide: {
    statusNote:
      "The format of `cv.yaml` and the templates may still change. You run the tool yourself on your own computer; there is no hosted version. German headings in the PDF exist only in a newer version so far (pull request 24), and the page for trying it out has the command for it. I cannot promise a reply to every report on GitHub.",
    dataFlow:
      "Building the PDF runs entirely locally, without network or API key. The editor also runs only on your computer and forgets everything when you stop it. It saves permanently only if you set it up with Supabase yourself (`DEPLOY.md`). If you let an AI read your old CV or write text, that text goes to the provider whose key you enter. With Ollama, this stays on your computer too. The example here in the browser only loads finished pages of an invented person. You find the details in `docs/data-flow.md` in the repository.",
    prerequisites: [
      {
        label: "Python 3.13",
        detail:
          "The program and the editor run on it. Older versions are untested.",
      },
      {
        label: "Pango and Cairo",
        detail:
          "These libraries set the text on the page. On a Mac you install them with `brew install pango`, on Debian and Ubuntu with `sudo apt install libpango-1.0-0 libpangoft2-1.0-0 libcairo2`. On a Mac with Apple silicon, also enter `export DYLD_FALLBACK_LIBRARY_PATH=/opt/homebrew/lib` afterwards.",
      },
      {
        label: "Your own API key, optional",
        detail:
          "You need it only if an AI should read your old CV from a PDF or DOCX file or write text for you.",
      },
    ],
    installation: {
      summary:
        "These are the same steps as in the command, one after the other. You need no account and no key.",
      steps: [
        {
          title: "Install system libraries",
          detail:
            "The command is for a Mac. On Debian and Ubuntu, use `sudo apt install libpango-1.0-0 libpangoft2-1.0-0 libcairo2`.",
        },
        {
          title: "Download the code",
          detail: "This guide describes exactly this version of the program.",
        },
        {
          title: "Create a separate Python environment",
          detail: "It keeps the packages apart from the rest of your Python.",
        },
        {
          title: "Install the packages",
          detail:
            "`requirements.lock` holds a checksum for every package. If one does not match, pip stops.",
        },
        {
          title: "Create the example and build it",
          detail: "Afterwards the PDF is at `output/cv.pdf`.",
        },
        {
          title: "Run the tests if you like",
          detail:
            "They check the PDF build, the file format, the import and the security rules. The tests for the editor are left out because it would have to be running.",
        },
      ],
    },
    usage: {
      summary:
        "You write your text in the file `content/cv.yaml`. There is also an editor with a form and a preview.",
      steps: [
        {
          title: "Enter your CV",
          detail:
            "The command above created `content/cv.yaml` with an example. Open the file in a text editor and replace the example with your own details. Git leaves this file out, so your data does not become public by accident.",
        },
        {
          title: "Build the PDF",
          detail:
            "If the text fits on one page, the PDF is then at `output/cv.pdf`. If it does not fit, no PDF is written, and the program names the first heading on the second page.",
        },
        {
          title: "Change the layout if the text is too long",
          detail:
            "You can choose from eight templates: classic, modern, sidebar, executive, technical, ats-compact, consulting and minimal. You also set the accent colour, the font and the density. This command sets the page tighter.",
        },
        {
          title: "Try it in the editor",
          detail:
            "The command starts the editor on your computer at `127.0.0.1:5567`. The form or the YAML is on the left, the finished page and the page count are on the right. In this mode the editor saves nothing, so download the PDF before you stop it.",
        },
      ],
    },
    integration: {
      summary:
        "`content/cv.yaml` is a plain text file, so other programs can work with it too.",
      steps: [
        {
          title: "Track changes with Git",
          detail:
            "You can still see years later what you changed and when. Put `content/cv.yaml` only in a private repository of your own.",
        },
        {
          title: "Import a CV you already have",
          detail:
            "CV Engine converts rendercv files and plain text without AI and without network. PDF and DOCX files are read by the AI provider you have set up. Without a key you get an error message there.",
        },
        {
          title: "Check the page count automatically",
          detail:
            "The build ends with exit code 0 only for exactly one page. A CI pipeline can use that to check whether everything fits, without extra code.",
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
          "In the form, every field has a visible label. You do not need to know YAML for it.",
      },
      {
        alt: "The same screen with the YAML tab active: raw text with syntax highlighting on the left, the unchanged A4 preview on the right.",
        caption:
          "In the YAML tab you write directly in the file. The page for it is on the right.",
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
        title: "Working with AI",
        description:
          "In this course you practise checking what an AI produces, such as the import from your old PDF.",
      },
    ],
    quickstartNote: "Afterwards the finished PDF is at `output/cv.pdf`.",
  },
};

const REELCODE_ENGLISH_COPY: ArtifactEnglishCopy = {
  eyebrow: "Tool · Motion design",
  description:
    "reelcode makes short films with moving type and music, from portrait to widescreen. You describe in Claude Code what should happen, in your own words.",
  language: "English",
  guide: {
    statusNote:
      "This is version 0.1. It is tested on a Mac. On Linux only the automated checks run so far, and it is not tested on Windows. The format of `project.json` may still change. I cannot promise a reply to every report on GitHub.",
    dataFlow:
      "The film is made on your computer, without network. reelcode refuses outside addresses while it renders. If you describe the film in Claude Code, your text goes to Anthropic. If you want a voice from ElevenLabs, the spoken text goes there, and you need your own key.",
    prerequisites: [
      { label: "Node.js 20 or newer", detail: "The program runs on it." },
      { label: "ffmpeg", detail: "It turns single pictures into a film." },
      { label: "Python 3.12 or uv", detail: "It puts the music on the beat." },
      {
        label: "Claude Code, optional",
        detail:
          "With it you describe the film in words. Without Claude Code you write the file `project.json` yourself.",
      },
    ],
    installation: {
      summary:
        "These are the same steps as in the command, one after the other.",
      steps: [
        {
          title: "Download the code",
          detail: "This guide describes exactly this version of the program.",
        },
        {
          title: "Install the packages",
          detail: "After that, `npx` starts the program from this folder.",
        },
        {
          title: "Set up once",
          detail:
            "This downloads the Chromium browser and the Python packages.",
        },
        {
          title: "Check the installation",
          detail: "`doctor` tells you what is still missing.",
        },
        {
          title: "Render the example film",
          detail: "A draft takes about a minute on Apple silicon.",
        },
      ],
    },
    usage: {
      summary:
        "The file `project.json` says what happens in the film. reelcode renders all four formats from it.",
      steps: [
        {
          title: "Start from a template",
          detail:
            "There are eight templates, for example data-story, product-launch and logo-sting.",
        },
        {
          title: "Render the finished film",
          detail: "It has 60 frames per second and motion blur.",
        },
      ],
    },
    integration: {
      title: "Describe the film in Claude Code",
      summary:
        "This is how reelcode works best. Claude writes the file `project.json` from your description, looks at the draft on a contact sheet and improves it. If you use another agent, have it read `docs/AGENTS_GUIDE.md` first.",
      targets: ["Claude Code", "other coding agents", "project.json", "MP4"],
      steps: [
        {
          title: "Add the marketplace",
          detail: "You enter this once per computer in Claude Code.",
        },
        {
          title: "Install the plugin",
          detail: "After that you tell Claude what should happen in the film.",
        },
      ],
    },
    documentation: { label: "README in the repository" },
    screenshot: {
      alt: "reelcode: the same line WE MAKE TYPE MOVE in 9:16, 1:1, 4:5 and 16:9.",
    },
    demo: [
      {
        alt: "Contact sheet with frames from the example film, six in each row.",
        caption:
          "On a contact sheet like this one, Claude sees the whole film at a glance before it improves it.",
      },
    ],
    relatedLearning: [
      {
        title: "Working with AI",
        description:
          "In this course you practise checking and improving what an AI drafts.",
      },
    ],
    quickstartNote: "The first time, it downloads about 1.2\u00a0GB.",
    specimenAlt: "reelcode made this film.",
    outputFilmAlts: [
      "This is the same film in four formats: 9:16, 1:1 and 4:5 above, 16:9 below.",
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
        ...(english.integration.title
          ? { title: english.integration.title }
          : {}),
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
