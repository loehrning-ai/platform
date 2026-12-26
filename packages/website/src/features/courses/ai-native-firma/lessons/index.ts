import { lesson as bestellwoche } from "./01-eine-woche-bestellungen";
import { lesson as wissen } from "./02-wissen-in-notion";
import { lesson as zahlen } from "./03-zahlen-in-bigquery";
import { lesson as freigabe } from "./04-freigabe-in-slack";
import { lesson as crm } from "./05-eigenes-crm";
import { lesson as werbung } from "./06-google-ads-und-meta";
import { lesson as testfaelle } from "./07-testfaelle";
import { lesson as betrieb } from "./08-betrieb";
import type { Lesson } from "./types";

const ALL: readonly Lesson[] = [bestellwoche, wissen, zahlen, freigabe, crm, werbung, testfaelle, betrieb];

export const getLesson = (slug: string) => ALL.find((lesson) => lesson.slug === slug);
