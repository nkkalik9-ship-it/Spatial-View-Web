"use client";

import { Container } from "@/components/ui/Container";

export default function DiscoverError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="py-24 text-center">
      <h1 className="font-display text-3xl">We couldn&apos;t load the directory</h1>
      <p className="mt-3 text-muted">Please check your connection and try again.</p>
      <button onClick={reset} className="mt-6 rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white">
        Try again
      </button>
    </Container>
  );
}
