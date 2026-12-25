/** Text in which a factor such as "62-mal" or "0,99-Fachen" never breaks after its hyphen. */
export function FactorText({ text }: { readonly text: string }) {
  return text
    .split(/(\d[\d.,]*-(?:mal|Fachen))/)
    .map((part, index) => (index % 2 === 1 ? <span key={index} className="whitespace-nowrap">{part}</span> : part));
}
