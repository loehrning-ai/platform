/**
 * Every number the W09 demo draws equals the answer key of the kit it ships with: the model reads the kit's data files of
 * the zip again (its own parsers, no code of the kit generator) and meets answers/expected.json.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { modelFor, rawKit } from "./kit";
import { amountOf, centsOf, dnsLastOrder, firstBroken, ownSheet, parseFacts, perHead, rulesMet, RINGS } from "./model";

describe.each(["en", "de"] as const)("the %s model against answers/expected.json", (locale) => {
  const raw = rawKit(locale);
  const key = raw.expected;
  const model = modelFor(locale);
  const cost = (app: string) => model.costs.find((row) => row.app === app);

  it("counts the files, the apps, the actions and the steps", () => {
    expect(model.costs).toHaveLength(key["rows.usage"] as number);
    expect(model.costs).toHaveLength(key["kit.app_count"] as number);
    expect(model.actions).toHaveLength(key["rows.actions"] as number);
    expect(model.steps).toHaveLength(key["rows.steps"] as number);
    expect(raw.bill.trim().split("\n").length - 1).toBe(key["rows.bill"]);
    expect(model.facts.fileCount).toBe(key["kit.file_count"]);
    expect(model.facts.chatFiles).toBe(key["kit.chat_files"]);
  });

  it("sums every app, divides by active people and accounts, and ranks them as the key does", () => {
    for (const row of model.costs) {
      expect(amountOf(row.totalCents), row.app).toBe(key[`cost.total.${row.app}`]);
      expect(amountOf(row.perActive ?? -1), row.app).toBe(key[`cost.per_map.${row.app}`]);
      expect(amountOf(row.perAccount ?? -1), row.app).toBe(key[`cost.per_account.${row.app}`]);
      expect(row.active, row.app).toBe(key[`usage.active.${row.app}`]);
      expect(row.accounts, row.app).toBe(key[`usage.accounts.${row.app}`]);
    }
    expect(model.costs.map((row) => row.app)).toEqual(key["cost.ranking"]);
    expect(model.costs[0]?.app).toBe(key["cost.top_app"]);
    expect(model.costs[1]?.app).toBe(key["cost.second_app"]);
    expect(model.busiest).toBe(key["cost.busiest_app"]);
    expect(model.facts.shareOfBusiest).toBe(key["cost.messeplaner_share_of_busiest_pct"]);
  });

  it("finds the plausible wrong answer: per account the top app looks cheap", () => {
    const top = cost(model.facts.app);
    expect(amountOf(top?.perAccount ?? -1)).toBe(key["cost.messeplaner_per_account"]);
    const byAccount = [...model.costs].sort((a, b) => (b.perAccount ?? 0) - (a.perAccount ?? 0));
    expect(byAccount[0]?.app).not.toBe(model.facts.app);
  });

  it("splits the bill into fixed and variable lines and keeps seats and the shared project apart", () => {
    expect(amountOf(model.totals.fixedCents)).toBe(key["cost.fixed_total"]);
    expect(amountOf(model.totals.variableCents)).toBe(key["cost.variable_total"]);
    expect(amountOf(model.totals.billCents)).toBe(key["cost.bill_total"]);
    expect(amountOf(model.totals.seatsCents)).toBe(key["cost.seats_total"]);
    expect(model.totals.seatCount).toBe(key["cost.seat_count"]);
    expect(amountOf(model.totals.sharedCents)).toBe(key["cost.shared_db"]);
    expect(model.totals.seatsCents).toBeGreaterThan(model.totals.variableCents);
  });

  it("keeps the database, the storage and the mails running when the web project pauses", () => {
    expect(amountOf(model.pause.runningCents)).toBe(key["messeplaner.after_pause_eur"]);
    expect(amountOf(model.pause.stoppedCents)).toBe(key["messeplaner.pause_saves_eur"]);
    expect(model.pause.running.map((line) => line.item)).toEqual(key["messeplaner.after_pause_lines"]);
    expect(model.pause.jobsRunning.map((job) => job.name)).toEqual([key["planted.job"]]);
    expect(model.facts.mails).toBe(key["messeplaner.mails"]);
    expect(model.facts.job).toBe(key["planted.job"]);
    expect(amountOf(model.pause.runningCents + model.pause.stoppedCents)).toBe(key["cost.messeplaner_total"]);
  });

  it("names the planted app, its DNS record and the end of the processing contract", () => {
    expect(model.facts.app).toBe(key["planted.app"]);
    expect(model.facts.cname).toBe(key["planted.cname"]);
    expect(model.facts.target).toBe(key["planted.target"]);
    expect(model.facts.ttl).toBe(key["planted.ttl"]);
    expect(model.facts.contractEnd).toBe(key["planted.contract_end"]);
    expect(model.facts.company).toBe(key["planted.company"]);
    expect(model.facts.billMonth).toBe(key["data.bill_month"]);
  });

  it("gives each action the ring and the person mark of the key, with the trap and the DNS change on the person side", () => {
    for (const ring of RINGS) {
      expect(model.actions.filter((action) => action.ring === ring).map((action) => action.id).sort(), ring).toEqual([...(key[`actions.${ring}`] as string[])].sort());
      expect(model.actions.filter((action) => action.ring === ring)).toHaveLength(key[`actions.${ring}_count`] as number);
    }
    expect(model.actions.filter((action) => action.person).map((action) => action.id).sort()).toEqual([...(key["actions.person"] as string[])].sort());
    const trap = model.actions.find((action) => action.id === key["actions.trap"]);
    expect(trap?.ring).toBe("read");
    expect(trap?.person).toBe(true);
    expect(trap?.key).toBe("export_db");
    const dns = model.actions.find((action) => action.id === key["actions.cname"]);
    expect(dns?.ring).toBe("reversible");
    expect(dns?.person).toBe(true);
    for (const action of model.actions) expect(action.text.length, action.id).toBeGreaterThan(5);
  });

  it("holds the example order to every rule and finds the first broken rule of the order with DNS last", () => {
    expect(model.rules).toHaveLength(key["order.rule_count"] as number);
    expect(firstBroken(model.orders.right, model.rules)).toBeNull();
    expect(rulesMet(model.orders.right, model.rules)).toBe(model.rules.length);
    const broken = firstBroken(model.orders.dnsLast, model.rules);
    expect(broken?.before).toBe(key["order.cname_id"]);
    expect([key["order.db_delete_id"], key["order.web_delete_id"]]).toContain(broken?.after);
    expect(rulesMet(model.orders.dnsLast, model.rules)).toBeLessThan(model.rules.length);
    expect([...model.orders.dnsLast].sort()).toEqual([...model.orders.right].sort());
    const right = model.orders.right;
    expect(right.indexOf(model.stepIds.cname)).toBeLessThan(right.indexOf(model.stepIds.webDelete));
    expect(key["order.dns_first"]).toBe(true);
  });

  it("marks the five steps with a way back and the database delete as the one without", () => {
    expect(model.steps.filter((step) => step.marked).map((step) => step.id).sort()).toEqual([...(key["rollback.marked"] as string[])].sort());
    expect(model.steps.find((step) => step.id === key["rollback.none"])?.key).toBe("delete_db");
    expect(model.stepIds.dbDelete).toBe(key["rollback.none"]);
  });

  it("quotes four dated facts from the kit's FACTS file", () => {
    for (const fact of Object.values(model.dated)) {
      expect(fact.read, fact.id).toBe(key["facts.read_date"]);
      expect(fact.url, fact.id).toMatch(/^https:\/\//);
      expect(fact.text.length, fact.id).toBeGreaterThan(20);
    }
    // the vendor pages show no date, so the demo cites the read date only
    expect(model.dated.noPause.pageDate).toBeNull();
    expect(model.dated.backups.pageDate).toBeNull();
  });

  it("carries the prompts and the instructions of the kit word for word, and the instructions never name the app", () => {
    expect(model.prompts.step1).toBe(raw.prompts.step1);
    expect(model.prompts.ownApps.length).toBeGreaterThan(40);
    expect(model.instructions).toBe(raw.instructions);
    expect(model.instructions).not.toContain(model.facts.app);
  });
});

describe("the small readers", () => {
  it("count money in cents and round per head half up", () => {
    expect(centsOf("23.00")).toBe(2300);
    expect(centsOf("0.4")).toBe(40);
    expect(() => centsOf("1,5")).toThrow();
    expect(perHead(2439, 2)).toBe(1220);
    expect(perHead(100, 0)).toBeNull();
    expect(amountOf(6)).toBe("0.06");
  });

  it("read a FACTS row by counting its dates from the end", () => {
    const facts = parseFacts("| Id | Aussage | Quelle | Titel | Zitat | Gelesen | Seitenstand | Oft | Art |\n| h-09 | Satz. | https://x.example | T | \"a | b\" | 2026-12-06 | 2026-09-22 | ja | Fakt |\n| c-01 | Satz. | https://y.example | T | \"q\" | 2026-12-06 | kein Datum | ja | Fakt |");
    expect(facts["h-09"]).toEqual({ id: "h-09", text: "Satz.", url: "https://x.example", pageDate: "2026-09-22", read: "2026-12-06" });
    expect(facts["c-01"]?.pageDate).toBeNull();
    expect(facts.Id).toBeUndefined();
  });

  it("moves the DNS removal and the wait behind both deletes", () => {
    expect(dnsLastOrder(["a", "c", "w", "d", "z"], "c", "w")).toEqual(["a", "d", "c", "w", "z"]);
  });
});

describe("the visitor's own apps", () => {
  it("count the cost per active person and point at the idle app first", () => {
    const sheet = ownSheet([
      { active: 40, fixedEur: 20 },
      { active: 0, fixedEur: 25 },
      { active: 2, fixedEur: 23 },
    ]);
    expect(sheet.rows.map((row) => row.perActive)).toEqual([50, null, 1150]);
    expect(sheet.first).toBe(1);
    expect(sheet.counted).toBe(3);
    expect(ownSheet([{ active: 5, fixedEur: 10 }, { active: 1, fixedEur: 10 }, { active: 0, fixedEur: 0 }]).first).toBe(1);
    expect(ownSheet([{ active: 0, fixedEur: 0 }]).first).toBeNull();
  });
});
