import {
  customType,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Uint8Array }>({
  dataType: () => "bytea",
});

const id = () => integer().primaryKey().generatedAlwaysAsIdentity();
const createdAt = () =>
  timestamp({ withTimezone: true }).notNull().defaultNow();

export const taskStatus = pgEnum("task_status", ["todo", "doing", "done"]);
export const taskCategory = pgEnum("task_category", [
  "leak",
  "safety",
  "works",
  "other",
]);

export const people = pgTable("people", {
  id: id(),
  name: text().notNull().unique(),
  createdAt: createdAt(),
});

export const tasks = pgTable("tasks", {
  id: id(),
  title: text().notNull(),
  notes: text().notNull().default(""),
  place: text().notNull().default(""),
  category: taskCategory().notNull().default("works"),
  status: taskStatus().notNull().default("todo"),
  assigneeId: integer().references(() => people.id, { onDelete: "set null" }),
  /** Position on the 3D house, in metres. All three are set, or none. */
  pinX: real(),
  pinY: real(),
  pinZ: real(),
  doneAt: timestamp({ withTimezone: true }),
  createdAt: createdAt(),
});

export const journalEntries = pgTable("journal_entries", {
  id: id(),
  title: text().notNull(),
  body: text().notNull().default(""),
  happenedOn: date({ mode: "string" }).notNull(),
  authorId: integer().references(() => people.id, { onDelete: "set null" }),
  taskId: integer().references(() => tasks.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

/** Kept in the database so photos stay behind the family code. */
export const photos = pgTable(
  "photos",
  {
    id: id(),
    entryId: integer()
      .notNull()
      .references(() => journalEntries.id, { onDelete: "cascade" }),
    data: bytea().notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.entryId)],
);

export const loginFailures = pgTable(
  "login_failures",
  {
    id: id(),
    source: text().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.source, table.createdAt)],
);
