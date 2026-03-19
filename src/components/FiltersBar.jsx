import { ArrowDownUp, BellRing, Search, SlidersHorizontal } from "lucide-react";

export default function FiltersBar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  cityFilter,
  onCityChange,
  sortByDate,
  onSortChange,
  showRelanceOnly,
  onToggleRelanceOnly,
  cities,
  statuses,
}) {
  return (
    <section className="panel-muted animate-fade-up p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="inline-flex rounded-2xl bg-slate-950 p-3 text-white dark:bg-slate-100 dark:text-slate-950">
          <SlidersHorizontal size={18} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Filtres et tri</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Recherche rapide, statut, ville et priorité de relance.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-5">
        <label className="xl:col-span-2">
          <span className="field-label">Recherche entreprise / poste</span>
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              className="field-input pl-11"
              placeholder="Ex: Thales, technicien test..."
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
        </label>

        <label>
          <span className="field-label">Statut</span>
          <select
            className="field-input"
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="all">Tous les statuts</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="field-label">Ville / adresse</span>
          <select
            className="field-input"
            value={cityFilter}
            onChange={(event) => onCityChange(event.target.value)}
          >
            <option value="all">Toutes les villes</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="field-label">Tri date candidature</span>
          <div className="relative">
            <ArrowDownUp
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              className="field-input pl-11"
              value={sortByDate}
              onChange={(event) => onSortChange(event.target.value)}
            >
              <option value="desc">Plus récentes d&apos;abord</option>
              <option value="asc">Plus anciennes d&apos;abord</option>
            </select>
          </div>
        </label>
      </div>

      <label className="mt-4 inline-flex w-fit cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500"
          checked={showRelanceOnly}
          onChange={onToggleRelanceOnly}
        />
        <BellRing size={16} />
        Afficher seulement les candidatures à relancer
      </label>
    </section>
  );
}
