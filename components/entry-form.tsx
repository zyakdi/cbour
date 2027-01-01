"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, FormError } from "@/components/form-parts";
import { addPhoto, removePhoto, saveEntry } from "@/lib/actions/journal";
import { MAX_PHOTOS } from "@/lib/photo-limits";
import type { Entry } from "@/lib/queries";
import { resizePhoto, type ResizedPhoto } from "@/lib/resize-photo";

type NewPhoto = ResizedPhoto & { url: string };

export function EntryForm({
  tasks,
  today,
  entry,
  initialTask,
}: {
  tasks: { id: number; title: string; place: string }[];
  today: string;
  entry?: Entry;
  initialTask?: { id: number; title: string };
}) {
  const router = useRouter();
  const [entryId, setEntryId] = useState(entry?.id ?? null);
  const [saved, setSaved] = useState(entry?.photos ?? []);
  const [added, setAdded] = useState<NewPhoto[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  const total = saved.length + added.length;

  async function pick(files: File[]) {
    setError(undefined);
    setProgress("Préparation des photos…");
    const room = MAX_PHOTOS - total;
    let unreadable = 0;
    for (const file of files.slice(0, room)) {
      try {
        const photo = await resizePhoto(file);
        const url = URL.createObjectURL(photo.blob);
        setAdded((photos) => [...photos, { ...photo, url }]);
      } catch {
        unreadable += 1;
      }
    }
    if (unreadable > 0) setError(`${unreadable} photo(s) illisible(s).`);
    else if (files.length > room) setError(`${MAX_PHOTOS} photos maximum.`);
    setProgress(null);
  }

  async function save(form: FormData) {
    const stop = (message: string) => {
      setError(message);
      setProgress(null);
    };
    setError(undefined);
    setProgress("Enregistrement…");
    try {
      const result = await saveEntry(entryId, form);
      if ("error" in result) return stop(result.error);
      // If a photo fails below, trying again updates this same entry.
      setEntryId(result.id);

      for (const photoId of removed) await removePhoto(result.id, photoId);
      setRemoved([]);

      for (const [index, photo] of added.entries()) {
        setProgress(`Envoi de la photo ${index + 1} sur ${added.length}…`);
        const upload = new FormData();
        upload.set("photo", photo.blob, "photo.jpg");
        upload.set("width", String(photo.width));
        upload.set("height", String(photo.height));
        const { error } = await addPhoto(result.id, upload);
        if (error) return stop(error);
        setAdded((photos) => photos.filter(({ url }) => url !== photo.url));
      }
      // The button stays busy until the journal is on screen.
      router.push(`/journal#etape-${result.id}`);
    } catch {
      stop("La connexion a coupé. Réessaie, rien n'est perdu.");
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save(new FormData(event.currentTarget));
      }}
      className="flex flex-col gap-5"
    >
      <Field label="Ce qui a été fait">
        <input
          name="title"
          required
          maxLength={160}
          defaultValue={entry?.title ?? initialTask?.title}
          className="field"
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Date">
          <input
            type="date"
            name="happenedOn"
            required
            defaultValue={entry?.happenedOn ?? today}
            className="field"
          />
        </Field>
        <Field label="Tâche liée" hint="facultatif">
          <select
            name="taskId"
            defaultValue={entry?.taskId ?? initialTask?.id ?? ""}
            className="field"
          >
            <option value="">Aucune</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
                {task.place && ` (${task.place})`}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Récit" hint="facultatif">
        <textarea
          name="body"
          rows={6}
          maxLength={8000}
          defaultValue={entry?.body}
          className="field"
        />
      </Field>

      <fieldset>
        <legend className="mb-2 font-semibold">
          Photos{" "}
          <span className="font-normal text-muted">
            ({total} sur {MAX_PHOTOS})
          </span>
        </legend>
        {total > 0 && (
          <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {saved.map((photo) => (
              <Thumbnail
                key={photo.id}
                src={`/photos/${photo.id}`}
                onRemove={() => {
                  setSaved((photos) => photos.filter((p) => p !== photo));
                  setRemoved((ids) => [...ids, photo.id]);
                }}
              />
            ))}
            {added.map((photo) => (
              <Thumbnail
                key={photo.url}
                src={photo.url}
                onRemove={() => {
                  URL.revokeObjectURL(photo.url);
                  setAdded((photos) => photos.filter((p) => p !== photo));
                }}
              />
            ))}
          </ul>
        )}
        {total < MAX_PHOTOS && (
          <label className="btn-quiet cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-leaf">
            Ajouter des photos
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={progress !== null}
              className="sr-only"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                event.target.value = "";
                void pick(files);
              }}
            />
          </label>
        )}
      </fieldset>

      <FormError message={error} />
      <div>
        <button className="btn-primary" disabled={progress !== null}>
          {progress ?? "Enregistrer"}
        </button>
      </div>
    </form>
  );
}

function Thumbnail({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <li className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element -- private or local image */}
      <img
        src={src}
        alt=""
        className="aspect-square w-full rounded-lg object-cover"
      />
      <button
        type="button"
        aria-label="Retirer cette photo"
        onClick={onRemove}
        className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-black/65 text-lg text-white hover:bg-black"
      >
        ×
      </button>
    </li>
  );
}
