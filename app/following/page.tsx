import type { Metadata } from "next";
import { CinemaPageFrame } from "@/app/components/cinema-page-frame";
import { DemoFollowingFeed } from "@/app/components/demo-following-feed";

export const metadata: Metadata = {
  title: "Following | FELLAS",
  description:
    "A local demo feed of selected work from creators you follow on FELLAS.",
};

export default function FollowingPage() {
  return (
    <CinemaPageFrame
      attribution={{ label: "Selected video content provided by YouTube" }}
    >
      <main className="mx-auto min-h-[65vh] max-w-[1100px] px-4 py-10 sm:px-7 sm:py-14 lg:px-10">
        <DemoFollowingFeed />
      </main>
    </CinemaPageFrame>
  );
}
