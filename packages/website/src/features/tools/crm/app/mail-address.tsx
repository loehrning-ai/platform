/** A long address breaks after the @ first, then anywhere the box allows it. */
export function MailAddress({ address }: { readonly address: string }) {
  const [box, host] = address.split("@");
  return (
    <span className="[overflow-wrap:anywhere]">
      {box}@<wbr />
      {host}
    </span>
  );
}
