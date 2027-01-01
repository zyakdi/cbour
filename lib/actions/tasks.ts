"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { requirePerson } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { people, tasks } from "@/lib/db/schema";
import {
  readChoice,
  readId,
  readPin,
  readText,
  type FormState,
  type Pin,
} from "@/lib/form";
import { CATEGORIES, STATUSES, type Status } from "@/lib/labels";

/** Keeps the first completion date when a finished task is saved again. */
function doneAt(status: Status) {
  return status === "done" ? sql`coalesce(${tasks.doneAt}, now())` : null;
}

async function readTask(form: FormData) {
  const db = await getDb();
  const wanted = readId(form.get("assigneeId"));
  const [assignee] = wanted
    ? await db
        .select({ id: people.id })
        .from(people)
        .where(eq(people.id, wanted))
    : [];
  return {
    title: readText(form, "title", 160),
    notes: readText(form, "notes", 4000),
    place: readText(form, "place", 80),
    category: readChoice(form, "category", CATEGORIES, "works"),
    status: readChoice(form, "status", STATUSES, "todo"),
    assigneeId: assignee?.id ?? null,
  };
}

export async function createTask(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  await requirePerson();
  const values = await readTask(form);
  if (!values.title) return { error: "Donne un titre à la tâche." };
  const pin = readPin({
    x: form.get("pinX"),
    y: form.get("pinY"),
    z: form.get("pinZ"),
  });

  const db = await getDb();
  const [task] = await db
    .insert(tasks)
    .values({
      ...values,
      doneAt: values.status === "done" ? new Date() : null,
      pinX: pin?.x,
      pinY: pin?.y,
      pinZ: pin?.z,
    })
    .returning({ id: tasks.id });
  redirect(pin ? `/maison?tache=${task.id}` : "/taches");
}

export async function updateTask(
  id: number,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  await requirePerson();
  if (!readId(id)) return { error: "Tâche introuvable." };
  const values = await readTask(form);
  if (!values.title) return { error: "Donne un titre à la tâche." };
  const db = await getDb();
  await db
    .update(tasks)
    .set({ ...values, doneAt: doneAt(values.status) })
    .where(eq(tasks.id, id));
  redirect("/taches");
}

export async function setTaskStatus(id: number, status: Status) {
  await requirePerson();
  if (!readId(id) || !STATUSES.includes(status)) return;
  const db = await getDb();
  await db
    .update(tasks)
    .set({ status, doneAt: doneAt(status) })
    .where(eq(tasks.id, id));
  refresh();
}

export async function setTaskPin(id: number, pin: Pin | null) {
  await requirePerson();
  const point = pin && readPin(pin);
  if (!readId(id) || (pin && !point)) return;
  const db = await getDb();
  await db
    .update(tasks)
    .set({
      pinX: point?.x ?? null,
      pinY: point?.y ?? null,
      pinZ: point?.z ?? null,
    })
    .where(eq(tasks.id, id));
  refresh();
}

export async function deleteTask(id: number) {
  await requirePerson();
  if (!readId(id)) return;
  const db = await getDb();
  await db.delete(tasks).where(eq(tasks.id, id));
  redirect("/taches");
}
