"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, gt, lt, sql } from "drizzle-orm";
import { requireFamily, saveSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { loginFailures, people } from "@/lib/db/schema";
import { readId, readText, type FormState } from "@/lib/form";
import { isFamilyCode, SESSION_COOKIE, sign } from "@/lib/session";

const MAX_FAILURES = 10;
const FAILURE_WINDOW = 15 * 60 * 1000;

export async function enter(_: FormState, form: FormData): Promise<FormState> {
  const db = await getDb();
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0];
  const source = sign(`address:${address?.trim() ?? "unknown"}`);
  const since = new Date(Date.now() - FAILURE_WINDOW);

  const [{ failures }] = await db
    .select({ failures: count() })
    .from(loginFailures)
    .where(
      and(
        eq(loginFailures.source, source),
        gt(loginFailures.createdAt, since),
      ),
    );
  if (failures >= MAX_FAILURES) {
    return { error: "Trop d'essais. Réessaie dans un quart d'heure." };
  }

  if (!isFamilyCode(readText(form, "code", 200))) {
    await db.delete(loginFailures).where(lt(loginFailures.createdAt, since));
    await db.insert(loginFailures).values({ source });
    return { error: "Ce n'est pas le bon code." };
  }

  await saveSession({ personId: null });
  redirect("/qui");
}

export async function choosePerson(form: FormData) {
  await requireFamily();
  const personId = readId(form.get("personId"));
  if (!personId) redirect("/qui");
  await saveSession({ personId });
  redirect("/");
}

export async function addPerson(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  await requireFamily();
  const name = readText(form, "name", 40).replace(/\s+/g, " ");
  if (!name) return { error: "Écris ton prénom." };

  const db = await getDb();
  const [existing] = await db
    .select({ id: people.id })
    .from(people)
    .where(sql`lower(${people.name}) = lower(${name})`);
  if (existing) {
    return { error: `${name} est déjà dans la liste, choisis-le au-dessus.` };
  }
  const [person] = await db
    .insert(people)
    .values({ name })
    .returning({ id: people.id });
  await saveSession({ personId: person.id });
  redirect("/");
}

export async function leave() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/entrer");
}
