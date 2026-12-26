import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

type RawSearchParams = Record<string, string | string[] | undefined>;

async function SignUpRedirectInner({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<ReactNode> {
  const params = await searchParams;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") qs.set(key, value);
  }
  const suffix = qs.toString();
  redirect(`/register${suffix ? `?${suffix}` : ""}`);
}

/** Canonical registration route is `/register` (live parity); keep `/sign-up` working. */
export default function SignUpRedirectPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={null}>
      <SignUpRedirectInner searchParams={searchParams} />
    </Suspense>
  );
}
