import Demo from "@/features/workshops/ki-prognosen-einschaetzen/demo";
import { BEATS } from "@/features/workshops/ki-prognosen-einschaetzen/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "ki-prognosen-einschaetzen";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
