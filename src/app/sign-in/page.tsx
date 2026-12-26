import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

type RawSearchParams = Record<string, string | string[] | undefined>;

async function SignInRedirectInner({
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
  redirect(`/login${suffix ? `?${suffix}` : ""}`);
}

/** Canonical login route is `/login` (live parity); keep `/sign-in` working. */
export default function SignInRedirectPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={null}>
      <SignInRedirectInner searchParams={searchParams} />
    </Suspense>
  );
}
