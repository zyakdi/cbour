"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CATEGORY_COLOR, CategoryMark } from "@/components/category-mark";
import type { HousePin } from "@/components/house-scene";
import { setTaskPin, setTaskStatus } from "@/lib/actions/tasks";
import type { Pin } from "@/lib/form";
import { STATUSES, STATUS_LABEL } from "@/lib/labels";
import type { Task } from "@/lib/queries";

const HouseScene = dynamic(() => import("@/components/house-scene"), {
  ssr: false,
  loading: () => (
    <p className="grid h-full place-items-center font-semibold">
      La maison arrive…
    </p>
  ),
});

/** "new" creates a task where the person clicks, a number moves that task. */
type Placing = "new" | number | null;

function toPin(task: Task): HousePin | null {
  const { pinX: x, pinY: y, pinZ: z } = task;
  if (x === null || y === null || z === null) return null;
  const { id, title, category, status } = task;
  return { id, title, category, done: status === "done", x, y, z };
}

export function HouseExplorer({
  tasks,
  initialSelected,
  initialPlacing,
}: {
  tasks: Task[];
  initialSelected: number | null;
  initialPlacing: number | null;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(initialSelected);
  const [placing, setPlacing] = useState<Placing>(initialPlacing);
  const [pending, startTransition] = useTransition();

  // A fixed order, so the list does not jump when a status changes.
  const pinned = tasks
    .filter((task) => toPin(task) !== null)
    .sort((a, b) => a.id - b.id);
  const pins = pinned.map(toPin).filter((pin) => pin !== null);
  const selected = pinned.find((task) => task.id === selectedId);
  const moving = tasks.find((task) => task.id === placing);

  const place = (pin: Pin) => {
    if (placing === "new") {
      router.push(`/taches/nouvelle?x=${pin.x}&y=${pin.y}&z=${pin.z}`);
    } else if (placing !== null) {
      const id = placing;
      startTransition(async () => {
        await setTaskPin(id, pin);
        setSelectedId(id);
        setPlacing(null);
      });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div
          className={`relative h-[46svh] min-h-72 overflow-hidden rounded-xl bg-sky lg:h-[68svh] ${placing !== null ? "cursor-crosshair" : "cursor-grab"}`}
        >
          <HouseScene
            pins={pins}
            selectedId={selectedId}
            placing={placing !== null}
            onSelect={setSelectedId}
            onPlace={place}
          />
        </div>
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
          {placing !== null ? (
            <>
              <p role="status" className="font-semibold">
                {pending
                  ? "Enregistrement…"
                  : moving
                    ? `Touche la maison pour placer « ${moving.title} ».`
                    : "Touche la maison à l'endroit du problème."}
              </p>
              <button className="btn-quiet" onClick={() => setPlacing(null)}>
                Annuler
              </button>
            </>
          ) : (
            <>
              <p className="hidden text-muted sm:block">
                Fais glisser pour tourner, pince ou utilise la molette pour
                zoomer.
              </p>
              <button
                className="btn-primary"
                onClick={() => setPlacing("new")}
              >
                Signaler un problème ici
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {selected && (
          <section
            aria-label="Tâche choisie"
            className="rounded-xl border border-line bg-surface p-4"
          >
            <p className="flex flex-wrap gap-x-3 text-sm text-muted">
              <CategoryMark category={selected.category} />
              {selected.place && <span>{selected.place}</span>}
            </p>
            <h2 className="mt-1 text-xl font-bold">{selected.title}</h2>
            <p className="mt-1 text-muted">
              {selected.assignee
                ? `${selected.assignee} s'en occupe`
                : "Personne ne s'en occupe"}
            </p>
            {selected.notes && (
              <p className="mt-2 line-clamp-4 whitespace-pre-line">
                {selected.notes}
              </p>
            )}
            <div
              role="group"
              aria-label="Avancement"
              className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-paper p-1 text-sm"
            >
              {STATUSES.map((status) => (
                <button
                  key={status}
                  aria-pressed={selected.status === status}
                  disabled={pending}
                  onClick={() =>
                    startTransition(() => setTaskStatus(selected.id, status))
                  }
                  className="min-h-10 rounded-md font-semibold text-muted hover:text-ink aria-pressed:bg-leaf aria-pressed:text-on-leaf"
                >
                  {STATUS_LABEL[status]}
                </button>
              ))}
            </div>
            <p className="mt-3 flex flex-wrap gap-x-4">
              <Link
                href={`/taches/${selected.id}`}
                className="link inline-flex min-h-11 items-center"
              >
                Ouvrir
              </Link>
              <button
                className="link min-h-11"
                onClick={() => setPlacing(selected.id)}
              >
                Déplacer le repère
              </button>
            </p>
          </section>
        )}

        <ul>
          {pinned.map((task) => (
            <li key={task.id}>
              <button
                aria-pressed={task.id === selectedId}
                onClick={() => setSelectedId(task.id)}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-surface aria-pressed:bg-surface aria-pressed:font-semibold"
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: CATEGORY_COLOR[task.category] }}
                />
                <span
                  className={
                    task.status === "done" ? "text-muted line-through" : ""
                  }
                >
                  {task.title}
                  {task.place && (
                    <span className="text-muted"> ({task.place})</span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
