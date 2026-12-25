import Demo from "@/features/workshops/angebote-mit-ki-vergleichen/demo";
import { BEATS } from "@/features/workshops/angebote-mit-ki-vergleichen/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "angebote-mit-ki-vergleichen";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
