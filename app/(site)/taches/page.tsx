import type { Metadata } from "next";
import Link from "next/link";
import { TaskRow } from "@/components/task-row";
import { requirePerson } from "@/lib/auth";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/labels";
import { listTasks } from "@/lib/queries";

export const metadata: Metadata = { title: "To-Do" };

const VIEWS = [
  { key: "ouvertes", label: "À faire" },
  { key: "moi", label: "Mes tâches" },
  { key: "faites", label: "Faites" },
];

export default async function TasksPage({
  searchParams,
}: PageProps<"/taches">) {
  const person = await requirePerson();
  const params = await searchParams;
  const view = VIEWS.find(({ key }) => key === params.voir) ?? VIEWS[0];
  const category = CATEGORIES.find((name) => name === params.type);

  const all = await listTasks();
  const inView = all.filter((task) =>
    view.key === "faites"
      ? task.status === "done"
      : task.status !== "done" &&
        (view.key !== "moi" || task.assigneeId === person.id),
  );
  const shown = inView.filter((task) => !category || task.category === category);

  const href = (voir: string, type?: string) => {
    const query = new URLSearchParams({ voir, ...(type && { type }) });
    return `/taches?${query}`;
  };

  return (
    <main className="page max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold">To-Do</h1>
        <Link href="/taches/nouvelle" className="btn-primary">
          Ajouter une tâche
        </Link>
      </div>

      <nav aria-label="Vue" className="mt-6 flex gap-5 border-b border-line">
        {VIEWS.map(({ key, label }) => (
          <Link
            key={key}
            href={href(key, category)}
            aria-current={key === view.key ? "page" : undefined}
            className="-mb-px flex min-h-11 items-center border-b-2 border-transparent font-semibold text-muted hover:text-ink aria-[current=page]:border-leaf aria-[current=page]:text-leaf"
          >
            {label}
          </Link>
        ))}
      </nav>

      <nav aria-label="Type" className="mt-3 flex flex-wrap gap-2 text-sm">
        {[undefined, ...CATEGORIES].map((name) => (
          <Link
            key={name ?? "all"}
            href={href(view.key, name)}
            aria-current={name === category ? "true" : undefined}
            className="flex min-h-9 items-center rounded-full border border-line px-3 font-semibold text-muted hover:border-leaf aria-[current=true]:border-leaf aria-[current=true]:bg-leaf aria-[current=true]:text-on-leaf"
          >
            {name ? CATEGORY_LABEL[name] : "Tous"}
          </Link>
        ))}
      </nav>

      {shown.length > 0 ? (
        <ul className="mt-4">
          {shown.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-muted">
          {view.key === "moi"
            ? "Rien à ton nom ici. Ouvre une tâche pour t'en charger."
            : view.key === "faites"
              ? "Aucune tâche terminée ici pour l'instant."
              : "Plus rien à faire ici, bravo."}
        </p>
      )}
    </main>
  );
}
