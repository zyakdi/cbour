"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingLabel,
}: {
  children: React.ReactNode;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormError({ message }: { message?: string }) {
  return (
    <p role="alert" className="font-semibold text-safety empty:hidden">
      {message}
    </p>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block font-semibold">
        {label}
        {hint && <span className="font-normal text-muted"> ({hint})</span>}
      </span>
      {children}
    </label>
  );
}

export function DeleteButton({
  action,
  question,
  children,
}: {
  action: () => Promise<void>;
  question: string;
  children: React.ReactNode;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      <button className="btn-danger">{children}</button>
    </form>
  );
}
