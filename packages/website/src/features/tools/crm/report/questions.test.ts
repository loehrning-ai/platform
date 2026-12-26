import { describe, expect, it } from "vitest";
import { QUERIES } from "../queries";
import { QUESTION_IDS, QUESTION_QUERY, QUESTION_TEXT, findQuestion, type QuestionId } from "./questions";

const near = (id: QuestionId) => ({ kind: "near", id });

describe("prepared questions", () => {
  it.each(QUESTION_IDS)("%s finds itself and has a query", (id) => {
    expect(findQuestion(QUESTION_TEXT[id].de)).toEqual({ kind: "same", id });
    expect(findQuestion(` ${QUESTION_TEXT[id].en.toUpperCase()} `)).toEqual({
      kind: "same",
      id,
    });
    expect(QUERIES[QUESTION_QUERY[id]].sql).toContain("SELECT");
  });
});

describe("typed questions", () => {
  it.each<[string, QuestionId]>([
    ["Wer sind unsere größten Kunden?", "top-customers"],
    ["beste kunden", "top-customers"],
    ["Wie abhängig sind wir von den größten Kunden?", "top-share"],
    ["Wie viel Umsatz hatten wir im Mai?", "months"],
    ["Umsatz", "months"],
    ["Wer hat sich lange nicht gemeldet?", "quiet"],
    ["Welche Kunden bestellen weniger als früher?", "slower"],
    ["Verkaufen wir mehr Bremsen oder Ketten?", "groups"],
    ["Wann ist Reifensaison?", "tyres"],
    ["Was sind die offenen Angebote wert?", "open-offers"],
    ["Wie viele Tage dauert ein Angebot?", "offer-days"],
    ["Lohnt sich Google?", "ads"],
    ["Which clients are the biggest?", "top-customers"],
    ["Who has gone quiet?", "quiet"],
    ["How many days until we win an offer?", "offer-days"],
    ["Are our Facebook ads worth it?", "ads"],
  ])("%s", (typed, id) => {
    expect(findQuestion(typed)).toEqual(near(id));
  });

  it.each([
    "",
    "???",
    "Wie wird das Wetter morgen?",
    "Wie viele Mitarbeiter haben wir?",
    "Welche Kunden wohnen in Bayern?",
    "Wie viel verdient Mehmet?",
    // Profit is not in the data, revenue is.
    "Wie viel verdienen wir?",
    "Wann hat Petra Urlaub?",
    "What is our profit margin in Norway?",
    "Can you write a poem?",
  ])("says that nothing fits: %s", (typed) => {
    expect(findQuestion(typed)).toEqual({ kind: "none" });
  });
});
