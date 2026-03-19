import { startTransition, useDeferredValue, useEffect, useState } from "react";
import {
  BellRing,
  BriefcaseBusiness,
  CalendarClock,
  CircleX,
  FileCheck2,
  Hourglass,
  MailOpen,
  MapPinned,
  TableProperties,
} from "lucide-react";
import Header from "./components/Header";
import StatsCards from "./components/StatsCards";
import FiltersBar from "./components/FiltersBar";
import CandidateTable from "./components/CandidateTable";
import CandidateFormModal from "./components/CandidateFormModal";
import CandidateDetailsModal from "./components/CandidateDetailsModal";
import MapView from "./components/MapView";
import RelancePanel from "./components/RelancePanel";
import { sampleCandidates } from "./data/sampleCandidates";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { exportCandidatesToCsv } from "./utils/exportCsv";
import { FOLLOW_UP_DELAY_DAYS, getDaysSince, isFollowUpNeeded } from "./utils/dateUtils";
import {
  buildGeocodeCacheKey,
  geocodeLocation,
  hasGeocodeCacheKey,
} from "./utils/geocode";
import { STATUS_OPTIONS } from "./utils/statusConfig";

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `candidate-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function cloneSampleCandidates() {
  return sampleCandidates.map((candidate) => ({ ...candidate }));
}

function getPreservedCoordinates(previousCandidate, candidateDraft) {
  if (!previousCandidate?.coordinates) {
    return undefined;
  }

  return previousCandidate.location === candidateDraft.location
    ? previousCandidate.coordinates
    : undefined;
}

export default function App() {
  const [candidates, setCandidates] = useLocalStorage(
    "alternance-candidates-v1",
    cloneSampleCandidates(),
  );
  const [theme, setTheme] = useLocalStorage("alternance-theme", "dark");
  const [activeTab, setActiveTab] = useLocalStorage("alternance-dashboard-tab", "liste");
  const [geocodeCache, setGeocodeCache] = useLocalStorage("alternance-geocode-cache-v1", {});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [sortByDate, setSortByDate] = useState("desc");
  const [showRelanceOnly, setShowRelanceOnly] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [detailCandidate, setDetailCandidate] = useState(null);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const deferredSearch = useDeferredValue(searchTerm);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const cachedCoordinateUpdates = {};

    for (const candidate of candidates) {
      if (!candidate.location || candidate.coordinates?.lat || !candidate.id) {
        continue;
      }

      const cacheKey = buildGeocodeCacheKey(candidate.location);

      if (!cacheKey || !hasGeocodeCacheKey(geocodeCache, cacheKey) || !geocodeCache[cacheKey]) {
        continue;
      }

      cachedCoordinateUpdates[candidate.id] = geocodeCache[cacheKey];
    }

    if (!Object.keys(cachedCoordinateUpdates).length) {
      return;
    }

    startTransition(() => {
      setCandidates((currentCandidates) =>
        currentCandidates.map((candidate) =>
          cachedCoordinateUpdates[candidate.id]
            ? { ...candidate, coordinates: cachedCoordinateUpdates[candidate.id] }
            : candidate,
        ),
      );
    });
  }, [candidates, geocodeCache, setCandidates]);

  useEffect(() => {
    const candidatesToGeocode = candidates.filter((candidate) => {
      if (!candidate.location || candidate.coordinates?.lat) {
        return false;
      }

      const cacheKey = buildGeocodeCacheKey(candidate.location);
      return cacheKey && !hasGeocodeCacheKey(geocodeCache, cacheKey);
    });

    if (!candidatesToGeocode.length) {
      return undefined;
    }

    const abortController = new AbortController();
    let isCancelled = false;

    async function runGeocoding() {
      setIsGeocoding(true);
      const nextCacheEntries = {};
      const nextCoordinates = {};

      for (const candidate of candidatesToGeocode) {
        const cacheKey = buildGeocodeCacheKey(candidate.location);
        const geocodeResult = await geocodeLocation(candidate.location, abortController.signal);

        if (isCancelled || !cacheKey) {
          return;
        }

        nextCacheEntries[cacheKey] = geocodeResult;

        if (geocodeResult) {
          nextCoordinates[candidate.id] = geocodeResult;
        }
      }

      if (isCancelled) {
        return;
      }

      if (Object.keys(nextCacheEntries).length) {
        setGeocodeCache((currentCache) => ({
          ...currentCache,
          ...nextCacheEntries,
        }));
      }

      if (Object.keys(nextCoordinates).length) {
        startTransition(() => {
          setCandidates((currentCandidates) =>
            currentCandidates.map((candidate) =>
              nextCoordinates[candidate.id]
                ? { ...candidate, coordinates: nextCoordinates[candidate.id] }
                : candidate,
            ),
          );
        });
      }

      setIsGeocoding(false);
    }

    runGeocoding().finally(() => {
      if (!isCancelled) {
        setIsGeocoding(false);
      }
    });

    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [candidates, geocodeCache, setCandidates, setGeocodeCache]);

  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const followUpCandidates = [...candidates]
    .filter((candidate) => isFollowUpNeeded(candidate))
    .sort((left, right) => getDaysSince(right.appliedDate) - getDaysSince(left.appliedDate));

  const filteredCandidates = [...candidates]
    .filter((candidate) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          candidate.company,
          candidate.role,
          candidate.contact,
          candidate.location,
          candidate.source,
          candidate.response,
          candidate.notes,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ? true : candidate.status === statusFilter;
      const matchesCity = cityFilter === "all" ? true : candidate.location === cityFilter;
      const matchesFollowUp = showRelanceOnly ? isFollowUpNeeded(candidate) : true;

      return matchesSearch && matchesStatus && matchesCity && matchesFollowUp;
    })
    .sort((left, right) => {
      const leftDate = new Date(`${left.appliedDate}T12:00:00`).getTime();
      const rightDate = new Date(`${right.appliedDate}T12:00:00`).getTime();
      return sortByDate === "asc" ? leftDate - rightDate : rightDate - leftDate;
    });

  const cities = [...new Set(candidates.map((candidate) => candidate.location).filter(Boolean))].sort(
    (left, right) => left.localeCompare(right, "fr"),
  );

  const stats = [
    {
      title: "Total candidatures",
      value: candidates.length,
      accent: "from-sky-500/15 to-cyan-500/5",
      icon: BriefcaseBusiness,
    },
    {
      title: "En attente",
      value: candidates.filter((candidate) => candidate.status === "En attente").length,
      accent: "from-amber-500/15 to-orange-500/5",
      icon: Hourglass,
    },
    {
      title: "Reponses recues",
      value: candidates.filter((candidate) =>
        ["Refus", "Entretien", "Offre", "Accepté", "Abandonné"].includes(candidate.status),
      ).length,
      accent: "from-violet-500/15 to-fuchsia-500/5",
      icon: MailOpen,
    },
    {
      title: "Refus",
      value: candidates.filter((candidate) => candidate.status === "Refus").length,
      accent: "from-rose-500/15 to-red-500/5",
      icon: CircleX,
    },
    {
      title: "Entretiens",
      value: candidates.filter((candidate) => candidate.status === "Entretien").length,
      accent: "from-emerald-500/15 to-green-500/5",
      icon: CalendarClock,
    },
    {
      title: "Offres",
      value: candidates.filter((candidate) => candidate.status === "Offre").length,
      accent: "from-indigo-500/15 to-sky-500/5",
      icon: FileCheck2,
    },
    {
      title: "Relances a faire",
      value: followUpCandidates.length,
      accent:
        "from-slate-100/10 to-sky-400/10 dark:from-slate-100/10 dark:to-sky-400/10",
      icon: BellRing,
    },
  ];

  const tabs = [
    {
      id: "liste",
      label: "Liste",
      icon: TableProperties,
    },
    {
      id: "carte",
      label: "Carte",
      icon: MapPinned,
    },
  ];

  function handleCreateCandidate() {
    setEditingCandidate(null);
    setIsModalOpen(true);
  }

  function handleViewCandidate(candidate) {
    setDetailCandidate(candidate);
  }

  function handleEditCandidate(candidate) {
    setDetailCandidate(null);
    setEditingCandidate(candidate);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setEditingCandidate(null);
    setIsModalOpen(false);
  }

  function handleCloseDetails() {
    setDetailCandidate(null);
  }

  function handleSaveCandidate(candidateDraft) {
    if (editingCandidate) {
      setCandidates((currentCandidates) =>
        currentCandidates.map((candidate) =>
          candidate.id === editingCandidate.id
            ? {
                ...candidate,
                ...candidateDraft,
                id: editingCandidate.id,
                coordinates: getPreservedCoordinates(candidate, candidateDraft),
              }
            : candidate,
        ),
      );
    } else {
      setCandidates((currentCandidates) => [
        { ...candidateDraft, id: generateId(), coordinates: undefined },
        ...currentCandidates,
      ]);
    }

    handleCloseModal();
  }

  function handleDeleteCandidate(candidateId) {
    const shouldDelete = window.confirm(
      "Supprimer cette candidature ? Cette action est irreversible.",
    );

    if (!shouldDelete) {
      return;
    }

    setDetailCandidate((currentDetail) =>
      currentDetail?.id === candidateId ? null : currentDetail,
    );
    setCandidates((currentCandidates) =>
      currentCandidates.filter((candidate) => candidate.id !== candidateId),
    );
  }

  function handleMarkForFollowUp(candidateId) {
    setCandidates((currentCandidates) =>
      currentCandidates.map((candidate) =>
        candidate.id === candidateId ? { ...candidate, status: "Relance à faire" } : candidate,
      ),
    );
  }

  function handleExportCsv() {
    exportCandidatesToCsv(candidates);
  }

  function handleResetDemoData() {
    const shouldReset = window.confirm(
      "Reinitialiser les donnees avec les candidatures de demonstration ?",
    );

    if (!shouldReset) {
      return;
    }

    setDetailCandidate(null);
    setCandidates(cloneSampleCandidates());
    setGeocodeCache({});
    setSearchTerm("");
    setStatusFilter("all");
    setCityFilter("all");
    setSortByDate("desc");
    setShowRelanceOnly(false);
    setActiveTab("liste");
  }

  return (
    <div className="relative overflow-x-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-5 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <Header
          totalCount={candidates.length}
          onAddCandidate={handleCreateCandidate}
          onExportCsv={handleExportCsv}
          onResetDemoData={handleResetDemoData}
          theme={theme}
          onToggleTheme={() =>
            setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"))
          }
        />

        <StatsCards stats={stats} />

        <div className="panel-muted animate-fade-up p-2">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActiveTab = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActiveTab
                      ? "bg-slate-950 text-white shadow-lg shadow-slate-950/20 dark:bg-white dark:text-slate-950"
                      : "text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <main className="space-y-5">
          <FiltersBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            cityFilter={cityFilter}
            onCityChange={setCityFilter}
            sortByDate={sortByDate}
            onSortChange={setSortByDate}
            showRelanceOnly={showRelanceOnly}
            onToggleRelanceOnly={() => setShowRelanceOnly((currentValue) => !currentValue)}
            cities={cities}
            statuses={STATUS_OPTIONS}
          />

          {activeTab === "carte" ? (
            <MapView
              candidates={filteredCandidates}
              isActive={activeTab === "carte"}
              isGeocoding={isGeocoding}
              onViewCandidate={handleViewCandidate}
            />
          ) : (
            <>
              <CandidateTable
                candidates={filteredCandidates}
                onView={handleViewCandidate}
                onEdit={handleEditCandidate}
                onDelete={handleDeleteCandidate}
                onMarkFollowUp={handleMarkForFollowUp}
              />

              <RelancePanel
                candidates={followUpCandidates}
                onView={handleViewCandidate}
                onEdit={handleEditCandidate}
                onMarkFollowUp={handleMarkForFollowUp}
                followUpDelayDays={FOLLOW_UP_DELAY_DAYS}
              />
            </>
          )}
        </main>
      </div>

      <CandidateDetailsModal
        candidate={detailCandidate}
        onClose={handleCloseDetails}
        onEdit={handleEditCandidate}
      />

      <CandidateFormModal
        isOpen={isModalOpen}
        candidate={editingCandidate}
        onClose={handleCloseModal}
        onSave={handleSaveCandidate}
      />
    </div>
  );
}
