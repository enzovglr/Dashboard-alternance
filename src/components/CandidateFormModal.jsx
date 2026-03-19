import { useEffect, useState } from "react";
import { CircleAlert, Save, X } from "lucide-react";
import { STATUS_OPTIONS } from "../utils/statusConfig";

const SOURCE_OPTIONS = ["Site", "LinkedIn", "Indeed", "Candidature spontanée", "Autre"];

function getInitialFormState(candidate) {
  return {
    company: candidate?.company ?? "",
    role: candidate?.role ?? "",
    contact: candidate?.contact ?? "",
    email: candidate?.email ?? "",
    location: candidate?.location ?? "",
    appliedDate: candidate?.appliedDate ?? new Date().toISOString().slice(0, 10),
    followUpDate1: candidate?.followUpDate1 ?? "",
    followUpDate2: candidate?.followUpDate2 ?? "",
    status: candidate?.status ?? "En attente",
    source: candidate?.source ?? "Site",
    jobLink: candidate?.jobLink ?? "",
    response: candidate?.response ?? "",
    notes: candidate?.notes ?? "",
  };
}

export default function CandidateFormModal({ isOpen, candidate, onClose, onSave }) {
  const [form, setForm] = useState(getInitialFormState(candidate));
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setForm(getInitialFormState(candidate));
    setErrorMessage("");
  }, [candidate, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function updateField(fieldName, value) {
    setForm((currentForm) => ({ ...currentForm, [fieldName]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim() || !form.location.trim() || !form.appliedDate) {
      setErrorMessage("Entreprise, poste, adresse / ville et date de candidature sont requis.");
      return;
    }

    if (form.jobLink.trim()) {
      try {
        new URL(form.jobLink);
      } catch {
        setErrorMessage("Le lien annonce doit être une URL valide.");
        return;
      }
    }

    onSave({
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      contact: form.contact.trim(),
      email: form.email.trim(),
      location: form.location.trim(),
      source: form.source.trim(),
      jobLink: form.jobLink.trim(),
      response: form.response.trim(),
      notes: form.notes.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-sm sm:p-6">
      <div className="panel w-full max-w-4xl animate-fade-up overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-600 dark:text-sky-300">
              {candidate ? "Modification" : "Nouvelle entrée"}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
              {candidate ? "Modifier une candidature" : "Ajouter une candidature"}
            </h2>
          </div>
          <button type="button" className="ghost-button" onClick={onClose}>
            <X size={18} />
            Fermer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <label>
              <span className="field-label">Entreprise</span>
              <input
                type="text"
                className="field-input"
                value={form.company}
                onChange={(event) => updateField("company", event.target.value)}
                placeholder="Ex: Thales"
              />
            </label>

            <label>
              <span className="field-label">Poste</span>
              <input
                type="text"
                className="field-input"
                value={form.role}
                onChange={(event) => updateField("role", event.target.value)}
                placeholder="Ex: Technicien de test"
              />
            </label>

            <label>
              <span className="field-label">Contact</span>
              <input
                type="text"
                className="field-input"
                value={form.contact}
                onChange={(event) => updateField("contact", event.target.value)}
                placeholder="Ex: LinkedIn, RH, Site"
              />
            </label>

            <label>
              <span className="field-label">Email</span>
              <input
                type="email"
                className="field-input"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="contact@entreprise.fr"
              />
            </label>

            <label>
              <span className="field-label">Adresse / ville</span>
              <input
                type="text"
                className="field-input"
                value={form.location}
                onChange={(event) => updateField("location", event.target.value)}
                placeholder="Ex: Rennes / Etrelles"
              />
            </label>

            <label>
              <span className="field-label">Date de candidature</span>
              <input
                type="date"
                className="field-input"
                value={form.appliedDate}
                onChange={(event) => updateField("appliedDate", event.target.value)}
              />
            </label>

            <label>
              <span className="field-label">Date de relance 1</span>
              <input
                type="date"
                className="field-input"
                value={form.followUpDate1}
                onChange={(event) => updateField("followUpDate1", event.target.value)}
              />
            </label>

            <label>
              <span className="field-label">Date de relance 2</span>
              <input
                type="date"
                className="field-input"
                value={form.followUpDate2}
                onChange={(event) => updateField("followUpDate2", event.target.value)}
              />
            </label>

            <label>
              <span className="field-label">Statut</span>
              <select
                className="field-input"
                value={form.status}
                onChange={(event) => updateField("status", event.target.value)}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="field-label">Source de candidature</span>
              <select
                className="field-input"
                value={form.source}
                onChange={(event) => updateField("source", event.target.value)}
              >
                {SOURCE_OPTIONS.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </label>

            <label className="md:col-span-2">
              <span className="field-label">Lien annonce</span>
              <input
                type="url"
                className="field-input"
                value={form.jobLink}
                onChange={(event) => updateField("jobLink", event.target.value)}
                placeholder="https://..."
              />
            </label>

            <label className="md:col-span-2">
              <span className="field-label">Réponse</span>
              <textarea
                className="field-textarea"
                value={form.response}
                onChange={(event) => updateField("response", event.target.value)}
                placeholder="Ex: retour RH, réponse automatique, refus..."
              />
            </label>

            <label className="md:col-span-2">
              <span className="field-label">Notes</span>
              <textarea
                className="field-textarea"
                value={form.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                placeholder="Informations utiles, points à préparer, relance prévue..."
              />
            </label>
          </div>

          {errorMessage ? (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
              <CircleAlert size={18} className="mt-0.5 shrink-0" />
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className="soft-button" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="primary-button">
              <Save size={18} />
              {candidate ? "Enregistrer les modifications" : "Créer la candidature"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
