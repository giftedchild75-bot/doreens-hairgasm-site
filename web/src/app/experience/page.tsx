import type { Metadata } from "next";
import { whatsappLink } from "@/lib/env";
import { ExperienceLoader } from "./ExperienceLoader";
import "./experience.css";

export const metadata: Metadata = {
  title: "The Crown Room",
  description: "Step inside Doreen's Hairgasm: a 3D walk through the studio, the work and the crown.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return <ExperienceLoader whatsappHref={whatsappLink("Hi Doreen! I just walked through the Crown Room 💛")} />;
}
