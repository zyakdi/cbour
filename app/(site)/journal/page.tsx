import type { Metadata } from "next";
import Link from "next/link";
import { requirePerson } from "@/lib/auth";
import { formatDay } from "@/lib/labels";
import { listEntries } from "@/lib/queries";

export const metadata: Metadata = { title: "Journal des travaux" };

export default async function JournalPage() {
  await requirePerson();
  const entries = await listEntries();

  return (
    <main className="page max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold">Journal des travaux</h1>
        <Link href="/journal/nouveau" className="btn-primary">
          Ajouter une étape
        </Link>
      </div>

      {entries.length === 0 && (
        <p className="mt-10 max-w-prose text-muted">
          Le journal est vide. Ajoute la première étape : ce qui a été fait,
          quand, et quelques photos avant et après.
        </p>
      )}

      {entries.map((entry) => (
        <article
          key={entry.id}
          id={`etape-${entry.id}`}
          className="scroll-mt-6 border-b border-line py-8 last:border-0"
        >
          <p className="text-muted">
            {formatDay(entry.happenedOn)}
            {entry.author && `, par ${entry.author}`}
          </p>
          <h2 className="mt-1 text-2xl font-bold">{entry.title}</h2>
          {entry.body && (
            <p className="mt-3 max-w-prose whitespace-pre-line">{entry.body}</p>
          )}
          {entry.photos.length > 0 && (
            <ul
              className={`mt-4 grid gap-2 ${entry.photos.length > 1 ? "grid-cols-2" : ""}`}
            >
              {entry.photos.map((photo, index) => (
                <li key={photo.id}>
                  <a href={`/photos/${photo.id}`} target="_blank">
                    {/* eslint-disable-next-line @next/next/no-img-element -- private image, already resized */}
                    <img
                      src={`/photos/${photo.id}`}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      alt={`${entry.title}, photo ${index + 1}`}
                      className={`w-full rounded-lg ${entry.photos.length > 1 ? "aspect-4/3 object-cover" : "h-auto max-h-[70svh] object-contain"}`}
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {entry.taskId && (
              <Link href={`/taches/${entry.taskId}`} className="link">
                Tâche : {entry.taskTitle}
              </Link>
            )}
            <Link href={`/journal/${entry.id}`} className="link">
              Modifier
            </Link>
          </p>
        </article>
      ))}
    </main>
  );
}
