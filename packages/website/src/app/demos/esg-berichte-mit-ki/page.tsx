import Demo from "@/features/workshops/esg-berichte-mit-ki/demo";
import { BEATS } from "@/features/workshops/esg-berichte-mit-ki/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "esg-berichte-mit-ki";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
