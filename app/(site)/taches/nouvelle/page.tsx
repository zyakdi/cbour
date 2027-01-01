import type { Metadata } from "next";
import { TaskForm } from "@/components/task-form";
import { createTask } from "@/lib/actions/tasks";
import { requirePerson } from "@/lib/auth";
import { readPin } from "@/lib/form";
import { listPeople } from "@/lib/queries";

export const metadata: Metadata = { title: "Nouvelle tâche" };

export default async function NewTaskPage({
  searchParams,
}: PageProps<"/taches/nouvelle">) {
  await requirePerson();
  const pin = readPin(await searchParams);
  const people = await listPeople();

  return (
    <main className="page max-w-2xl">
      <h1 className="mb-6 text-4xl font-extrabold">Nouvelle tâche</h1>
      {pin && (
        <p className="mb-6 text-muted">
          Elle apparaîtra sur la maison à l&apos;endroit que tu as choisi.
        </p>
      )}
      <TaskForm action={createTask} people={people} pin={pin} />
    </main>
  );
}
