"use client";

/**
 * Compatibility route for Google callback URLs.
 *
 * The API redirects here with `#code=...` or `#error=...`. The hash is preserved
 * client-side and forwarded to the auth console for exchange/display.
 */
import { useEffect } from "react";
import { LogoLoader } from "@/components/auth-loading";

export default function AuthCallbackPage() {
  useEffect(() => {
    const hash = window.location.hash;
    const query = window.location.search;
    window.location.replace(`/auth${query}${hash}`);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 py-16">
      <LogoLoader label="Completing sign-in…" />
    </main>
  );
}
