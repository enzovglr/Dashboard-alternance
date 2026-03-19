import { Download, MoonStar, Plus, RotateCcw, SunMedium } from "lucide-react";

export default function Header({
  totalCount,
  onAddCandidate,
  onExportCsv,
  onResetDemoData,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="panel animate-fade-up relative overflow-hidden p-6 sm:p-8">
      <div className="absolute inset-0 bg-gradient-to-br from-sky-500/8 via-transparent to-slate-950/5 dark:from-sky-400/10 dark:to-transparent" />
      <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
            Dashboard SaaS
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Dashboard Candidatures Alternance
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
            Suivi des candidatures, relances et réponses
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {totalCount} candidature(s) suivie(s)
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="soft-button" onClick={onToggleTheme}>
            {theme === "dark" ? <SunMedium size={18} /> : <MoonStar size={18} />}
            {theme === "dark" ? "Mode clair" : "Mode sombre"}
          </button>
          <button type="button" className="soft-button" onClick={onExportCsv}>
            <Download size={18} />
            Export CSV
          </button>
          <button type="button" className="soft-button" onClick={onResetDemoData}>
            <RotateCcw size={18} />
            Réinitialiser
          </button>
          <button type="button" className="primary-button" onClick={onAddCandidate}>
            <Plus size={18} />
            Ajouter une candidature
          </button>
        </div>
      </div>
    </header>
  );
}
