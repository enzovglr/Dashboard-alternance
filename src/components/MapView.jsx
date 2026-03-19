import { useEffect } from "react";
import { MapPinned, Navigation, RefreshCw } from "lucide-react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";
import { formatDate, isFollowUpNeeded } from "../utils/dateUtils";
import { getStatusClasses } from "../utils/statusConfig";

const FRANCE_CENTER = [46.603354, 1.888334];

function getMarkerColor(status) {
  if (status === "Refus") {
    return "#f43f5e";
  }

  if (status === "Entretien") {
    return "#38bdf8";
  }

  if (status === "Offre" || status === "Accepté") {
    return "#22c55e";
  }

  return "#fbbf24";
}

function ResizeMapOnOpen({ isActive }) {
  const map = useMap();

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 160);

    return () => window.clearTimeout(timer);
  }, [isActive, map]);

  return null;
}

export default function MapView({ candidates, isActive, isGeocoding, onViewCandidate }) {
  const candidatesWithCoordinates = candidates.filter(
    (candidate) => candidate.coordinates?.lat && candidate.coordinates?.lng,
  );
  const candidatesWithoutCoordinates = candidates.filter(
    (candidate) => candidate.location && !candidate.coordinates,
  );

  return (
    <section className="panel-muted animate-fade-up overflow-hidden">
      <div className="border-b border-slate-800 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-300">
              <MapPinned size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Carte des candidatures</h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                Repartition geographique des candidatures sur la France avec geocodage mis en
                cache dans LocalStorage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2">
              {candidatesWithCoordinates.length} point(s)
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2">
              {candidatesWithoutCoordinates.length} ville(s) sans coordonnees
            </div>
            {isGeocoding ? (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2 text-sky-300">
                <RefreshCw size={15} className="animate-spin" />
                Geocodage en cours
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {candidatesWithCoordinates.length === 0 ? (
        <div className="px-5 py-14 text-center sm:px-6">
          <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-slate-700 bg-slate-950/40 px-6 py-10">
            <p className="text-base font-semibold text-white">Aucun point affichable sur la carte</p>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Les candidatures sans ville ou avec une ville non resolue sont ignorees. Ajoute ou
              corrige la localisation pour les faire apparaitre.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6">
          <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/60">
            <MapContainer
              center={FRANCE_CENTER}
              zoom={6}
              minZoom={5}
              zoomControl={false}
              className="h-[560px] w-full"
            >
              <ResizeMapOnOpen isActive={isActive} />
              <ZoomControl position="bottomright" />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />

              {candidatesWithCoordinates.map((candidate) => {
                const markerColor = getMarkerColor(candidate.status);
                const priority = isFollowUpNeeded(candidate) ? "Haute" : "Normale";

                return (
                  <CircleMarker
                    key={candidate.id}
                    center={[candidate.coordinates.lat, candidate.coordinates.lng]}
                    radius={10}
                    pathOptions={{
                      color: markerColor,
                      fillColor: markerColor,
                      fillOpacity: 0.88,
                      weight: 2,
                    }}
                  >
                    <Popup className="candidate-map-popup">
                      <div className="space-y-3">
                        <div>
                          <p className="text-base font-bold text-slate-950">{candidate.company}</p>
                          <p className="mt-1 text-sm text-slate-600">{candidate.role}</p>
                        </div>

                        <div className="space-y-2 text-sm text-slate-700">
                          <div className="inline-flex items-center gap-2">
                            <Navigation size={14} />
                            {candidate.location}
                          </div>
                          <div>Date : {formatDate(candidate.appliedDate)}</div>
                          <div>
                            Statut :{" "}
                            <span className={`badge-base ${getStatusClasses(candidate.status)}`}>
                              {candidate.status}
                            </span>
                          </div>
                          <div>Priorite : {priority}</div>
                        </div>

                        <button
                          type="button"
                          className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                          onClick={() => onViewCandidate(candidate)}
                        >
                          Ouvrir la fiche
                        </button>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      )}
    </section>
  );
}
