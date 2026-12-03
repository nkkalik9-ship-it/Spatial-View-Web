import { LinkIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";

/** Same message for wrong, revoked and expired links, so nothing is revealed about which it was. */
export default function LinkUnavailable() {
  return (
    <Container className="py-24 text-center">
      <LinkIcon className="mx-auto text-muted" size={32} />
      <h1 className="font-display mt-5 text-4xl">This link is no longer available</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        It may have expired or been withdrawn. Please contact the person who shared it with you to ask for a new link.
      </p>
    </Container>
  );
}
