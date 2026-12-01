import type { Metadata } from "next";
import { Suspense } from "react";
import { CinemaPageFrame } from "@/app/components/cinema-page-frame";
import { DemoModeEntry } from "@/app/components/demo-mode-entry";

export const metadata: Metadata = {
  title: "Enter Demo Mode | FELLAS",
  description:
    "Explore FELLAS with a browser-only demo identity. No account is created.",
};

type SignInPageProps = {
  searchParams: PageProps<"/sign-in">["searchParams"];
};

export default function SignInPage({
  searchParams,
}: SignInPageProps) {
  return (
    <CinemaPageFrame attribution={{ label: "FELLAS Demo Mode" }}>
      <Suspense fallback={<DemoModeEntry nextPath="/" />}>
        <SignInContent searchParams={searchParams} />
      </Suspense>
    </CinemaPageFrame>
  );
}

async function SignInContent({
  searchParams,
}: SignInPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath =
    rawNext?.startsWith("/") &&
    !rawNext.startsWith("//") &&
    !rawNext.includes("\\")
      ? rawNext
      : "/";

  return <DemoModeEntry nextPath={nextPath} />;
}
