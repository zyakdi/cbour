"use client";

import { useActionState } from "react";
import { Field, FormError, SubmitButton } from "@/components/form-parts";
import { enter } from "@/lib/actions/session";

export function EnterForm() {
  const [state, action] = useActionState(enter, {});

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Code familial">
        <input
          name="code"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="field"
        />
      </Field>
      <FormError message={state.error} />
      <SubmitButton pendingLabel="Vérification…">Entrer</SubmitButton>
    </form>
  );
}
