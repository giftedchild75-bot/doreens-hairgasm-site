"use client";
import dynamic from "next/dynamic";

// The whole 3D bundle lives behind this boundary: the shop never downloads it.
const CrownRoom = dynamic(() => import("@/experience/CrownRoom"), { ssr: false, loading: () => <div className="cr-boot" /> });

export function ExperienceLoader({ whatsappHref }: { whatsappHref: string }) {
  return <CrownRoom whatsappHref={whatsappHref} />;
}
