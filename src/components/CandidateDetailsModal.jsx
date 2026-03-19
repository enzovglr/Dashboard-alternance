import { useEffect } from "react";
import {
  CalendarDays,
  ExternalLink,
  Mail,
  MapPin,
  NotebookText,
  Pencil,
  UserRound,
  X,
} from "lucide-react";
import { formatDate } from "../utils/dateUtils";
import { getStatusClasses } from "../utils/statusConfig";

function renderValue(value) {
  return value ? value : "-";
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-slate-900/5 p-2 text-slate-500 dark:bg-white/5 dark:text-slate-300">
          <Icon size={16} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function CandidateDetailsModal({ candidate, onClose, onEdit }) {
  useEffect(() => {
    if (!candidate) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [candidate, onClose]);

  if (!candidate) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm sm:p-6">
      <div className="panel w-full max-w-4xl animate-fade-up overflow-hidden">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-400">
              Fiche detail
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
              {candidate.company}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {candidate.role}
            </p>
            <div className="mt-4">
              <span className={`badge-base ${getStatusClasses(candidate.status)}`}>
                {candidate.status}
              </span>
            </div>
          </div>

          <button type="button" className="ghost-button shrink-0" onClick={onClose}>
            <X size={18} />
            Fermer
          </button>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2">
          <InfoRow icon={MapPin} label="Ville" value={renderValue(candidate.location)} />
          <InfoRow
            icon={CalendarDays}
            label="Date candidature"
            value={renderValue(formatDate(candidate.appliedDate))}
          />
          <InfoRow icon={UserRound} label="Contact" value={renderValue(candidate.contact)} />
          <InfoRow icon={Mail} label="Email" value={renderValue(candidate.email)} />
          <InfoRow
            icon={CalendarDays}
            label="Relance 1"
            value={renderValue(formatDate(candidate.followUpDate1))}
          />
          <InfoRow
            icon={CalendarDays}
            label="Relance 2"
            value={renderValue(formatDate(candidate.followUpDate2))}
          />
          <InfoRow icon={NotebookText} label="Source" value={renderValue(candidate.source)} />
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Lien annonce
            </p>
            {candidate.jobLink ? (
              <a
                href={candidate.jobLink}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-sky-400 hover:text-sky-300"
              >
                <ExternalLink size={16} />
                Ouvrir l'annonce
              </a>
            ) : (
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">-</p>
            )}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 md:col-span-2 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Reponse
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
              {renderValue(candidate.response)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 md:col-span-2 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Notes
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-200">
              {renderValue(candidate.notes)}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:justify-end dark:border-slate-800">
          <button type="button" className="soft-button" onClick={onClose}>
            Fermer
          </button>
          <button type="button" className="primary-button" onClick={() => onEdit(candidate)}>
            <Pencil size={18} />
            Modifier la candidature
          </button>
        </div>
      </div>
    </div>
  );
}
