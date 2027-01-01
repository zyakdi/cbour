import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { people } from "@/lib/db/schema";
import {
  openSession,
  sealSession,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  type Session,
} from "@/lib/session";

export async function getSession() {
  return openSession((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function saveSession(session: Session) {
  (await cookies()).set(SESSION_COOKIE, sealSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

/** For pages and actions that only need the family code. */
export async function requireFamily() {
  const session = await getSession();
  if (!session) redirect("/entrer");
  return session;
}

/** For everything else: the family code and a first name. */
export const requirePerson = cache(async () => {
  const { personId } = await requireFamily();
  if (!personId) redirect("/qui");
  const db = await getDb();
  const [person] = await db
    .select({ id: people.id, name: people.name })
    .from(people)
    .where(eq(people.id, personId));
  if (!person) redirect("/qui");
  return person;
});
