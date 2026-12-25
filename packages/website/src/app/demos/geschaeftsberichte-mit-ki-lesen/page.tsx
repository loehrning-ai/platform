import Demo from "@/features/workshops/geschaeftsberichte-mit-ki-lesen/demo";
import { BEATS } from "@/features/workshops/geschaeftsberichte-mit-ki-lesen/case/beats";
import { demoMetadata, renderDemoRoute } from "../_lib/demo-route";

const SLUG = "geschaeftsberichte-mit-ki-lesen";

export function generateMetadata() {
  return demoMetadata(SLUG);
}

export default function DemoRoutePage() {
  return renderDemoRoute(SLUG, Demo, BEATS);
}
