import type { Metadata } from "next";
import { choosePerson } from "@/lib/actions/session";
import { requireFamily } from "@/lib/auth";
import { listPeople } from "@/lib/queries";
import { AddPersonForm } from "./add-person-form";

export const metadata: Metadata = { title: "Qui es-tu ?" };

export default async function WhoPage() {
  const { personId } = await requireFamily();
  const people = await listPeople();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-6 py-12">
      <div>
        <h1 className="text-4xl font-extrabold">Qui es-tu ?</h1>
        <p className="mt-2 text-muted">
          Ton prénom sert à savoir qui s&apos;occupe de quoi.
        </p>
      </div>
      {people.length > 0 && (
        <form action={choosePerson} className="flex flex-wrap gap-2">
          {people.map((person) => (
            <button
              key={person.id}
              name="personId"
              value={person.id}
              className={person.id === personId ? "btn-primary" : "btn-quiet"}
            >
              {person.name}
            </button>
          ))}
        </form>
      )}
      <AddPersonForm first={people.length === 0} />
    </main>
  );
}
