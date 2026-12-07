import Demo from "@/components/demos/betrieb-kosten-stilllegung";
import { BEATS } from "@/lib/demo-cases/betrieb-kosten-stilllegung/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "betrieb-kosten-stilllegung";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
