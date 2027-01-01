import "server-only";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { journalEntries, people, photos, tasks } from "@/lib/db/schema";

const taskColumns = {
  id: tasks.id,
  title: tasks.title,
  notes: tasks.notes,
  place: tasks.place,
  category: tasks.category,
  status: tasks.status,
  assigneeId: tasks.assigneeId,
  assignee: people.name,
  pinX: tasks.pinX,
  pinY: tasks.pinY,
  pinZ: tasks.pinZ,
};

export async function listPeople() {
  const db = await getDb();
  return db
    .select({ id: people.id, name: people.name })
    .from(people)
    .orderBy(asc(sql`lower(${people.name})`));
}

/** Open tasks first, then the most recently finished ones. */
export async function listTasks() {
  const db = await getDb();
  return db
    .select(taskColumns)
    .from(tasks)
    .leftJoin(people, eq(people.id, tasks.assigneeId))
    .orderBy(
      sql`case ${tasks.status} when 'doing' then 0 when 'todo' then 1 else 2 end`,
      sql`${tasks.doneAt} desc nulls last`,
      asc(tasks.category),
      asc(tasks.id),
    );
}

export type Task = Awaited<ReturnType<typeof listTasks>>[number];

export async function getTask(id: number) {
  const db = await getDb();
  const [task] = await db
    .select(taskColumns)
    .from(tasks)
    .leftJoin(people, eq(people.id, tasks.assigneeId))
    .where(eq(tasks.id, id));
  return task;
}

export async function listEntries(
  filter: { id?: number; taskId?: number; limit?: number } = {},
) {
  const db = await getDb();
  const query = db
    .select({
      id: journalEntries.id,
      title: journalEntries.title,
      body: journalEntries.body,
      happenedOn: journalEntries.happenedOn,
      author: people.name,
      taskId: journalEntries.taskId,
      taskTitle: tasks.title,
    })
    .from(journalEntries)
    .leftJoin(people, eq(people.id, journalEntries.authorId))
    .leftJoin(tasks, eq(tasks.id, journalEntries.taskId))
    .where(
      filter.id !== undefined
        ? eq(journalEntries.id, filter.id)
        : filter.taskId !== undefined
          ? eq(journalEntries.taskId, filter.taskId)
          : undefined,
    )
    .orderBy(desc(journalEntries.happenedOn), desc(journalEntries.id))
    .$dynamic();
  const entries = await (filter.limit ? query.limit(filter.limit) : query);
  if (entries.length === 0) return [];

  const pictures = await db
    .select({
      id: photos.id,
      entryId: photos.entryId,
      width: photos.width,
      height: photos.height,
    })
    .from(photos)
    .where(
      inArray(
        photos.entryId,
        entries.map((entry) => entry.id),
      ),
    )
    .orderBy(asc(photos.id));
  return entries.map((entry) => ({
    ...entry,
    photos: pictures.filter((photo) => photo.entryId === entry.id),
  }));
}

export type Entry = Awaited<ReturnType<typeof listEntries>>[number];
