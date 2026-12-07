import Demo from "@/components/demos/apps-mit-claude-ausliefern";
import { BEATS } from "@/lib/demo-cases/apps-mit-claude-ausliefern/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "apps-mit-claude-ausliefern";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
