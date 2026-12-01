import Demo from "@/components/demos/ursachen-mit-ki-finden";
import { BEATS } from "@/lib/demo-cases/ursachen-mit-ki-finden/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "ursachen-mit-ki-finden";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
