import type { Locale } from "./locale";

type Localized<T> = Readonly<Record<Locale, T>>;

/**
 * Titles and descriptions of the public information pages. The words on the
 * pages stand beside each page; the feedback form is the exception below.
 */
export const ENTRY_COPY = {
  de: {
    metadata: {
      title: "Was ist KI? Ein Einstieg ohne Vorwissen",
      description:
        "Kurz erklärt, was KI ist und wo sie sich irrt, mit drei Beispielen aus dem Alltag. Dazu Aufgaben, Kurse, Workshops und Apps für den Anfang.",
    },
  },
  en: {
    metadata: {
      title: "What is AI? An introduction without prerequisites",
      description:
        "A short explanation of what AI is and where it goes wrong, with three everyday examples. Plus tasks, courses, workshops and apps to start with.",
    },
  },
} as const satisfies Localized<Record<string, unknown>>;

export const HELP_COPY = {
  de: {
    metadata: {
      title: "Hilfe und häufige Fragen",
      description:
        "Antworten zu den Testaufgaben, den Kursen, deinem Konto und deinen Daten auf loehrning.ai.",
    },
  },
  en: {
    metadata: {
      title: "Help and frequently asked questions",
      description:
        "Answers about the test tasks, the courses, your account and your data on loehrning.ai.",
    },
  },
} as const satisfies Localized<Record<string, unknown>>;

export const NEWS_COPY = {
  de: {
    metadata: {
      title: "Neuigkeiten und Inhaltsänderungen",
      description:
        "Was auf loehrning.ai neu ist, was sich geändert hat und was korrigiert wurde, jeweils mit Datum.",
    },
  },
  en: {
    metadata: {
      title: "Updates and content changes",
      description:
        "What is new on loehrning.ai, what has changed and what was corrected, each with its date.",
    },
  },
} as const satisfies Localized<Record<string, unknown>>;

export const FEEDBACK_COPY = {
  de: {
    metadata: {
      title: "Rückmeldung",
      description:
        "Fehler oder Unklarheiten auf loehrning.ai melden. Das Formular fragt weder Name noch E-Mail-Adresse ab.",
    },
    contact: {
      metadata: {
        title: "Kontakt",
        description:
          "Kontakt zu Tim Löhr, dem Betreiber von loehrning.ai: per E-Mail oder über LinkedIn.",
      },
      title: "Kontakt",
      emailLabel: "E-Mail",
      linkedInLabel: "LinkedIn",
      linkedInText: "Tim Löhr auf LinkedIn",
      opensNewTab: "öffnet in einem neuen Tab",
      errorHint:
        "Bei einem Fehler helfen mir der Link zur Seite und ein Satz dazu, was nicht stimmt.",
    },
    form: {
      categoryLegend: "Art der Rückmeldung",
      categories: [
        { value: "inhalt", label: "Inhaltsfehler oder Unklarheit" },
        { value: "technik", label: "Technisches Problem" },
        { value: "lernweg", label: "Lernweg oder Bedienung" },
        { value: "sonstiges", label: "Sonstiges" },
      ],
      messageLabel: "Nachricht",
      requirement: "mindestens 10 Zeichen",
      placeholder: "Beispiel: Die Quellenangabe in Abschnitt 2 ist unklar …",
      validationError: "Gib mindestens 10 Zeichen ein.",
      genericError:
        "Die Rückmeldung konnte nicht gesendet werden. Sende sie stattdessen an tim@loehrning.ai.",
      rateLimitError:
        "Das Sendelimit für 24 Stunden ist erreicht. Sende die Rückmeldung stattdessen an tim@loehrning.ai.",
      successTitle: "Rückmeldung gespeichert",
      successBody:
        "Die Nachricht wurde ohne Kontaktdaten gespeichert. Korrekturen stehen unter Neuigkeiten.",
      sending: "Wird gesendet…",
      submit: "Rückmeldung senden",
    },
  },
  en: {
    metadata: {
      title: "Feedback",
      description:
        "Report an error or unclear passage on loehrning.ai. The form requests neither a name nor an email address.",
    },
    contact: {
      metadata: {
        title: "Contact",
        description:
          "Contact Tim Löhr, who runs loehrning.ai, by email or on LinkedIn.",
      },
      title: "Contact",
      emailLabel: "Email",
      linkedInLabel: "LinkedIn",
      linkedInText: "Tim Löhr on LinkedIn",
      opensNewTab: "opens in a new tab",
      errorHint:
        "For an error, the link to the page and one sentence on what is wrong help most.",
    },
    form: {
      categoryLegend: "Feedback category",
      categories: [
        { value: "inhalt", label: "Content error or unclear passage" },
        { value: "technik", label: "Technical problem" },
        { value: "lernweg", label: "Learning path or interface" },
        { value: "sonstiges", label: "Other" },
      ],
      messageLabel: "Message",
      requirement: "at least 10 characters",
      placeholder: "Example: The source in section 2 is unclear …",
      validationError: "Enter at least 10 characters.",
      genericError:
        "The feedback could not be sent. Send it to tim@loehrning.ai instead.",
      rateLimitError:
        "The 24-hour submission limit has been reached. Send the feedback to tim@loehrning.ai instead.",
      successTitle: "Feedback stored",
      successBody:
        "The message was stored without contact details. Corrections are listed under Updates.",
      sending: "Sending…",
      submit: "Send feedback",
    },
  },
} as const satisfies Localized<Record<string, unknown>>;
