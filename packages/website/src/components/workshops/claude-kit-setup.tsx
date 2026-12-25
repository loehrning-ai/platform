import { SITE_CONTAINER, SITE_H2, SITE_LINK } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { NUMBERED_ROW } from "./numbered-row";

const BODY = "text-[1.0625rem] leading-relaxed text-pretty";

/** A setup guide, not a simulated Claude session. No case answers are shown. */
export function ClaudeKitSetup({
  locale,
  howTo,
  className,
}: {
  readonly locale: Locale;
  readonly howTo: string;
  readonly className?: string;
}) {
  const de = locale === "de";
  const start = de ? "START-HIER.md" : "START-HERE.md";
  const instructions = de ? "projektanweisungen.md" : "project-instructions.md";
  const files = de ? "ordner/" : "files/";
  const request = de ? "anfragen/1-fragebogen-nordvik.md" : "requests/1-nordvik-questionnaire.md";
  const skill = de ? "/skills/esg-nachweise.zip" : "/skills/esg-evidence.zip";
  const steps = [
    {
      title: de ? "Entpacken und öffnen" : "Unzip and open",
      text: de
        ? `Entpacke die ZIP-Datei und öffne ${start} in einem Texteditor. Dort stehen die fünf Prompts.`
        : `Unzip the download. Open ${start} in a text editor. It contains the five prompts.`,
    },
    {
      title: de ? "Claude Desktop vorbereiten" : "Prepare Claude Desktop",
      text: de
        ? "Schalte unter Settings → Capabilities den Schalter Run code in the cloud ein. Lade den Skill einmal als ZIP unter Customize → Skills hoch und schalte ihn ein. Wähle im Modellmenü Haiku."
        : "Enable Run code in the cloud in Settings → Capabilities. Upload the skill ZIP once in Customize → Skills and enable it. Select Haiku in the model menu.",
      skill: true,
    },
    {
      title: de ? "Ein Projekt einrichten" : "Set up one project",
      text: de
        ? `Wähle Projects → + New Project. Füge den Text aus ${instructions} unter Instructions → Edit ein und speichere. Lade über Context → Add → Upload from device → Files die 13 Dateien aus ${files} als Projektwissen hoch.`
        : `Choose Projects → + New Project. Paste the text from ${instructions} into Instructions → Edit and save. Use Context → Add → Upload from device → Files to add the 13 files from ${files} to project knowledge.`,
    },
    {
      title: de ? "Den ersten Chat starten" : "Start the first chat",
      text: de
        ? `Öffne im Projekt einen neuen Chat. Hänge über + → Upload or add files → Upload from computer nur ${request} an. Kopiere Prompt 1 aus ${start} und sende ihn. Prüfe die Antwort an den Quelldateien.`
        : `Open a new chat inside the project. Use + → Upload or add files → Upload from computer to attach only ${request}. Copy and send prompt 1 from ${start}. Check the answer against the source files.`,
    },
  ];

  return (
    <section
      aria-labelledby="kit-setup-heading"
      data-kit-setup=""
      className={cx(SITE_CONTAINER, className)}
    >
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="kit-setup-heading" className={cx(SITE_H2, "max-w-[14ch]")}>
            {de ? "Vom ZIP zum ersten Chat" : "From ZIP to your first chat"}
          </h2>
          <p className={cx(BODY, "mt-5 max-w-[46ch] text-muted-foreground")}>{howTo}</p>
          <p className={cx(BODY, "mt-4 max-w-[46ch] text-muted-foreground")}>
            {de
              ? "Verwende nur die erfundenen Dateien dieses Kits."
              : "Use only the fictional files in this kit."}
          </p>
        </div>
        <div>
          <ol className="border-b border-border [counter-reset:line]">
            {steps.map((step) => (
              <li
                key={step.title}
                data-kit-setup-step=""
                className={cx(BODY, NUMBERED_ROW, "border-t border-border py-4")}
              >
                <div>
                  <h3 className="font-headline text-xl font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-1.5 max-w-[60ch] [overflow-wrap:anywhere]">{step.text}</p>
                  {step.skill ? (
                    <a href={skill} download className={cx(SITE_LINK, "mt-1")}>
                      {de ? "Skill-ZIP herunterladen" : "Download the skill ZIP"}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          <p className={cx(BODY, "mt-6 max-w-[60ch]")}>
            {de
              ? "Die Ordner anfragen/, loesungen/ und nachreichung/ gehören nicht ins Projektwissen. Hänge jede Anfrage an ihren eigenen Chat an, die Rechnung erst in Schritt 5. Die Prompts 1 bis 4 starten jeweils einen neuen Chat, Prompt 5 bleibt im Chat von Prompt 4."
              : "Keep requests/, answers/ and late-document/ out of project knowledge. Attach each request to its chat; add the invoice only in step 5. Prompts 1 to 4 each start a new chat; prompt 5 stays in the chat from prompt 4."}
          </p>
          <p className={cx(BODY, "mt-4 max-w-[60ch] text-muted-foreground")}>
            {de
              ? "Danach hast du Antworten mit Datei, Zeile und Status sowie ein Excel-Nachweisregister. Die Vorlagen in mitnehmen/ sind für eigene Fälle."
              : "Afterwards you have answers with file, line and status, plus an Excel evidence register. The templates in take-home/ are for your own cases."}
          </p>
        </div>
      </div>
    </section>
  );
}
