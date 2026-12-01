import type { Metadata } from "next";
import { CinemaPageFrame } from "@/app/components/cinema-page-frame";
import { CreatorStudio } from "@/app/components/creator-studio";

export const metadata: Metadata = {
  title: "Creator Studio | FELLAS",
  description: "Publish original filmmaking work to the FELLAS creator feed.",
};

export default function CreatorStudioPage() {
  return (
    <CinemaPageFrame attribution={{ label: "FELLAS Creator Studio" }}>
      <CreatorStudio />
    </CinemaPageFrame>
  );
}
