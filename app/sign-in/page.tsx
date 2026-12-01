import type { Metadata } from "next";
import { Suspense } from "react";
import { CinemaPageFrame } from "@/app/components/cinema-page-frame";
import { SignInForm } from "@/app/components/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in | FELLAS",
  description: "Sign in to follow creators and share filmmaking work on FELLAS.",
};

type SignInPageProps = {
  searchParams: PageProps<"/sign-in">["searchParams"];
};

export default function SignInPage({
  searchParams,
}: SignInPageProps) {
  return (
    <CinemaPageFrame attribution={{ label: "FELLAS authentication" }}>
      <Suspense
        fallback={
          <SignInForm
            nextPath="/"
            callbackError={false}
            configurationError={false}
          />
        }
      >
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
  const callbackError = params.error === "callback";
  const configurationError = params.error === "configuration";

  return (
    <SignInForm
      nextPath={nextPath}
      callbackError={callbackError}
      configurationError={configurationError}
    />
  );
}
