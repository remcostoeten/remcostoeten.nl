import type { Metadata } from "next";
import { HomeView } from "@/v1/views/marketing/home";

export const metadata: Metadata = {
  title: "Previous design",
  description: "The previous design of the remcostoeten.nl homepage.",
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

export default function V1Home() {
  return <HomeView />;
}
