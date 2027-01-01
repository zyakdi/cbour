export const STATUSES = ["todo", "doing", "done"] as const;
export type Status = (typeof STATUSES)[number];

export const CATEGORIES = ["leak", "safety", "works", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  todo: "À faire",
  doing: "En cours",
  done: "Fait",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  leak: "Fuite",
  safety: "Sécurité",
  works: "Travaux",
  other: "Autre",
};

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Formats a calendar day such as "2027-01-01". */
export function formatDay(day: string) {
  return dayFormat.format(new Date(`${day}T00:00:00Z`));
}

/** Today's calendar day at the house, as "2027-01-01". */
export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(
    new Date(),
  );
}
