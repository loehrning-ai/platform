/** The two tables of the kit as rows of plain text. `csvFile` turns them into files. */
import type { KitContext } from "./context";
import { aiSteps, firstChecker, TEST_CASES } from "./sampling";
import { stepKind } from "./step-kind";

type Rows = readonly (readonly string[])[];

export function testCaseRows({ workflow, words }: KitContext): Rows {
  const copy = words.tests;
  const first = aiSteps(workflow)[0];
  if (!first) return [copy.head];
  const [one, original, expected, result, error] = copy.kinds[stepKind(first.name)];
  return [
    copy.head,
    [copy.example, one, original, expected, result, copy.wrong, error],
    ...copy.good.map((cells) => [copy.example, ...cells, copy.right, ""]),
    ...Array.from({ length: TEST_CASES }, (_, i) => [String(i + 1), "", "", "", "", "", ""]),
  ];
}

export function checkLogRows({ workflow, words }: KitContext): Rows {
  const copy = words.log;
  const { right, wrong, kinds } = words.tests;
  const first = aiSteps(workflow)[0];
  if (!first) return [copy.head];
  const [, , expected, , error] = kinds[stepKind(first.name)];
  const row = (n: number, minutes: string, rest: readonly string[]) => [
    copy.example,
    `${copy.case} ${n}`,
    first.name,
    firstChecker(first),
    minutes,
    ...rest,
  ];
  return [
    copy.head,
    row(2101, "4", [right, "", "", "1"]),
    row(2102, "3", [right, "", "", "2"]),
    row(2103, "9", [wrong, error, expected, "0"]),
  ];
}
