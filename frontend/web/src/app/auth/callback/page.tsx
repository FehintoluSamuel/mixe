"use client";

/**
 * Compatibility route for Google callback URLs.
 *
 * The API redirects here with `#code=...` or `#error=...`. The hash is preserved
 * client-side and forwarded to the auth console for exchange/display.
 */
import { useEffect } from "react";

export default function AuthCallbackPage() {
  useEffect(() => {
    const hash = window.location.hash;
    const query = window.location.search;
    window.location.replace(`/auth${query}${hash}`);
  }, []);

  return (
    <main className="flex min-h-full items-center justify-center px-6 py-16">
      <p className="text-sm text-[var(--muted)]">Completing sign-in…</p>
    </main>
  );
}
