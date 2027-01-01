"use server";

import { redirect } from "next/navigation";
import { and, count, eq } from "drizzle-orm";
import { requirePerson } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { journalEntries, photos, tasks } from "@/lib/db/schema";
import { readId, readText } from "@/lib/form";
import { MAX_PHOTO_BYTES, MAX_PHOTOS } from "@/lib/photo-limits";

export type SaveResult = { error: string } | { id: number };

/** Saves the text. Photos follow one by one with addPhoto. */
export async function saveEntry(
  entryId: number | null,
  form: FormData,
): Promise<SaveResult> {
  const person = await requirePerson();
  const title = readText(form, "title", 160);
  const happenedOn = readText(form, "happenedOn", 10);
  if (!title) return { error: "Donne un titre à cette étape." };
  if (!isDay(happenedOn)) return { error: "Choisis une date valide." };

  const db = await getDb();
  const wanted = readId(form.get("taskId"));
  const [task] = wanted
    ? await db.select({ id: tasks.id }).from(tasks).where(eq(tasks.id, wanted))
    : [];
  const values = {
    title,
    happenedOn,
    body: readText(form, "body", 8000),
    taskId: task?.id ?? null,
  };

  const [entry] = readId(entryId)
    ? await db
        .update(journalEntries)
        .set(values)
        .where(eq(journalEntries.id, Number(entryId)))
        .returning({ id: journalEntries.id })
    : await db
        .insert(journalEntries)
        .values({ ...values, authorId: person.id })
        .returning({ id: journalEntries.id });
  return entry ?? { error: "Cette étape a été supprimée entre-temps." };
}

export async function addPhoto(
  entryId: number,
  form: FormData,
): Promise<{ error?: string }> {
  await requirePerson();
  const file = form.get("photo");
  const width = readId(form.get("width"));
  const height = readId(form.get("height"));
  if (!readId(entryId) || !(file instanceof File) || !width || !height) {
    return { error: "Photo illisible." };
  }
  if (file.size > MAX_PHOTO_BYTES) return { error: "Photo trop lourde." };
  const data = Buffer.from(await file.arrayBuffer());
  const isJpeg = data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (!isJpeg) return { error: "Format de photo non pris en charge." };

  const db = await getDb();
  const [{ total }] = await db
    .select({ total: count() })
    .from(photos)
    .where(eq(photos.entryId, entryId));
  if (total >= MAX_PHOTOS) return { error: `${MAX_PHOTOS} photos maximum.` };
  await db.insert(photos).values({ entryId, data, width, height });
  return {};
}

export async function removePhoto(entryId: number, photoId: number) {
  await requirePerson();
  if (!readId(entryId) || !readId(photoId)) return;
  const db = await getDb();
  await db
    .delete(photos)
    .where(and(eq(photos.id, photoId), eq(photos.entryId, entryId)));
}

export async function deleteEntry(id: number) {
  await requirePerson();
  if (!readId(id)) return;
  const db = await getDb();
  await db.delete(journalEntries).where(eq(journalEntries.id, id));
  redirect("/journal");
}

function isDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
  );
}
