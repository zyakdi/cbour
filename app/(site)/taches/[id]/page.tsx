import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/form-parts";
import { TaskForm } from "@/components/task-form";
import { deleteTask, updateTask } from "@/lib/actions/tasks";
import { requirePerson } from "@/lib/auth";
import { readId } from "@/lib/form";
import { formatDay } from "@/lib/labels";
import { getTask, listEntries, listPeople } from "@/lib/queries";

export const metadata: Metadata = { title: "Tâche" };

export default async function TaskPage({ params }: PageProps<"/taches/[id]">) {
  await requirePerson();
  const id = readId((await params).id);
  const task = id ? await getTask(id) : undefined;
  if (!task) notFound();
  const [people, entries] = await Promise.all([
    listPeople(),
    listEntries({ taskId: task.id }),
  ]);

  return (
    <main className="page max-w-2xl">
      <h1 className="text-4xl font-extrabold">{task.title}</h1>
      <p className="mt-3 mb-8 flex flex-wrap gap-x-6 gap-y-2">
        {task.pinX !== null ? (
          <Link href={`/maison?tache=${task.id}`} className="link">
            Voir sur la maison
          </Link>
        ) : (
          <Link href={`/maison?placer=${task.id}`} className="link">
            Placer sur la maison
          </Link>
        )}
        <Link href={`/journal/nouveau?tache=${task.id}`} className="link">
          Raconter dans le journal
        </Link>
      </p>

      <TaskForm
        action={updateTask.bind(null, task.id)}
        people={people}
        task={task}
      />

      {entries.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Dans le journal</h2>
          <ul className="mt-2">
            {entries.map((entry) => (
              <li key={entry.id} className="py-1">
                <Link href={`/journal#etape-${entry.id}`} className="link">
                  {entry.title}
                </Link>{" "}
                <span className="text-muted">{formatDay(entry.happenedOn)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10 border-t border-line pt-4">
        <DeleteButton
          action={deleteTask.bind(null, task.id)}
          question="Supprimer cette tâche pour tout le monde ?"
        >
          Supprimer la tâche
        </DeleteButton>
      </div>
    </main>
  );
}
