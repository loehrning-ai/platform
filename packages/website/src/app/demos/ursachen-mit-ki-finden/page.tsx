import Demo from "@/features/workshops/ursachen-mit-ki-finden/demo";
import { BEATS } from "@/features/workshops/ursachen-mit-ki-finden/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "ursachen-mit-ki-finden";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
