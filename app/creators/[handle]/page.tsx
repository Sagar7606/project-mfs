import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CinemaPageFrame } from "@/app/components/cinema-page-frame";
import { CreatorProfile } from "@/app/components/creator-profile";
import {
  getYouTubeCreator,
  youtubeCreators,
} from "@/lib/youtube/creators";

export const metadata: Metadata = {
  title: "Creator Profile | FELLAS",
  description: "Explore selected YouTube videos from creators on FELLAS.",
};

type CreatorPageProps = {
  params: Promise<{ handle: string }>;
};

export function generateStaticParams() {
  return Object.keys(youtubeCreators).map((handle) => ({ handle }));
}

export default function CreatorPage({ params }: CreatorPageProps) {
  return (
    <CinemaPageFrame
      attribution={{
        label: "Video content provided by YouTube",
      }}
    >
      <Suspense
        fallback={
          <main className="min-h-[40vh] bg-background px-4 py-16 text-center text-sm text-muted">
            <p role="status">Loading creator profile…</p>
          </main>
        }
      >
        <CreatorContent params={params} />
      </Suspense>
    </CinemaPageFrame>
  );
}

async function CreatorContent({ params }: CreatorPageProps) {
  const { handle } = await params;
  const creator = getYouTubeCreator(handle);
  if (!creator) notFound();

  return <CreatorProfile creator={creator} />;
}
