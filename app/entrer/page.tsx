import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { EnterForm } from "./enter-form";

export const metadata: Metadata = { title: "Entrer" };

export default async function EnterPage() {
  if (await getSession()) redirect("/");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-12">
      <div>
        <h1 className="text-5xl font-extrabold text-leaf">Cbour</h1>
        <p className="mt-3 text-lg text-muted">
          Ce site est réservé à la famille. Entre le code pour continuer.
        </p>
      </div>
      <EnterForm />
    </main>
  );
}
