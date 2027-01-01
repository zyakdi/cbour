import type { Metadata } from "next";
import { EntryForm } from "@/components/entry-form";
import { requirePerson } from "@/lib/auth";
import { readId } from "@/lib/form";
import { today } from "@/lib/labels";
import { listTasks } from "@/lib/queries";

export const metadata: Metadata = { title: "Nouvelle étape" };

export default async function NewEntryPage({
  searchParams,
}: PageProps<"/journal/nouveau">) {
  await requirePerson();
  const taskId = readId((await searchParams).tache);
  const tasks = await listTasks();

  return (
    <main className="page max-w-2xl">
      <h1 className="mb-6 text-4xl font-extrabold">Nouvelle étape</h1>
      <EntryForm
        tasks={tasks.map(({ id, title, place }) => ({ id, title, place }))}
        today={today()}
        initialTask={tasks.find(({ id }) => id === taskId)}
      />
    </main>
  );
}
