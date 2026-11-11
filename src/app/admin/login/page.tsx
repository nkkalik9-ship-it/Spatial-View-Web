import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { isAdminSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdminSession()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-sm border border-line bg-paper p-8">
        <p className="font-display text-2xl text-forest">{site.name}</p>
        <h1 className="mt-1 text-sm text-muted">Admin sign in</h1>
        {error === "forbidden" && (
          <p role="alert" className="mt-4 text-sm text-red-700">This account does not have admin access.</p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
