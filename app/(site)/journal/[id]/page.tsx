import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntryForm } from "@/components/entry-form";
import { DeleteButton } from "@/components/form-parts";
import { deleteEntry } from "@/lib/actions/journal";
import { requirePerson } from "@/lib/auth";
import { readId } from "@/lib/form";
import { today } from "@/lib/labels";
import { listEntries, listTasks } from "@/lib/queries";

export const metadata: Metadata = { title: "Modifier une étape" };

export default async function EditEntryPage({
  params,
}: PageProps<"/journal/[id]">) {
  await requirePerson();
  const id = readId((await params).id);
  const [entry] = id ? await listEntries({ id }) : [];
  if (!entry) notFound();
  const tasks = await listTasks();

  return (
    <main className="page max-w-2xl">
      <h1 className="mb-6 text-4xl font-extrabold">Modifier une étape</h1>
      <EntryForm
        tasks={tasks.map(({ id, title, place }) => ({ id, title, place }))}
        today={today()}
        entry={entry}
      />
      <div className="mt-10 border-t border-line pt-4">
        <DeleteButton
          action={deleteEntry.bind(null, entry.id)}
          question="Supprimer cette étape et ses photos ?"
        >
          Supprimer l&apos;étape
        </DeleteButton>
      </div>
    </main>
  );
}
