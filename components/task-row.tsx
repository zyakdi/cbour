"use client";

import Link from "next/link";
import { startTransition, useOptimistic } from "react";
import { CategoryMark } from "@/components/category-mark";
import { setTaskStatus } from "@/lib/actions/tasks";
import type { Task } from "@/lib/queries";

export function TaskRow({ task }: { task: Task }) {
  const [status, setStatus] = useOptimistic(task.status);
  const done = status === "done";

  const toggle = () =>
    startTransition(async () => {
      const next = done ? "todo" : "done";
      setStatus(next);
      await setTaskStatus(task.id, next);
    });

  return (
    <li className="flex items-start gap-1 border-b border-line py-2 last:border-0">
      <button
        role="checkbox"
        aria-checked={done}
        aria-label={`${task.title} : fait`}
        onClick={toggle}
        className="group grid size-11 shrink-0 place-items-center"
      >
        <span className="grid size-6 place-items-center rounded-full border-2 border-muted text-sm leading-none text-transparent group-hover:border-leaf group-aria-checked:border-leaf group-aria-checked:bg-leaf group-aria-checked:text-on-leaf">
          ✓
        </span>
      </button>
      <div className="min-w-0 flex-1 py-2">
        <Link
          href={`/taches/${task.id}`}
          className={`font-semibold hover:underline ${done ? "text-muted line-through" : ""}`}
        >
          {task.title}
        </Link>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
          <CategoryMark category={task.category} />
          {status === "doing" && (
            <span className="font-semibold text-ink">En cours</span>
          )}
          {task.place && <span>{task.place}</span>}
          <span>{task.assignee ?? "Personne dessus"}</span>
        </p>
      </div>
      {task.pinX !== null && (
        <Link
          href={`/maison?tache=${task.id}`}
          className="link flex min-h-11 shrink-0 items-center px-2 text-sm"
          aria-label={`Voir sur la maison : ${task.title}`}
        >
          Voir
        </Link>
      )}
    </li>
  );
}
