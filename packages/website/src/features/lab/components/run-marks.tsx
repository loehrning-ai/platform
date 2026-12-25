import type { LabVerdict } from "../lib/round-format";

const LABEL: Readonly<Record<LabVerdict | "offen", string>> = {
  richtig: "richtig",
  falsch: "falsch",
  "nicht möglich": "nicht möglich",
  offen: "noch offen",
};

function Mark({ verdict }: { readonly verdict: LabVerdict | "offen" }) {
  const shape = {
    richtig: (
      <>
        <circle cx="12" cy="12" r="11" fill="#205b46" />
        <path d="m7 12.5 3.4 3.4L17 8.8" stroke="#fff" />
      </>
    ),
    falsch: (
      <>
        <circle cx="12" cy="12" r="11" fill="#b73a15" />
        <path d="m8 8 8 8m0-8-8 8" stroke="#fff" />
      </>
    ),
    "nicht möglich": (
      <>
        <circle cx="12" cy="12" r="10.25" stroke="#4f4640" strokeWidth="1.5" />
        <path d="M7.5 12h9" stroke="#4f4640" />
      </>
    ),
    offen: (
      <circle cx="12" cy="12" r="10.25" stroke="#827970" strokeWidth="1.5" />
    ),
  }[verdict];
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5 sm:size-6"
    >
      {shape}
    </svg>
  );
}

/** One mark per run: a tick, a cross, a dash or an empty circle. */
export function RunMarks({
  verdicts,
}: {
  readonly verdicts: readonly (LabVerdict | "offen")[];
}) {
  return (
    <span className="inline-flex gap-1 sm:gap-1.5">
      {verdicts.map((verdict, index) => (
        <Mark key={index} verdict={verdict} />
      ))}
      <span className="sr-only">
        {verdicts.map((verdict) => LABEL[verdict]).join(", ")}
      </span>
    </span>
  );
}
