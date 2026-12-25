import Demo from "@/features/workshops/datenbereitschaft-fuer-ki/demo";
import { BEATS } from "@/features/workshops/datenbereitschaft-fuer-ki/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "datenbereitschaft-fuer-ki";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
