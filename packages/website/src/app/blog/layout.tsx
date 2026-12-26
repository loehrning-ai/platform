import type { Metadata } from "next";

import "@/features/blog/styles/article.css";

export const metadata: Metadata = {
  title: {
    default: "Blog",
    template: "%s · loehrning.ai Blog",
  },
  description:
    "Nachprüfbare Texte mit Primärquellen zu KI im Alltag, EU AI Act und KI in der Gesellschaft.",
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
