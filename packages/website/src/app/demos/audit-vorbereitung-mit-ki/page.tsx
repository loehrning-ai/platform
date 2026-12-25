import Demo from "@/features/workshops/audit-vorbereitung-mit-ki/demo";
import { BEATS } from "@/features/workshops/audit-vorbereitung-mit-ki/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "audit-vorbereitung-mit-ki";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
