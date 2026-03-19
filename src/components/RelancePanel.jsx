import { BellRing, Clock3, Eye, PencilLine } from "lucide-react";
import { formatDate, getDaysSince } from "../utils/dateUtils";

export default function RelancePanel({
  candidates,
  onView,
  onEdit,
  onMarkFollowUp,
  followUpDelayDays,
}) {
  return (
    <section className="panel-muted animate-fade-up overflow-hidden">
      <div className="border-b border-slate-800 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-amber-500/10 p-3 text-amber-300">
              <BellRing size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Candidatures a relancer</h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                Section integree sous le tableau. Une relance est suggeree apres{" "}
                {followUpDelayDays} jours sans reponse.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2 text-sm font-medium text-slate-300">
            {candidates.length} priorite(s)
          </div>
        </div>
      </div>

      {candidates.length === 0 ? (
        <div className="px-5 py-12 text-center sm:px-6">
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-700 bg-slate-950/40 px-6 py-10">
            <p className="text-sm font-semibold text-white">Rien a relancer pour le moment</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Les candidatures urgentes apparaitront ici automatiquement sans casser le layout de la
              page.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
          {candidates.map((candidate) => (
            <article
              key={candidate.id}
              className="rounded-3xl border border-slate-800 bg-slate-950/55 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-white">{candidate.company}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-300">{candidate.role}</p>
                </div>
                <span className="badge-base bg-amber-500/15 text-amber-200">Prioritaire</span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-slate-400">
                <div className="inline-flex items-center gap-2">
                  <Clock3 size={15} className="text-slate-500" />
                  {formatDate(candidate.appliedDate)} ({getDaysSince(candidate.appliedDate)} j)
                </div>
                <div>Ville : {candidate.location || "-"}</div>
                <div>Contact : {candidate.contact || "-"}</div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className="soft-button" onClick={() => onView(candidate)}>
                  <Eye size={16} />
                  Voir
                </button>
                <button type="button" className="soft-button" onClick={() => onEdit(candidate)}>
                  <PencilLine size={16} />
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
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
