import {
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";
import type { ListItem } from "../post-copy";
import { Rich, type RichContext } from "./rich";
import { copyFor, type SectionProps } from "./shared";

function Items({
  items,
  context,
}: {
  readonly items: readonly ListItem[];
  readonly context: RichContext;
}) {
  return (
    <Rows>
      {items.map((item) => (
        <Row
          key={item.text}
          margin={
            item.ref ? <Rich source={item.ref} context={context} /> : undefined
          }
        >
          <p>
            <Rich source={item.text} context={context} />
          </p>
        </Row>
      ))}
    </Rows>
  );
}

export function Rechte({ locale, context }: SectionProps) {
  const { headings, rechte: copy } = copyFor(locale);

  return (
    <Section id="rechte" title={headings.rechte}>
      <Text>
        <p>
          <Rich source={copy.intro} context={context} />
        </p>
      </Text>
      <SubHeading>{copy.canTitle}</SubHeading>
      <Items items={copy.can} context={context} />
      <SubHeading>{copy.cannotTitle}</SubHeading>
      <Items items={copy.cannot} context={context} />

      <table className="art-table">
        <caption>{copy.tableCaption}</caption>
        <thead>
          <tr>
            {copy.columns.map((column) => (
              <th scope="col" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {copy.rows.map(([right, kind, section]) => (
            <tr key={right}>
              <th scope="row">
                <Rich source={right} context={context} />
              </th>
              <td data-label={copy.columns[1]}>
                <Rich source={kind} context={context} />
              </td>
              <td data-label={copy.columns[2]}>
                <Rich source={section} context={context} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Text>
        <p>
          <Rich source={copy.note} context={context} />
        </p>
      </Text>
    </Section>
  );
}
