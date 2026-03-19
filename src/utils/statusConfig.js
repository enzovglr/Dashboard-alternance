export const STATUS_OPTIONS = [
  "En attente",
  "Relance à faire",
  "Relancé",
  "Refus",
  "Entretien",
  "Offre",
  "Accepté",
  "Abandonné",
];

const STATUS_CLASS_MAP = {
  "En attente":
    "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
  "Relance à faire":
    "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
  Relancé: "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-200",
  Refus: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
  Entretien:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
  Offre: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200",
  Accepté: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-200",
  Abandonné:
    "bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200",
};

export function getStatusClasses(status) {
  return (
    STATUS_CLASS_MAP[status] ??
    "bg-slate-100 text-slate-800 dark:bg-slate-700/60 dark:text-slate-200"
  );
}
