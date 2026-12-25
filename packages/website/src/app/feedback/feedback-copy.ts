import type { Locale } from "@/lib/i18n/locale";

/**
 * The words around the form. The form's own labels, its messages and the page
 * metadata stay in FEEDBACK_COPY (src/lib/i18n/public-info-copy.ts).
 */
export const FEEDBACK_PAGE_COPY: Readonly<
  Record<
    Locale,
    {
      /** Without stored feedback: a contact page. */
      readonly contactLead: string;
      readonly portraitAlt: string;
      /** With the form. */
      readonly title: string;
      readonly lead: string;
      readonly replyHeading: string;
      readonly reply: string;
      readonly sentHeading: string;
      readonly sent: string;
      readonly keepOut: string;
      readonly updates: string;
    }
  >
> = {
  de: {
    contactLead:
      "Du hast einen Fehler gefunden, willst eine Aufgabe für den nächsten Test vorschlagen oder einen Workshop anfragen? Schreib mir eine E-Mail.",
    portraitAlt: "Tim Löhr vor der Golden Gate Bridge",
    title: "Schreib mir oder melde einen Fehler",
    lead: "Am meisten hilft mir ein Satz dazu, auf welcher Seite du warst und was nicht stimmt.",
    replyHeading: "Du möchtest eine Antwort?",
    reply:
      "Das Formular fragt weder nach deinem Namen noch nach deiner Mailadresse, deshalb kann ich dir darauf nicht antworten. Schreib mir dann direkt:",
    sentHeading: "Was gesendet wird",
    sent: "Gesendet werden die Art der Rückmeldung und deine Nachricht. Kommst du von einer anderen Seite auf loehrning.ai, geht auch deren Pfad mit, zum Beispiel /tests/fahrplan. Was in der Adresse hinter ? oder # steht, wird nicht gesendet.",
    keepOut:
      "Gib keine persönlichen, vertraulichen oder urheberrechtlich geschützten Inhalte ein.",
    updates: "Neuigkeiten ansehen",
  },
  en: {
    contactLead:
      "Have you found an error, do you want to suggest a task for the next test, or would you like to ask for a workshop? Send me an email.",
    portraitAlt: "Tim Löhr in front of the Golden Gate Bridge",
    title: "Write to me or report an error",
    lead: "It helps me most if you say which page you were on and what is wrong there.",
    replyHeading: "Would you like a reply?",
    reply:
      "The form does not ask for your name or email address, so I cannot answer you there. In that case, write to me directly:",
    sentHeading: "What is sent",
    sent: "The form sends the type of feedback and your message. If you came from another page on loehrning.ai, it also sends that page's path, for example /tests/fahrplan. Anything after ? or # in the address is not sent.",
    keepOut:
      "Do not enter personal, confidential or copyrighted material.",
    updates: "See what's new",
  },
};
