"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import TabPageScaffold from "../../components/TabPageScaffold";

type ParcelPin = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  parcels: number;
  ownerName: string;
  contactNumber: string;
  address: string;
  parcelType: string;
};

const USER_LOCATION = { lat: 14.60837, lng: 120.99187, label: "Current Location" };
const METRO_MANILA_SQUARE_BOUNDS: [[number, number], [number, number]] = [
  [14.42, 120.88],
  [14.82, 121.28],
];

const PARCEL_PINS: ParcelPin[] = [
  { id: "p1", label: "UST Gate 2", lat: 14.6112, lng: 120.9903, parcels: 3, ownerName: "Miguel Santos", contactNumber: "0917 120 4410", address: "Gate 2, University of Santo Tomas, Sampaloc, Manila", parcelType: "Documents" },
  { id: "p2", label: "España Corner P.Noval", lat: 14.6101, lng: 120.9934, parcels: 5, ownerName: "Angela Cruz", contactNumber: "0917 335 9004", address: "España Blvd corner P. Noval St, Sampaloc, Manila", parcelType: "Small Electronics" },
  { id: "p3", label: "Lacson Avenue Stop", lat: 14.61279, lng: 120.989, parcels: 2, ownerName: "Rafael Lim", contactNumber: "0922 441 6613", address: "Lacson Ave near Dapitan junction, Sampaloc, Manila", parcelType: "Food Package" },
  { id: "p4", label: "Dapitan Delivery Spot", lat: 14.6142, lng: 120.9879, parcels: 4, ownerName: "Camille Reyes", contactNumber: "0998 552 7120", address: "Dapitan St, near Vicente Cruz, Sampaloc, Manila", parcelType: "Clothing" },
  { id: "p5", label: "Sampaloc Station", lat: 14.6068, lng: 120.9946, parcels: 1, ownerName: "Noel Ventura", contactNumber: "0935 710 2041", address: "Sampaloc terminal area, Manila", parcelType: "Personal Item" },
];

const SELECTED_PARCELS_STORAGE_KEY = "selected_parcels_v1";
const FUEL_SETTINGS_STORAGE_KEY = "map_fuel_settings_v1";

function readSavedFuelSettings(): { fuelPricePerLiter: string; kmPerLiter: string } {
  if (typeof window === "undefined") {
    return { fuelPricePerLiter: "65", kmPerLiter: "35" };
  }

  const raw = window.localStorage.getItem(FUEL_SETTINGS_STORAGE_KEY);
  if (!raw) return { fuelPricePerLiter: "65", kmPerLiter: "35" };

  try {
    const parsed = JSON.parse(raw) as { fuelPricePerLiter?: string; kmPerLiter?: string };
    return {
      fuelPricePerLiter: typeof parsed.fuelPricePerLiter === "string" ? parsed.fuelPricePerLiter : "65",
      kmPerLiter: typeof parsed.kmPerLiter === "string" ? parsed.kmPerLiter : "35",
    };
  } catch {
    return { fuelPricePerLiter: "65", kmPerLiter: "35" };
  }
}

const FALLBACK_ROUTE_POINTS: [number, number][] = [
  [USER_LOCATION.lat, USER_LOCATION.lng],
  [14.60925, 120.99125],
  [14.6101, 120.99065],
  [14.6112, 120.9899],
  [14.61279, 120.989],
];

type ParcelPriorityState = "normal" | "active" | "next";

function getParcelPriorityState(stopOrder?: number): ParcelPriorityState {
  if (stopOrder === 1) return "active";
  if (stopOrder === 2) return "next";
  return "normal";
}

function createParcelIconHtml(parcelCount: number, selected: boolean, priority: ParcelPriorityState = "normal"): string {
  const ring = priority === "active" ? "#fde047" : priority === "next" ? "#93c5fd" : selected ? "#ba1440" : "#ffffff";
  const glow = priority === "active" ? "rgba(253,224,71,0.55)" : priority === "next" ? "rgba(147,197,253,0.5)" : selected ? "rgba(186,20,64,0.5)" : "rgba(0,0,0,0.25)";
  const priorityBadge =
    priority === "active"
      ? `<div style="position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);height:16px;padding:0 6px;border-radius:999px;background:#fde047;color:#3f2a00;font-size:9px;font-weight:900;line-height:16px;letter-spacing:.03em;">NOW</div>`
      : priority === "next"
        ? `<div style="position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);height:16px;padding:0 6px;border-radius:999px;background:#93c5fd;color:#0f172a;font-size:9px;font-weight:900;line-height:16px;letter-spacing:.03em;">NEXT</div>`
        : "";
  return `<div style="position:relative;display:flex;align-items:center;justify-content:center;">
    <div style="
      width:34px;height:34px;border-radius:10px;
      background:linear-gradient(145deg,#7c0f2c,#ba1440);
      border:2px solid ${ring};
      box-shadow:0 6px 14px ${glow};
      display:flex;align-items:center;justify-content:center;
      transform:perspective(90px) rotateX(10deg);
      color:#ffffff;font-size:16px;
    ">
      <i class=\"bi bi-box\"></i>
    </div>
    <div style="
      position:absolute;top:-7px;right:-8px;
      min-width:20px;height:20px;padding:0 5px;
      border-radius:999px;background:#ef4444;color:#fff;
      font-weight:800;font-size:11px;line-height:20px;text-align:center;
      border:2px solid #fff;
    ">${parcelCount}</div>
    ${priorityBadge}
  </div>`;
}

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMapLike | null>(null);
  const routeLineRef = useRef<LeafletPolylineLike | null>(null);
  const alternativeRouteRefs = useRef<LeafletPolylineLike[]>([]);
  const riderMarkerRef = useRef<LeafletMarkerLike | null>(null);
  const dropoffMarkerRef = useRef<LeafletMarkerLike | null>(null);
  const parcelMarkerRefs = useRef<Record<string, LeafletMarkerLike>>({});
  const leafletRef = useRef<LeafletStatic | null>(null);
  const selectedStopIdsRef = useRef<string[]>([]);
  const plannedStopOrderByIdRef = useRef<Record<string, number>>({});
  const mapResizeTimeoutRef = useRef<number | null>(null);
  const markerBootstrapTimeoutRef = useRef<number | null>(null);

  const [selectedStopIds, setSelectedStopIds] = useState<string[]>([]);
  const [routePoints, setRoutePoints] = useState<[number, number][]>([]);
  const [riderProgress, setRiderProgress] = useState(0);
  const [isMapBooting, setIsMapBooting] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isSummaryMinimized, setIsSummaryMinimized] = useState(false);
  const [alternativeRoutes, setAlternativeRoutes] = useState<AlternativeRouteSummary[]>([]);
  const [plannedStops, setPlannedStops] = useState<ParcelPin[]>([]);
  const [fuelPricePerLiter, setFuelPricePerLiter] = useState(() => readSavedFuelSettings().fuelPricePerLiter);
  const [kmPerLiter, setKmPerLiter] = useState(() => readSavedFuelSettings().kmPerLiter);
  const [fuelSavedAt, setFuelSavedAt] = useState<string | null>(null);

  const selectedStops = useMemo(
    () => selectedStopIds.map((id) => PARCEL_PINS.find((pin) => pin.id === id)).filter((p): p is ParcelPin => Boolean(p)),
    [selectedStopIds]
  );
  const totalSelectedParcels = useMemo(() => selectedStops.reduce((sum, stop) => sum + stop.parcels, 0), [selectedStops]);
  const plannedStopOrderById = useMemo(
    () =>
      plannedStops.reduce<Record<string, number>>((acc, stop, index) => {
        acc[stop.id] = index + 1;
        return acc;
      }, {}),
    [plannedStops]
  );
  const activeDropoff = plannedStops.length > 0 ? plannedStops[plannedStops.length - 1] : null;

  useEffect(() => {
    selectedStopIdsRef.current = selectedStopIds;
  }, [selectedStopIds]);

  useEffect(() => {
    plannedStopOrderByIdRef.current = plannedStopOrderById;
  }, [plannedStopOrderById]);

  useEffect(() => {
    const payload = plannedStops.map((stop, index) => ({ ...stop, stopOrder: index + 1 }));
    window.localStorage.setItem(SELECTED_PARCELS_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event("selected-parcels-updated"));
  }, [plannedStops]);

  useEffect(() => {
    if (mapInstanceRef.current || !mapRef.current) return;

    let isActive = true;
    let teardownListeners: (() => void) | null = null;
    setMapError(null);
    setIsMapBooting(true);

    void (async () => {
      try {
        const L = (await import("leaflet")) as unknown as LeafletStatic;
        if (!isActive || !mapRef.current) return;
        leafletRef.current = L;

        const map = L.map(mapRef.current, {
          center: [USER_LOCATION.lat, USER_LOCATION.lng],
          zoom: 15,
          zoomControl: false,
          attributionControl: false,
          maxBounds: METRO_MANILA_SQUARE_BOUNDS,
          maxBoundsViscosity: 1,
        });

        const refreshMapSize = () => {
          if (!isActive || !mapInstanceRef.current) return;
          map.invalidateSize();
          if (mapResizeTimeoutRef.current !== null) {
            window.clearTimeout(mapResizeTimeoutRef.current);
          }
          mapResizeTimeoutRef.current = window.setTimeout(() => {
            if (!isActive || !mapInstanceRef.current) return;
            map.invalidateSize();
          }, 120);
        };
        refreshMapSize();

        mapInstanceRef.current = map;
        setIsMapBooting(false);

        const primaryTiles = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png", {
          maxZoom: 19,
        });
        primaryTiles.addTo(map);

        // Keep dark styling but restore readable road/place labels above it.
        const roadLabelTiles = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png", {
          maxZoom: 19,
          opacity: 0.95,
        });
        roadLabelTiles.addTo(map);

        const pickupIcon = L.divIcon({
          html: `<div style=\"width:14px;height:14px;border-radius:50%;background:#fda4af;border:3px solid #fff;box-shadow:0 0 0 3px rgba(190,24,93,0.38);\"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
          className: "",
        });

        const dropoffIcon = L.divIcon({
          html: `<div style=\"width:16px;height:16px;border-radius:3px;background:#ba1440;border:3px solid #fff;box-shadow:0 0 0 3px rgba(186,20,64,0.35);transform:rotate(45deg);\"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
          className: "",
        });

        const riderIcon = L.divIcon({
          html: `<div style=\"width:22px;height:22px;border-radius:50%;background:#ba1440;border:3px solid #fff;box-shadow:0 0 0 5px rgba(186,20,64,0.3);display:flex;align-items:center;justify-content:center;font-size:11px;\"><i class=\"bi bi-scooter\"></i></div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          className: "",
        });

        L.marker([USER_LOCATION.lat, USER_LOCATION.lng], { icon: pickupIcon }).addTo(map);
        dropoffMarkerRef.current = L.marker([USER_LOCATION.lat, USER_LOCATION.lng], { icon: dropoffIcon }).addTo(map);
        riderMarkerRef.current = L.marker([USER_LOCATION.lat, USER_LOCATION.lng], { icon: riderIcon }).addTo(map);

        markerBootstrapTimeoutRef.current = window.setTimeout(() => {
          if (!isActive || !mapInstanceRef.current) return;
          for (const pin of PARCEL_PINS) {
            const parcelIcon = L.divIcon({
              html: createParcelIconHtml(pin.parcels, false, getParcelPriorityState(plannedStopOrderByIdRef.current[pin.id])),
              iconSize: [34, 34],
              iconAnchor: [17, 17],
              className: "",
            });

            const marker = L.marker([pin.lat, pin.lng], { icon: parcelIcon }).addTo(map);
            marker.bindPopup(buildParcelPopupHtml(pin, false, plannedStopOrderByIdRef.current[pin.id]));
            marker.on("popupopen", () => {
              const checkbox = document.getElementById(`take-parcel-${pin.id}`) as HTMLInputElement | null;
              if (!checkbox) return;
              checkbox.checked = selectedStopIdsRef.current.includes(pin.id);
              checkbox.onchange = () => {
                setSelectedStopIds((prev) => {
                  if (checkbox.checked) return prev.includes(pin.id) ? prev : [...prev, pin.id];
                  return prev.filter((id) => id !== pin.id);
                });
              };
            });
            parcelMarkerRefs.current[pin.id] = marker;
          }
        }, 0);

        const handleResize = () => {
          if (!isActive || !mapInstanceRef.current) return;
          map.invalidateSize();
        };
        window.addEventListener("resize", handleResize);
        teardownListeners = () => window.removeEventListener("resize", handleResize);
      } catch {
        if (!isActive) return;
        setIsMapBooting(false);
        setMapError("Map failed to initialize. Please reload.");
      }
    })();

    return () => {
      isActive = false;
      teardownListeners?.();
      if (mapResizeTimeoutRef.current !== null) {
        window.clearTimeout(mapResizeTimeoutRef.current);
        mapResizeTimeoutRef.current = null;
      }
      if (markerBootstrapTimeoutRef.current !== null) {
        window.clearTimeout(markerBootstrapTimeoutRef.current);
        markerBootstrapTimeoutRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    if (!L) return;

    for (const pin of PARCEL_PINS) {
      const marker = parcelMarkerRefs.current[pin.id];
      if (!marker) continue;
      const isSelected = selectedStopIds.includes(pin.id);
      marker.setIcon(
        L.divIcon({
          html: createParcelIconHtml(pin.parcels, isSelected, getParcelPriorityState(plannedStopOrderById[pin.id])),
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          className: "",
        })
      );
      marker.bindPopup(buildParcelPopupHtml(pin, isSelected, plannedStopOrderById[pin.id]));
    }
  }, [selectedStopIds, plannedStopOrderById]);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (selectedStops.length === 0) {
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
      for (const altRoute of alternativeRouteRefs.current) altRoute.remove();
      alternativeRouteRefs.current = [];
      window.setTimeout(() => {
        setAlternativeRoutes([]);
        setPlannedStops([]);
        setRoutePoints([]);
        setRiderProgress(0);
      }, 0);
      riderMarkerRef.current?.setLatLng([USER_LOCATION.lat, USER_LOCATION.lng]);
      dropoffMarkerRef.current?.setLatLng([USER_LOCATION.lat, USER_LOCATION.lng]);
      return;
    }

    const abortController = new AbortController();
    void recalcAndDrawRoute(
      USER_LOCATION,
      selectedStops,
      L,
      map,
      abortController.signal,
      true,
      setRoutePoints,
      routeLineRef,
      dropoffMarkerRef,
      alternativeRouteRefs,
      setAlternativeRoutes,
      setPlannedStops
    );

    return () => abortController.abort();
  }, [selectedStops]);

  useEffect(() => {
    if (!riderMarkerRef.current || routePoints.length < 2) return;
    const total = routePoints.length - 1;
    setRiderProgress(total);
    riderMarkerRef.current.setLatLng(routePoints[total]);
  }, [routePoints]);

  const progress = routePoints.length > 1 ? (riderProgress / (routePoints.length - 1)) * 100 : 0;

  return (
    <TabPageScaffold title="Map" subtitle="" noContentPadding>
      <div className="relative w-full h-[calc(100vh-92px)] overflow-hidden bg-slate-100">
        <div ref={mapRef} className="map-modern absolute inset-0 z-0 h-full w-full opacity-100" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(0,0,0,0.1))]" />

        {isMapBooting && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-linear-to-b from-[#5a0c24] to-[#8e1838]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              <p className="text-xs tracking-[0.14em] uppercase text-white/90">Loading map...</p>
            </div>
          </div>
        )}

        {mapError && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/90 px-6">
            <p className="text-center text-sm text-rose-700">{mapError}</p>
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-linear-to-br from-[#4a0d20]/92 to-[#7b0f2b]/92 backdrop-blur-xl border border-red-200/20 rounded-2xl p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                <i className="bi bi-stars text-[11px] text-red-200" aria-hidden="true" />
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85">
                  AI Route Summary
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsSummaryMinimized((prev) => !prev)}
                  className="h-9 w-9 rounded-full border border-white/10 bg-white/10 text-white/80 transition-colors hover:bg-white/20"
                  aria-label={isSummaryMinimized ? "Expand summary" : "Minimize summary"}
                  title={isSummaryMinimized ? "Expand summary" : "Minimize summary"}
                >
                  <i className={`bi ${isSummaryMinimized ? "bi-arrows-angle-expand" : "bi-dash-lg"}`} aria-hidden="true" />
                </button>
              </div>
            </div>

            {!isSummaryMinimized && (
              <>
                <div className="w-full h-1 bg-white/10 rounded-full mb-4 overflow-hidden">
                  <div className="h-full bg-linear-to-r from-red-300 to-red-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-red-300/20 border border-red-200/50 flex items-center justify-center shrink-0">
                      <span className="w-2 h-2 rounded-full bg-red-200" />
                    </span>
                    <div>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest">Pickup</p>
                      <p className="text-white text-sm font-medium">{USER_LOCATION.label}</p>
                    </div>
                  </div>
                  <div className="ml-2.5 w-px h-4 bg-white/15" />
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-red-600/25 border border-red-200/50 flex items-center justify-center shrink-0">
                      <span className="w-2 h-2 rounded-sm bg-red-300 rotate-45" />
                    </span>
                    <div>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest">Drop-off</p>
                      <p className="text-white text-sm font-medium">{activeDropoff ? activeDropoff.label : "Auto route endpoint"}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10">
                  <p className="text-white/55 text-[10px] uppercase tracking-widest mb-2">Planned stop order</p>
                  {plannedStops.length === 0 ? (
                    <p className="text-white/55 text-xs">No stops selected yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {plannedStops.map((stop, index) => (
                        <div key={stop.id} className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-white/85">{index + 1}. {stop.label}</span>
                          <span className="text-red-200/95 font-mono">{stop.parcels} parcels</span>
                        </div>
                      ))}
                      <p className="pt-1 text-[11px] text-white/60">Total parcels: <span className="text-red-200 font-semibold">{totalSelectedParcels}</span></p>
                    </div>
                  )}
                </div>

                {alternativeRoutes.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-white/85 text-[11px] font-semibold uppercase tracking-[0.11em]">Alternative Routes</p>
                        <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] text-white/70">
                          AI suggestions
                        </span>
                      </div>

                      <div className="mb-3 grid grid-cols-2 gap-2">
                        <label className="text-[10px] text-white/60">
                          Fuel (₱/L)
                          <input
                            type="number"
                            inputMode="decimal"
                            min="1"
                            step="0.1"
                            value={fuelPricePerLiter}
                            onChange={(event) => setFuelPricePerLiter(event.target.value)}
                            className="mt-1 h-8 w-full rounded-md border border-white/15 bg-white/10 px-2 text-[12px] text-white outline-none placeholder:text-white/40 focus:border-red-300/70"
                          />
                        </label>
                        <label className="text-[10px] text-white/60">
                          Efficiency (km/L)
                          <input
                            type="number"
                            inputMode="decimal"
                            min="1"
                            step="0.1"
                            value={kmPerLiter}
                            onChange={(event) => setKmPerLiter(event.target.value)}
                            className="mt-1 h-8 w-full rounded-md border border-white/15 bg-white/10 px-2 text-[12px] text-white outline-none placeholder:text-white/40 focus:border-red-300/70"
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          window.localStorage.setItem(
                            FUEL_SETTINGS_STORAGE_KEY,
                            JSON.stringify({ fuelPricePerLiter, kmPerLiter })
                          );
                          setFuelSavedAt(new Date().toLocaleTimeString());
                        }}
                        className="mb-2 h-8 rounded-md border border-red-200/40 bg-red-400/20 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-red-100 hover:bg-red-400/30"
                      >
                        Save Fuel Settings
                      </button>
                      {fuelSavedAt && <p className="mb-2 text-[10px] text-white/55">Saved at {fuelSavedAt}</p>}

                      <div className="space-y-2">
                        {alternativeRoutes.map((alt) => {
                          const parsedFuelPrice = Number(fuelPricePerLiter);
                          const parsedKmPerLiter = Number(kmPerLiter);
                          const fuelCost =
                            Number.isFinite(parsedFuelPrice) &&
                            Number.isFinite(parsedKmPerLiter) &&
                            parsedFuelPrice > 0 &&
                            parsedKmPerLiter > 0
                              ? (alt.distanceKm / parsedKmPerLiter) * parsedFuelPrice
                              : null;

                          return (
                            <div key={alt.id} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2">
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <p className="text-[12px] font-semibold text-white/90">{alt.label}</p>
                                <p className="text-[11px] text-red-200/90">{alt.distanceKm.toFixed(1)} km</p>
                              </div>
                              <p className="text-[10px] text-white/65">{alt.reason}</p>
                              <p className="mt-1 text-[10px] text-white/75">
                                Est. fuel cost:{" "}
                                <span className="font-semibold text-white">
                                  {fuelCost === null ? "Set fuel values" : `₱${fuelCost.toFixed(2)}`}
                                </span>
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </TabPageScaffold>
  );
}

async function recalcAndDrawRoute(
  start: { lat: number; lng: number },
  stops: ParcelPin[],
  L: LeafletStatic,
  map: LeafletMapLike,
  signal: AbortSignal,
  isActive: boolean,
  setRoutePoints: (points: [number, number][]) => void,
  routeLineRef: React.MutableRefObject<LeafletPolylineLike | null>,
  dropoffMarkerRef: React.MutableRefObject<LeafletMarkerLike | null>,
  alternativeRouteRefs: React.MutableRefObject<LeafletPolylineLike[]>,
  setAlternativeRoutes: (routes: AlternativeRouteSummary[]) => void,
  setPlannedStops: (stops: ParcelPin[]) => void
) {
  const orderedStops = await optimizeStopsByRoadNetwork(start, stops, signal);
  const points = [start, ...orderedStops.map((s) => ({ lat: s.lat, lng: s.lng }))];
  let combined: [number, number][] = [];
  let alternatives: AlternativeRoute[] = [];

  if (points.length < 2) {
    combined = FALLBACK_ROUTE_POINTS;
  } else {
    for (let i = 0; i < points.length - 1; i += 1) {
      const segmentResult = await fetchRoadSegment(points[i], points[i + 1], signal);
      if (segmentResult.primary.length === 0) continue;
      combined = combined.length === 0 ? segmentResult.primary : [...combined, ...segmentResult.primary.slice(1)];
      if (i === 0) alternatives = segmentResult.alternatives;
    }
  }

  if (combined.length < 2) combined = FALLBACK_ROUTE_POINTS;
  if (!isActive) return;

  setPlannedStops(orderedStops);
  setRoutePoints(combined);
  if (routeLineRef.current) routeLineRef.current.remove();
  for (const altRoute of alternativeRouteRefs.current) altRoute.remove();
  alternativeRouteRefs.current = [];

  routeLineRef.current = L.polyline(combined, {
    color: "#ba1440",
    weight: 5,
    opacity: 0.9,
  }).addTo(map);

  const altLineRefs: LeafletPolylineLike[] = [];
  for (const alt of alternatives) {
    const altLine = L.polyline(alt.points, {
      color: "#fda4af",
      weight: 4,
      opacity: 0.55,
      dashArray: "10 8",
    }).addTo(map);
    altLine.bindTooltip(buildAlternativeRouteTooltipHtml(alt.label, alt.reason), { sticky: true, direction: "top", offset: [0, -10] });
    altLineRefs.push(altLine);
  }
  alternativeRouteRefs.current = altLineRefs;
  setAlternativeRoutes(alternatives.map(({ id, label, reason, distanceKm }) => ({ id, label, reason, distanceKm })));

  map.fitBounds(routeLineRef.current.getBounds(), { padding: [48, 48] });
  const end = combined[combined.length - 1];
  dropoffMarkerRef.current?.setLatLng(end);
}

async function fetchRoadSegment(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  signal: AbortSignal
): Promise<{ primary: [number, number][]; alternatives: AlternativeRoute[] }> {
  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true&alternatives=true`,
      { signal }
    );
    const data = (await response.json()) as OsrmResponse;
    const routes = data.routes ?? [];
    if (routes.length === 0) return { primary: [], alternatives: [] };

    const primaryCoords = routes[0].geometry?.coordinates ?? [];
    const primary = primaryCoords.length >= 2 ? primaryCoords.map(([lng, lat]) => [lat, lng] as [number, number]) : [];

    const alternatives = routes
      .slice(1, 4)
      .map((route, index) => {
        const coords = route.geometry?.coordinates ?? [];
        const points = coords.map(([lng, lat]) => [lat, lng] as [number, number]);
        const extraMinutes = Math.max(0, Math.round(((route.duration ?? 0) - (routes[0].duration ?? 0)) / 60));
        const distanceKm = (route.distance ?? 0) / 1000;
        const reason =
          extraMinutes <= 1
            ? `Similar ETA, ${distanceKm.toFixed(1)} km, recommended as a viable backup.`
            : `${extraMinutes} min longer, ${distanceKm.toFixed(1)} km, recommended if primary road is congested.`;

        return { id: `alt-${index + 1}`, label: `Alt ${index + 1}`, points, reason, distanceKm };
      })
      .filter((route) => route.points.length >= 2);

    return { primary, alternatives };
  } catch {
    return {
      primary: [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      alternatives: [],
    };
  }
}

function buildParcelPopupHtml(pin: ParcelPin, isChecked: boolean, stopOrder?: number): string {
  const statusChip =
    stopOrder === 1
      ? `<div style="display:inline-flex;align-items:center;gap:5px;background:#fde047;color:#3f2a00;border-radius:999px;padding:3px 8px;font-size:10px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;margin-bottom:8px;"><i class="bi bi-broadcast-pin"></i> Active</div>`
      : stopOrder === 2
        ? `<div style="display:inline-flex;align-items:center;gap:5px;background:#bfdbfe;color:#172554;border-radius:999px;padding:3px 8px;font-size:10px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;margin-bottom:8px;"><i class="bi bi-arrow-right-circle"></i> Next</div>`
        : "";
  return `<div style="min-width:228px;max-width:248px;background:#fff;border:1px solid #fecdd3;border-radius:14px;padding:10px 12px;color:#3f1020;box-shadow:0 12px 26px rgba(63,16,32,0.14);font-size:12px;line-height:1.45;">
    <div style="font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#be123c;margin-bottom:4px;">Parcel Stop</div>
    <div style="font-size:13px;font-weight:700;color:#4a0d20;line-height:1.25;margin-bottom:6px;">${pin.label}</div>
    ${statusChip}
    ${
      typeof stopOrder === "number"
        ? `<div style="display:inline-flex;align-items:center;gap:6px;background:#be123c;color:#fff;border-radius:999px;padding:3px 8px;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px;">Stop #${stopOrder}</div>`
        : ""
    }
    <div style="display:flex;align-items:center;justify-content:space-between;border:1px solid #ffe4e6;border-radius:10px;padding:6px 8px;background:#fff7f8;margin-bottom:8px;">
      <span style="color:#881337;font-size:11px;">Parcels</span>
      <span style="color:#be123c;font-size:12px;font-weight:800;">${pin.parcels}</span>
    </div>
    <label style="display:flex;align-items:center;gap:8px;cursor:pointer;background:#fff1f2;border:1px solid #fecdd3;border-radius:10px;padding:7px 8px;">
      <input id="take-parcel-${pin.id}" type="checkbox" ${isChecked ? "checked" : ""} style="width:14px;height:14px;accent-color:#be123c;" />
      <span style="font-size:11px;font-weight:700;color:#7f1d1d;">Take parcel</span>
    </label>
  </div>`;
}

function buildAlternativeRouteTooltipHtml(label: string, reason: string): string {
  return `<div style="max-width:250px;background:#fff;border:1px solid #fecdd3;border-radius:12px;padding:8px 10px;color:#4a0d20;box-shadow:0 10px 22px rgba(63,16,32,0.16);font-size:11px;line-height:1.4;">
    <div style="font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#be123c;margin-bottom:3px;">${label}</div>
    <div style="color:#6b1d36;">${reason}</div>
  </div>`;
}

async function optimizeStopsByRoadNetwork(
  start: { lat: number; lng: number },
  stops: ParcelPin[],
  signal: AbortSignal
): Promise<ParcelPin[]> {
  if (stops.length <= 1) return stops;

  try {
    const coords = [{ lat: start.lat, lng: start.lng }, ...stops.map((stop) => ({ lat: stop.lat, lng: stop.lng }))];
    const coordPath = coords.map((point) => `${point.lng},${point.lat}`).join(";");
    const response = await fetch(`https://router.project-osrm.org/table/v1/driving/${coordPath}?annotations=duration`, { signal });
    const data = (await response.json()) as OsrmTableResponse;
    const durations = data.durations;
    if (!durations || durations.length !== coords.length) return stops;

    const remaining = new Set<number>(stops.map((_, index) => index + 1));
    const orderedIndices: number[] = [];
    let currentIndex = 0;

    while (remaining.size > 0) {
      let nextIndex: number | null = null;
      let bestDuration = Number.POSITIVE_INFINITY;

      for (const candidate of remaining) {
        const duration = durations[currentIndex]?.[candidate];
        if (typeof duration !== "number" || !Number.isFinite(duration)) continue;
        if (duration < bestDuration) {
          bestDuration = duration;
          nextIndex = candidate;
        }
      }

      if (nextIndex === null) return stops;
      orderedIndices.push(nextIndex);
      remaining.delete(nextIndex);
      currentIndex = nextIndex;
    }

    return orderedIndices.map((index) => stops[index - 1]);
  } catch {
    return stops;
  }
}

interface AlternativeRoute {
  id: string;
  label: string;
  points: [number, number][];
  reason: string;
  distanceKm: number;
}

interface AlternativeRouteSummary {
  id: string;
  label: string;
  reason: string;
  distanceKm: number;
}

interface OsrmResponse {
  routes?: Array<{
    duration?: number;
    distance?: number;
    geometry?: { coordinates: Array<[number, number]> };
  }>;
}

interface OsrmTableResponse {
  durations?: Array<Array<number | null>>;
}

interface LeafletMapLike {
  fitBounds: (bounds: unknown, options: { padding: [number, number] }) => void;
  invalidateSize: () => void;
  remove: () => void;
  on: (event: "click", handler: (event: { latlng: { lat: number; lng: number } }) => void) => void;
}

interface LeafletPolylineLike {
  getBounds: () => unknown;
  remove: () => void;
  bindTooltip: (html: string, options?: object) => void;
}

interface LeafletMarkerLike {
  setLatLng: (point: [number, number]) => void;
  setIcon: (icon: unknown) => void;
  bindPopup: (html: string) => LeafletMarkerLike;
  openPopup: () => void;
  on: (event: "click" | "popupopen", handler: () => void) => void;
}

interface LeafletStatic {
  map: (element: HTMLElement, options: object) => LeafletMapLike;
  tileLayer: (url: string, options: object) => {
    addTo: (map: LeafletMapLike) => void;
    on: (event: "tileerror" | "load", handler: () => void) => void;
  };
  polyline: (points: [number, number][], options: object) => { addTo: (map: LeafletMapLike) => LeafletPolylineLike };
  marker: (point: [number, number], options?: object) => { addTo: (map: LeafletMapLike) => LeafletMarkerLike };
  divIcon: (options: object) => unknown;
}
