import type { Locale } from "@/lib/i18n/locale";

const group = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    maximumFractionDigits: 0,
  }).format(value);

export const CV_LIVE_COPY = {
  de: {
    title: "CV Engine ausprobieren",
    metaTitle: "CV Engine im Browser ausprobieren",
    description:
      "Der Lebenslauf einer erfundenen Person, gesetzt von CV Engine. Du wechselst Vorlage, Dichte und Sprache und hängst Stationen an, bis die Seite voll ist.",
    back: "CV Engine",
    lead: "Mira Kessler ist erfunden, ihre Seiten hat CV Engine gesetzt. Häng Stationen an, bis die Seite voll ist. Stellst du die Dichte enger, passt oft alles wieder auf eine Seite.",
    privacy:
      "Alle Seiten sind vorab gebaut, und diese Seite schickt nichts weg. Deinen eigenen Lebenslauf baust du auf deinem Rechner.",
    controls: {
      template: "Vorlage",
      density: "Dichte",
      lang: "Sprache",
    },
    langNames: { de: "Deutsch", en: "Englisch" },
    more: "Noch eine Station",
    stationsCount: (n: number, max: number) => `${n} von ${max} angehängt`,
    full: "Alle Stationen angehängt",
    pageFull: "Seite voll",
    less: "Eine Station weg",
    restart: "Von vorn",
    sheetLabel: (template: string, density: string) =>
      `A4-Seite, Vorlage ${template}, Dichte ${density}`,
    page2: "Unter der roten Linie beginnt Seite 2.",
    zoom: "In Originalgröße ansehen",
    zoomTitle: "Seite in Originalgröße",
    close: "Schließen",
    pages: (n: number) => (n === 1 ? "1 Seite" : `${n} Seiten`),
    textEnds: (px: number, page: number, locale: Locale = "de") =>
      `Der Text endet bei ${group(px, locale)} von ${group(page, locale)} px.`,
    overflowAt: (section: string) => `Seite 2 beginnt bei „${section}“.`,
    overflowUnknown: "Seite 2 beginnt mitten im Text.",
    clipped: (px: number) => `Der Text ragt ${px} px über die Seite hinaus.`,
    noPdf: "Das Programm bricht mit exit 1 ab und schreibt kein PDF.",
    tryTight: "Stell die Dichte auf tight, dann passen dieselben Wörter auf eine Seite.",
    tryCut: "Enger setzen hilft hier nicht mehr. Nimm eine Station weg.",
    rescued: "Dieselben Wörter sind enger gesetzt und passen auf eine Seite.",
    yamlPane: "cv.yaml für diesen Stand",
    yamlPaneNote: "Fett steht, was sich zuletzt geändert hat.",
    provenance: (short: string, count: number) =>
      `Für jede der ${count} Einstellungen lief engine/build.py einmal mit dem Stand ${short} von CV Engine.`,
    pullRequest: (pr: number) => `Er stammt aus Pull Request ${pr}.`,
    newTab: ", öffnet in neuem Tab",
    takeHome: "So baust du deinen eigenen Lebenslauf",
    takeHomeLead: "PDF, Datei und Befehl passen zu dem, was du oben eingestellt hast.",
    pdfTitle: "Das PDF ansehen",
    pdfFile: (file: string, kb: number) => `${file}, ${kb} KB, gesetzt von WeasyPrint`,
    pdfMissing:
      "Für diese Einstellung liegt kein PDF bereit. Mit der cv.yaml und dem Befehl unten baust du es selbst.",
    pdfButton: "PDF laden",
    yamlTitle: "Die Datei anpassen",
    yamlDetail:
      "Aus dieser cv.yaml ist die Seite oben entstanden. Ersetz Miras Angaben durch deine.",
    yamlButton: "cv.yaml laden",
    cliTitle: "Auf deinem Rechner bauen",
    cliDetail: [
      "Führ den Befehl in dem Ordner aus, in dem deine cv.yaml liegt. Du brauchst Python 3.13 und Pango.",
      "Auf dem Mac installierst du beides mit `brew install python@3.13 pango`. Hat dein Mac einen Apple-Chip, gibst du vor dem Befehl noch `export DYLD_FALLBACK_LIBRARY_PATH=/opt/homebrew/lib` ein. Die Pakete für Debian und Ubuntu stehen in der Anleitung.",
    ],
    cliLabel: "Befehl für den Build",
    promptTitle: "Von Claude übertragen lassen",
    promptDetail:
      "Häng in Claude die cv.yaml und deinen bisherigen Lebenslauf an und schick diesen Text dazu.",
    promptLabel: "Text für Claude",
    prompt:
      "Im Anhang liegen eine cv.yaml als Muster und mein bisheriger Lebenslauf. Schreib meinen Lebenslauf in genau dieses YAML-Format, mit lang: de. Erfinde nichts: Was in meinem Lebenslauf nicht steht, lässt du weg und stellst es am Ende als Frage an mich. Jeder Stichpunkt beginnt mit dem, was ich getan habe, und nennt eine Zahl, wenn mein Text eine hergibt. Gib nur die YAML-Datei aus.",
    keyHint: "Taste R",
  },
  en: {
    title: "Try CV Engine",
    metaTitle: "Try CV Engine in the browser",
    description:
      "The CV of an invented person, set by CV Engine. Switch template, density and language, and add jobs until the page is full.",
    back: "CV Engine",
    lead: "Mira Kessler is invented, and CV Engine set her pages. Add jobs until the page is full. A tighter density often fits everything on one page again.",
    privacy:
      "All pages are built in advance, and this page sends nothing anywhere. You build your own CV on your computer.",
    controls: {
      template: "Template",
      density: "Density",
      lang: "Language",
    },
    langNames: { de: "German", en: "English" },
    more: "One more job",
    stationsCount: (n: number, max: number) => `${n} of ${max} added`,
    full: "All jobs added",
    pageFull: "Page full",
    less: "Remove a job",
    restart: "Start over",
    sheetLabel: (template: string, density: string) =>
      `A4 page, template ${template}, density ${density}`,
    page2: "Page 2 starts below the red line.",
    zoom: "View at full size",
    zoomTitle: "The page at full size",
    close: "Close",
    pages: (n: number) => (n === 1 ? "1 page" : `${n} pages`),
    textEnds: (px: number, page: number, locale: Locale = "en") =>
      `The text ends at ${group(px, locale)} of ${group(page, locale)} px.`,
    overflowAt: (section: string) => `Page 2 starts at “${section}”.`,
    overflowUnknown: "Page 2 starts in the middle of the text.",
    clipped: (px: number) => `The text runs ${px} px past the end of the page.`,
    noPdf: "The program stops with exit 1 and writes no PDF.",
    tryTight: "Set the density to tight, and the same words fit on one page.",
    tryCut: "Setting it tighter does not help any more. Remove a job.",
    rescued: "The same words are set tighter and fit on one page.",
    yamlPane: "cv.yaml for this state",
    yamlPaneNote: "The bold lines changed last.",
    provenance: (short: string, count: number) =>
      `For each of the ${count} settings, engine/build.py ran once with revision ${short} of CV Engine.`,
    pullRequest: (pr: number) => `It comes from pull request ${pr}.`,
    newTab: ", opens in a new tab",
    takeHome: "Build your own CV",
    takeHomeLead: "The PDF, the file and the command match what you set above.",
    pdfTitle: "Look at the PDF",
    pdfFile: (file: string, kb: number) => `${file}, ${kb} KB, set by WeasyPrint`,
    pdfMissing:
      "There is no PDF here for this setting. With the cv.yaml and the command below you build it yourself.",
    pdfButton: "Download PDF",
    yamlTitle: "Change the file",
    yamlDetail:
      "The page above was made from this cv.yaml. Replace Mira's details with yours.",
    yamlButton: "Download cv.yaml",
    cliTitle: "Build it on your computer",
    cliDetail: [
      "Run the command in the folder that holds your cv.yaml. You need Python 3.13 and Pango.",
      "On a Mac, install both with `brew install python@3.13 pango`. On a Mac with Apple silicon, also enter `export DYLD_FALLBACK_LIBRARY_PATH=/opt/homebrew/lib` before the command. The guide lists the packages for Debian and Ubuntu.",
    ],
    cliLabel: "Build command",
    promptTitle: "Let Claude fill it in",
    promptDetail:
      "In Claude, attach the cv.yaml and your current CV and send this text with them.",
    promptLabel: "Text for Claude",
    prompt:
      "Attached are a cv.yaml as a template and my current CV. Rewrite my CV in exactly this YAML format, with lang: en. Do not invent anything: whatever my CV does not say, leave out and ask me about at the end. Every bullet starts with what I did and states a number when my text gives one. Output only the YAML file.",
    keyHint: "R key",
  },
} as const;

export type CvLiveCopy = (typeof CV_LIVE_COPY)[Locale];
