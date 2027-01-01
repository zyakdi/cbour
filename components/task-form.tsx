"use client";

import { useActionState } from "react";
import { Field, FormError, SubmitButton } from "@/components/form-parts";
import type { FormState, Pin } from "@/lib/form";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  STATUSES,
  STATUS_LABEL,
} from "@/lib/labels";
import type { Task } from "@/lib/queries";

export function TaskForm({
  action,
  people,
  task,
  pin,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  people: { id: number; name: string }[];
  task?: Task;
  pin?: Pin | null;
}) {
  const [state, submit] = useActionState(action, {});

  return (
    <form action={submit} className="flex flex-col gap-5">
      {pin && (
        <>
          <input type="hidden" name="pinX" value={pin.x} />
          <input type="hidden" name="pinY" value={pin.y} />
          <input type="hidden" name="pinZ" value={pin.z} />
        </>
      )}
      <Field label="Titre">
        <input
          name="title"
          required
          maxLength={160}
          defaultValue={task?.title}
          className="field"
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Type">
          <select
            name="category"
            defaultValue={task?.category ?? "works"}
            className="field"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABEL[category]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Avancement">
          <select
            name="status"
            defaultValue={task?.status ?? "todo"}
            className="field"
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Qui s'en occupe">
          <select
            name="assigneeId"
            defaultValue={task?.assigneeId ?? ""}
            className="field"
          >
            <option value="">Personne pour l&apos;instant</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Endroit" hint="facultatif">
          <input
            name="place"
            maxLength={80}
            defaultValue={task?.place}
            className="field"
          />
        </Field>
      </div>
      <Field label="Détails" hint="facultatif">
        <textarea
          name="notes"
          rows={5}
          maxLength={4000}
          defaultValue={task?.notes}
          className="field"
        />
      </Field>
      <FormError message={state.error} />
      <div>
        <SubmitButton pendingLabel="Enregistrement…">
          {task ? "Enregistrer" : "Ajouter la tâche"}
        </SubmitButton>
      </div>
    </form>
  );
}
