/** A sentence of the copy; `backticks` mark a command or file name in it. */
export function CodeText({ text }: { readonly text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 ? (
          <code
            key={index}
            className="font-mono text-[0.9em] [overflow-wrap:anywhere]"
          >
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}
