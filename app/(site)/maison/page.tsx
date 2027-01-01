import type { Metadata } from "next";
import { HouseExplorer } from "@/components/house-explorer";
import { requirePerson } from "@/lib/auth";
import { readId } from "@/lib/form";
import { listTasks } from "@/lib/queries";

export const metadata: Metadata = { title: "Maison" };

export default async function HousePage({
  searchParams,
}: PageProps<"/maison">) {
  await requirePerson();
  const params = await searchParams;
  const tasks = await listTasks();
  const selected = readId(params.tache);
  const placing = readId(params.placer);

  return (
    <main className="page max-w-6xl">
      <h1 className="mb-5 text-4xl font-extrabold">La maison</h1>
      <HouseExplorer
        key={`${selected}-${placing}`}
        tasks={tasks}
        initialSelected={selected}
        initialPlacing={tasks.some(({ id }) => id === placing) ? placing : null}
      />
    </main>
  );
}
