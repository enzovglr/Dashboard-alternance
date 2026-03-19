import { BellRing, Eye, Pencil, Trash2 } from "lucide-react";
import {
  FOLLOW_UP_DELAY_DAYS,
  formatDate,
  getDaysSince,
  isFollowUpNeeded,
} from "../utils/dateUtils";
import { getStatusClasses } from "../utils/statusConfig";

function getNextAction(candidate) {
  if (isFollowUpNeeded(candidate)) {
    return {
      label: "Relancer maintenant",
      tone: "text-amber-500 dark:text-amber-300",
    };
  }

  if (candidate.status === "Relancé") {
    return {
      label: "Attendre un retour",
      tone: "text-sky-500 dark:text-sky-300",
    };
  }

  if (candidate.status === "Entretien") {
    return {
      label: "Preparer l'entretien",
      tone: "text-emerald-500 dark:text-emerald-300",
    };
  }

  if (candidate.status === "Offre") {
    return {
      label: "Etudier l'offre",
      tone: "text-indigo-500 dark:text-indigo-300",
    };
  }

  if (candidate.status === "Accepté") {
    return {
      label: "Finaliser l'integration",
      tone: "text-green-500 dark:text-green-300",
    };
  }

  if (candidate.status === "Refus" || candidate.status === "Abandonné") {
    return {
      label: "Aucune action urgente",
      tone: "text-slate-500 dark:text-slate-400",
    };
  }

  const remainingDays = Math.max(0, FOLLOW_UP_DELAY_DAYS - getDaysSince(candidate.appliedDate));

  return {
    label: remainingDays > 0 ? `Suivi dans ${remainingDays} j` : "Surveiller",
    tone: "text-slate-500 dark:text-slate-400",
  };
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700 bg-slate-950/50 px-6 py-14 text-center">
      <div className="rounded-3xl bg-white px-4 py-3 text-sm font-semibold text-slate-950">
        Aucune candidature affichee
      </div>
      <h3 className="mt-5 text-xl font-bold text-white">
        Ajuste les filtres ou ajoute une nouvelle candidature
      </h3>
      <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
        Le tableau compact affichera les candidatures ici des qu&apos;elles correspondent aux
        filtres selectionnes.
      </p>
    </div>
  );
}

function ActionButton({ icon: Icon, title, onClick, tone = "" }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/70 text-slate-300 transition hover:-translate-y-0.5 hover:border-slate-700 hover:text-white ${tone}`}
    >
      <Icon size={16} />
    </button>
  );
}

export default function CandidateTable({
  candidates,
  onView,
  onEdit,
  onDelete,
  onMarkFollowUp,
}) {
  return (
    <section className="panel-muted animate-fade-up overflow-hidden">
      <div className="border-b border-slate-800 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Candidatures</h2>
            <p className="mt-1 text-sm text-slate-400">
              Vue compacte sans scroll horizontal, avec details dans une modale.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2 text-sm font-medium text-slate-300">
            {candidates.length} resultat(s)
          </div>
        </div>
      </div>

      {candidates.length === 0 ? (
        <div className="p-5 sm:p-6">
          <EmptyState />
        </div>
      ) : (
        <>
          <div className="hidden lg:block">
            <table className="w-full table-fixed divide-y divide-slate-800 text-left">
              <thead className="bg-slate-950/60">
                <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <th className="w-[16%] px-4 py-4 pl-6">Entreprise</th>
                  <th className="w-[26%] px-4 py-4">Poste</th>
                  <th className="w-[13%] px-4 py-4">Ville</th>
                  <th className="w-[14%] px-4 py-4">Date</th>
                  <th className="w-[13%] px-4 py-4">Statut</th>
                  <th className="w-[10%] px-4 py-4">Prochaine action</th>
                  <th className="w-[8%] px-4 py-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {candidates.map((candidate) => {
                  const nextAction = getNextAction(candidate);

                  return (
                    <tr
                      key={candidate.id}
                      className="align-top text-sm text-slate-300 transition hover:bg-slate-950/35"
                    >
                      <td className="px-4 py-4 pl-6">
                        <div className="truncate font-bold text-white">{candidate.company}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="line-clamp-2 leading-6 text-slate-200">{candidate.role}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="line-clamp-2 text-slate-400">{candidate.location || "-"}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-200">{formatDate(candidate.appliedDate)}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          il y a {getDaysSince(candidate.appliedDate)} j
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`badge-base ${getStatusClasses(candidate.status)}`}>
                          {candidate.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className={`text-sm font-semibold ${nextAction.tone}`}>
                          {nextAction.label}
                        </div>
                      </td>
                      <td className="px-4 py-4 pr-6">
                        <div className="flex justify-end gap-2">
                          <ActionButton
                            icon={Eye}
                            title="Voir la fiche"
                            onClick={() => onView(candidate)}
                          />
                          <ActionButton
                            icon={Pencil}
                            title="Modifier"
                            onClick={() => onEdit(candidate)}
                          />
                          <ActionButton
                            icon={BellRing}
                            title="Marquer a relancer"
                            onClick={() => onMarkFollowUp(candidate.id)}
                          />
                          <ActionButton
                            icon={Trash2}
                            title="Supprimer"
                            onClick={() => onDelete(candidate.id)}
                            tone="text-rose-300 hover:border-rose-500/40 hover:text-rose-200"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 p-5 sm:p-6 lg:hidden">
            {candidates.map((candidate) => {
              const nextAction = getNextAction(candidate);

              return (
                <article
                  key={candidate.id}
                  className="rounded-3xl border border-slate-800 bg-slate-950/55 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold text-white">{candidate.company}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-300">{candidate.role}</p>
                    </div>
                    <span className={`badge-base ${getStatusClasses(candidate.status)}`}>
                      {candidate.status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-400">
                    <div>Ville : {candidate.location || "-"}</div>
                    <div>Date : {formatDate(candidate.appliedDate)}</div>
                    <div className={`font-semibold ${nextAction.tone}`}>
                      Prochaine action : {nextAction.label}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" className="soft-button" onClick={() => onView(candidate)}>
                      <Eye size={16} />
                      Voir
                    </button>
                    <button type="button" className="soft-button" onClick={() => onEdit(candidate)}>
                      <Pencil size={16} />
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="soft-button"
                      onClick={() => onMarkFollowUp(candidate.id)}
                    >
                      <BellRing size={16} />
                      Relancer
                    </button>
                    <button
                      type="button"
                      className="soft-button text-rose-300"
                      onClick={() => onDelete(candidate.id)}
                    >
                      <Trash2 size={16} />
                      Supprimer
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
