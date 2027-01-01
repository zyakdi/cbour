import Link from "next/link";
import { TaskRow } from "@/components/task-row";
import { requirePerson } from "@/lib/auth";
import { formatDay } from "@/lib/labels";
import { listEntries, listTasks } from "@/lib/queries";

export default async function HomePage() {
  const person = await requirePerson();
  const [tasks, entries] = await Promise.all([
    listTasks(),
    listEntries({ limit: 3 }),
  ]);
  const open = tasks.filter((task) => task.status !== "done");
  const mine = open.filter((task) => task.assigneeId === person.id);
  const free = open.filter((task) => task.assigneeId === null);
  const suggested = (mine.length > 0 ? mine : free).slice(0, 5);

  return (
    <main>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- behind the family code, the image optimizer cannot read it */}
        <img
          src="/famille-1800.webp"
          srcSet="/famille-900.webp 900w, /famille-1800.webp 1800w"
          sizes="100vw"
          width={1800}
          height={1350}
          alt="La famille réunie dans le jardin à Boursay"
          fetchPriority="high"
          className="aspect-4/3 w-full object-cover object-[50%_80%] sm:aspect-auto sm:h-[68svh]"
        />
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-black/60 to-transparent pb-16 text-white">
          <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6 sm:pt-8">
            <h1 className="text-3xl font-extrabold sm:text-6xl">
              Salut {person.name}
            </h1>
            <p className="sm:mt-2 sm:text-xl">Bienvenue à Cbour.</p>
          </div>
        </div>
      </div>

      <div className="page grid gap-12 md:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="text-2xl font-bold">
            {mine.length > 0 ? "Tes tâches" : "À prendre en main"}
          </h2>
          {suggested.length > 0 ? (
            <ul className="mt-2">
              {suggested.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-muted">Rien à prendre en ce moment.</p>
          )}
          <p className="mt-4 flex flex-wrap gap-3">
            <Link href="/maison" className="btn-primary">
              Voir sur la maison
            </Link>
            <Link href="/taches" className="btn-quiet">
              {open.length > 1
                ? `Les ${open.length} tâches à faire`
                : "Toute la To-Do"}
            </Link>
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Derniers travaux</h2>
          {entries.length > 0 ? (
            <ul className="mt-2">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center gap-3 border-b border-line py-3 last:border-0"
                >
                  {entry.photos[0] && (
                    // eslint-disable-next-line @next/next/no-img-element -- private image
                    <img
                      src={`/photos/${entry.photos[0].id}`}
                      alt=""
                      loading="lazy"
                      className="size-16 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <Link
                      href={`/journal#etape-${entry.id}`}
                      className="font-semibold hover:underline"
                    >
                      {entry.title}
                    </Link>
                    <p className="text-sm text-muted">
                      {formatDay(entry.happenedOn)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-muted">
              Rien dans le journal pour l&apos;instant.{" "}
              <Link href="/journal/nouveau" className="link">
                Ajouter une étape
              </Link>
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
