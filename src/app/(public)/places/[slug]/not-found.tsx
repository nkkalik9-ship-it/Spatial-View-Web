import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function PlaceNotFound() {
  return (
    <Container className="py-24 text-center">
      <h1 className="font-display text-4xl">We couldn&apos;t find that place</h1>
      <p className="mt-3 text-muted">It may have been unpublished or the link may be incorrect.</p>
      <Link href="/discover" className="mt-6 inline-block rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white">
        Browse the directory
      </Link>
    </Container>
  );
}
