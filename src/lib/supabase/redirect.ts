export function getSafeNextPath(
  requestedNext: string | null,
  origin: string,
): string {
  if (!requestedNext) return "/";

  try {
    const target = new URL(requestedNext, origin);

    if (
      target.origin === origin &&
      requestedNext.startsWith("/") &&
      !requestedNext.startsWith("//") &&
      !requestedNext.startsWith("/\\")
    ) {
      return `${target.pathname}${target.search}${target.hash}`;
    }
  } catch {
    // Keep the default destination.
  }

  return "/";
}

export function createAuthCallbackUrl(safeNext: string): URL {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error("NEXT_PUBLIC_SITE_URL is not configured.");
  }

  const redirectTo = new URL("/api/auth/callback", siteUrl);

  redirectTo.searchParams.set("next", safeNext);

  return redirectTo;
}
