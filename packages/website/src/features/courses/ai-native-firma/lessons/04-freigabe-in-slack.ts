import type { Lesson } from "./types";

const BUILD_DE = `Bau mit mir eine kleine Slack-App für Freigaben. Frag zuerst nach allem, was dir fehlt, und zeig mir einen Plan, bevor du Code schreibst.

Ablauf: Ein Dienst legt uns Entwürfe für Bestellungen vor. Ein Mensch gibt jeden frei oder schickt ihn zurück. Erst danach trägt ein zweiter Dienst die Bestellung ein.

Die Nachricht:
1. Sie steht in einem privaten Kanal und zeigt die Mail und den Entwurf. Was unsicher ist, steht ganz oben.
2. Sie hat drei Knöpfe: Freigeben, Korrigieren, Keine Bestellung.
3. Nach dem Klick verschwinden die Knöpfe. Dort steht dann, wer wann entschieden hat.

Bei jedem Klick:
1. Prüf die Signatur von Slack.
2. Prüf, ob die Person auf unserer Liste der Freigebenden steht. Mitglied im Kanal zu sein reicht nicht.
3. Prüf, ob die Bestellung noch offen ist.
4. Antworte Slack innerhalb von 3 Sekunden. Das Eintragen läuft danach.

Rechte: Der Bot darf nur Nachrichten schreiben (chat:write). Nur der zweite Dienst darf in die Warenwirtschaft schreiben. Jede Entscheidung steht mit Name, Uhrzeit und Fassung in unserer eigenen Datenbank.`;

const BUILD_EN = `Build a small Slack app for approvals with me. First ask for everything you are missing, and show me a plan before you write code.

Workflow: one service hands us drafts of orders. A person approves each one or sends it back. Only then does a second service enter the order.

The message:
1. It appears in a private channel and shows the email and the draft. Anything uncertain comes first.
2. It has three buttons: Approve, Correct, Not an order.
3. After the click the buttons disappear. In their place it says who decided and when.

On every click:
1. Check Slack’s signature.
2. Check that the person is on our list of approvers. Being a member of the channel is not enough.
3. Check that the order is still open.
4. Answer Slack within 3 seconds. The order is entered after that.

Rights: the bot may only write messages (chat:write). Only the second service may write to the stock system. Every decision is stored in our own database with name, time and version.`;

export const lesson: Lesson = {
  slug: "freigabe-in-slack",
  lead: {
    de: "Claude schreibt die Entwürfe. Ins System kommt nur, was Mehmet freigibt.",
    en: "Claude writes the drafts. Only what Mehmet approves goes into the system.",
  },
  story: {
    scene: "freigabe",
    steps: [
      {
        frame: 1,
        title: { de: "Jeder Entwurf hält an der Schranke", en: "Every draft stops at the barrier" },
        text: {
          de: "Claude darf nichts selbst eintragen. Die Schranke steht in Slack, wo Mehmet ohnehin arbeitet.",
          en: "Claude may not enter anything itself. The barrier is in Slack, where Mehmet works anyway.",
        },
        alt: {
          de: "Zettel laufen vom Postfach durch das rote Tor von Claude. Vor einer geschlossenen Schranke mit dem Namen Slack stapeln sie sich. Dahinter steht die Warenwirtschaft.",
          en: "Slips run from the inbox through Claude’s red gate. They pile up in front of a closed barrier named Slack. Behind it stands the stock system.",
        },
        guess: {
          id: "durchlaufzeit-freigabe",
          question: { de: "Bisher dauerte es meist 5,9 Stunden bis ins System. Und jetzt?", en: "Until now it usually took 5.9 hours to get into the system. And now?" },
          min: 0,
          max: 6,
          step: 0.1,
          start: 4,
          unit: { de: "Stunden", en: "hours" },
          one: { de: "Stunde", en: "hour" },
          answer: 1.3,
        },
      },
      {
        frame: 2,
        title: { de: "Mehmet gibt frei, mit seinem Namen", en: "Mehmet approves, under his own name" },
        text: {
          de: "Er sieht Mail und Entwurf nebeneinander und drückt einen Knopf. Danach steht dort, wer wann entschieden hat.",
          en: "He sees email and draft side by side and presses a button. Then it says who decided, and when.",
        },
        alt: {
          de: "Mehmets blaue Spielfigur steht an der Schranke. Sie geht für jeden Zettel einzeln auf, und er landet mit einem Haken in der Warenwirtschaft.",
          en: "Mehmet’s blue game piece stands at the barrier. It opens for one slip at a time, and each lands in the stock system with a tick.",
        },
      },
      {
        frame: 4,
        film: "prepared",
        title: { de: "Dieselbe Woche, jetzt mit Claude", en: "The same week, now with Claude" },
        text: { de: "Spiel sie noch einmal ab. Mehmet prüft alle zwei Stunden einen Stapel.", en: "Play it once more. Mehmet checks a pile every two hours." },
        alt: {
          de: "Zettel fliegen von den Läden ins Postfach und durch Claude bis vor die Schranke. Alle zwei Stunden wandert ein Stapel in die Warenwirtschaft.",
          en: "Slips fly from the shops into the inbox and through Claude to the barrier. Every two hours a pile moves into the stock system.",
        },
      },
      {
        frame: 5,
        recall: "durchlaufzeit-freigabe",
        title: { de: "Aus 5,9 Stunden werden 1,3", en: "5.9 hours become 1.3" },
        text: { de: "127 Bestellungen stehen in unter einer Stunde im System. Vorher waren es 25.", en: "127 orders are in the system in under an hour. Before, it was 25." },
        alt: {
          de: "Zettel nach Wartezeit in Reihen: 127 unter einer Stunde, 79 bis zwei Stunden, 44 bis vier Stunden, 13 bis zehn Stunden, 43 am nächsten Tag, 6 nach dem Wochenende.",
          en: "Slips in rows by waiting time: 127 under one hour, 79 up to two hours, 44 up to four hours, 13 up to ten hours, 43 on the next day, 6 after the weekend.",
        },
      },
      {
        frame: 3,
        title: { de: "Freigeben wird zur Gewohnheit", en: "Approving becomes a habit" },
        text: {
          de: "In einem Versuch stoppten anfangs 17 % der Tester einen gefährlichen Befehl. Nach 50 Freigaben waren es 5 %.",
          en: "In one experiment, 17% of testers stopped a dangerous command early on. After 50 approvals it was 5%.",
        },
        alt: {
          de: "Die Schranke bleibt offen. Ein ganzer Stapel Zettel läuft ohne Halt in die Warenwirtschaft.",
          en: "The barrier stays open. A whole pile of slips runs into the stock system without stopping.",
        },
      },
    ],
  },
  exercise: {
    id: "freigabe",
    heading: { de: "Gib selbst zwölf Entwürfe frei", en: "Approve twelve drafts yourself" },
    intro: { de: "Echte Entwürfe von Claude. Nicht jeder stimmt.", en: "Real drafts from Claude. Not every one is right." },
  },
  tool: {
    href: "/werkzeuge/ablauf-simulator",
    text: { de: "Wie schnell wäre euer Ablauf mit so einer Schranke? Spiel ihn mit euren Zahlen durch.", en: "How fast would your workflow be with such a barrier? Play it through with your own numbers." },
    label: { de: "Ablauf-Simulator öffnen", en: "Open the workflow simulator" },
  },
  own: {
    heading: { de: "Baut eure eigene Schranke", en: "Build your own barrier" },
    steps: [
      {
        title: { de: "Eine kleine eigene Slack-App", en: "A small Slack app of your own" },
        text: { de: "Sie zeigt Vorgang, Entwurf und Knöpfe in einem privaten Kanal.", en: "It shows the case, the draft and the buttons in a private channel." },
      },
      {
        title: { de: "Eine Liste mit Namen", en: "A list of names" },
        text: { de: "Den Knopf sieht jeder im Kanal. Eure App prüft, wer freigeben darf.", en: "Everybody in the channel sees the button. Your app checks who may approve." },
      },
      {
        title: { de: "Unsicheres zuerst", en: "Uncertain things first" },
        text: { de: "Umgerechnet, ersetzt, unklar: Claude schreibt das über den Entwurf.", en: "Converted, replaced, unclear: Claude writes that above the draft." },
      },
      {
        title: { de: "Prüft die Prüfung", en: "Check the checking" },
        text: { de: "Legt mit Ansage ab und zu einen falschen Entwurf dazu, der nie im System landet. Wird er gestoppt?", en: "Announce it, then add a wrong draft now and again that never reaches the system. Does anyone stop it?" },
      },
    ],
    prompt: { label: { de: "Bauauftrag für die App kopieren", en: "Copy the brief for the app" }, text: { de: BUILD_DE, en: BUILD_EN } },
  },
  plan: [
    {
      id: "freigabe-person",
      kind: "text",
      label: { de: "Wer gibt frei, und wer vertritt?", en: "Who approves, and who stands in?" },
      example: { de: "Mehmet Aydin, im Urlaub Petra Lorenz", en: "Mehmet Aydin, Petra Lorenz during holidays" },
    },
    {
      id: "freigabe-hinschauen",
      kind: "long",
      label: { de: "Was muss Claude dazuschreiben?", en: "What must Claude point out?" },
      example: { de: "Kartons umgerechnet, Artikel ersetzt, andere Adresse, Angabe fehlt", en: "Boxes converted, article replaced, other address, detail missing" },
    },
  ],
  notes: [
    {
      de: "Die Zeiten sind angenommen: Mehmet prüft alle zwei Stunden, im mittleren Fall 1,5 Minuten je Entwurf. 1,3 Stunden sind wieder der mittlere Fall. Mit einem Stapel am Tag wäre der Gewinn viel kleiner.",
      en: "The times are assumed: Mehmet checks every two hours, in the middle case 1.5 minutes per draft. 1.3 hours is again the middle case. With one pile a day the gain would be much smaller.",
    },
    {
      de: "In der Übung sind drei von zwölf Entwürfen falsch. Im ganzen Lauf waren es 46 von 312, also seltener. Das macht es schwerer, wach zu bleiben.",
      en: "In the exercise three of twelve drafts are wrong. In the whole run it was 46 of 312, which is rarer. That makes it harder to stay alert.",
    },
    {
      de: "Den Versuch hat Anthropic selbst mit 1.053 bezahlten Testern gemacht und wirbt damit für eine eigene Funktion. Insgesamt stoppten 13,6 % den Befehl. Die Studie ist nicht unabhängig begutachtet.",
      en: "Anthropic ran the experiment itself with 1,053 paid testers and uses it to promote a feature of its own. Overall, 13.6% stopped the command. The study has not been reviewed independently.",
    },
    {
      de: "Eine Freigabe allein macht den Ablauf nicht sicher. Claude kann sich auch irren, ohne es zu merken. Schaut deshalb stichprobenweise auch Entwürfe ohne Hinweis genau an.",
      en: "An approval alone does not make the workflow safe. Claude can be wrong without noticing. So take a close look at some of the drafts without a remark, too.",
    },
    {
      de: "Claude gibt es auch fertig in Slack, ab dem Tarif Team. Es beantwortet Fragen im Kanal. Eine Freigabe mit Namensliste ersetzt das nicht.",
      en: "There is also a ready-made Claude in Slack, from the Team plan upwards. It answers questions in a channel. It does not replace an approval with a list of names.",
    },
    {
      de: "Zählt Fehler, nicht Personen. Misst eine Software, wie schnell jemand freigibt, bestimmt der Betriebsrat mit, falls ihr einen habt.",
      en: "Count errors, not people. If software measures how fast somebody approves, the works council has a say, if you have one.",
    },
  ],
  sources: [
    {
      title: "Auto mode by default in Claude Code",
      publisher: "Anthropic",
      href: "https://claude.com/resources/articles/auto-mode-default-in-claude-code",
      note: {
        de: "Der Versuch: 143 von 1.053 stoppten den gefährlichen Befehl, am Anfang etwa 17 %, nach 50 oder mehr Anfragen etwa 5 %.",
        en: "The experiment: 143 of 1,053 stopped the dangerous command, about 17% early on, about 5% after 50 or more requests.",
      },
    },
    {
      title: "Handling user interaction",
      publisher: "Slack",
      href: "https://docs.slack.dev/interactivity/handling-user-interaction",
      note: {
        de: "Eine App muss jeden Klick innerhalb von 3 Sekunden bestätigen.",
        en: "An app has to confirm every click within 3 seconds.",
      },
    },
    {
      title: "Verifying requests from Slack",
      publisher: "Slack",
      href: "https://docs.slack.dev/authentication/verifying-requests-from-slack",
      note: { de: "So erkennt eure App, dass ein Klick wirklich aus Slack kommt.", en: "How your app knows that a click really comes from Slack." },
    },
    {
      title: "Slack integration",
      publisher: "Anthropic",
      href: "https://claude.com/docs/connectors/slack",
      note: { de: "Was das fertige Claude in Slack kann und welchen Tarif es braucht.", en: "What the ready-made Claude in Slack can do and which plan it needs." },
    },
    {
      title: "Betriebsverfassungsgesetz, § 87",
      publisher: "Gesetze im Internet",
      href: "https://www.gesetze-im-internet.de/betrvg/__87.html",
      note: {
        de: "Der Betriebsrat bestimmt mit, wenn Technik Verhalten oder Leistung überwachen kann.",
        en: "The works council has a say when technology can monitor behaviour or performance.",
      },
    },
  ],
};
