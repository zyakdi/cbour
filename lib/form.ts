export type FormState = { error?: string };

export function readText(form: FormData, name: string, max: number) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function readId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? id : null;
}

export function readChoice<T extends string>(
  form: FormData,
  name: string,
  choices: readonly T[],
  fallback: T,
) {
  return choices.find((choice) => choice === form.get(name)) ?? fallback;
}

export type Pin = { x: number; y: number; z: number };

/** Accepts a point on or around the house, in metres. */
export function readPin(raw: { x?: unknown; y?: unknown; z?: unknown }) {
  const values = [raw.x, raw.y, raw.z].map((value) =>
    typeof value === "string" && value === "" ? NaN : Number(value ?? NaN),
  );
  if (!values.every((value) => Number.isFinite(value) && Math.abs(value) < 50))
    return null;
  const [x, y, z] = values;
  return { x, y, z } satisfies Pin;
}
