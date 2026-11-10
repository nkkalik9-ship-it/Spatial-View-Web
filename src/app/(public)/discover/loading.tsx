import { Container } from "@/components/ui/Container";

export default function Loading() {
  return (
    <Container className="py-12" >
      <div className="h-10 w-72 animate-pulse rounded-sm bg-sand" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr]">
        <div className="hidden h-96 animate-pulse rounded-sm bg-sand lg:block" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-sm bg-sand" />
          ))}
        </div>
      </div>
    </Container>
  );
}
