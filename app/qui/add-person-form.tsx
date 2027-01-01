"use client";

import { useActionState } from "react";
import { Field, FormError, SubmitButton } from "@/components/form-parts";
import { addPerson } from "@/lib/actions/session";

export function AddPersonForm({ first }: { first: boolean }) {
  const [state, action] = useActionState(addPerson, {});

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label={first ? "Ton prénom" : "Pas dans la liste ? Ton prénom"}>
        <input
          name="name"
          autoComplete="given-name"
          maxLength={40}
          required
          className="field"
        />
      </Field>
      <FormError message={state.error} />
      <SubmitButton pendingLabel="Ajout…">Continuer</SubmitButton>
    </form>
  );
}
