"use client";

import { useEffect, useMemo, useState } from "react";
import TabPageScaffold from "../../components/TabPageScaffold";

type SelectedParcelStop = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  parcels: number;
  ownerName: string;
  contactNumber: string;
  address: string;
  parcelType: string;
  stopOrder: number;
};

type ParcelStatus = "for-delivery" | "delivered";

type ParcelItem = SelectedParcelStop & {
  parcelId: string;
  parcelIndex: number;
  trackingId: string;
};

const SELECTED_PARCELS_STORAGE_KEY = "selected_parcels_v1";

export default function ParcelsPage() {
  const [stops, setStops] = useState<SelectedParcelStop[]>([]);
  const [statusByParcelId, setStatusByParcelId] = useState<Record<string, ParcelStatus>>({});

  useEffect(() => {
    const readSelectedStops = () => {
      try {
        const raw = window.localStorage.getItem(SELECTED_PARCELS_STORAGE_KEY);
        if (!raw) {
          setStops([]);
          return;
        }
        const parsed = JSON.parse(raw) as SelectedParcelStop[];
        const ordered = [...parsed].sort((a, b) => a.stopOrder - b.stopOrder);
        setStops(ordered);
      } catch {
        setStops([]);
      }
    };

    readSelectedStops();
    window.addEventListener("storage", readSelectedStops);
    window.addEventListener("selected-parcels-updated", readSelectedStops);
    return () => {
      window.removeEventListener("storage", readSelectedStops);
      window.removeEventListener("selected-parcels-updated", readSelectedStops);
    };
  }, []);

  const totalParcels = useMemo(() => stops.reduce((sum, stop) => sum + stop.parcels, 0), [stops]);
  const parcelItems = useMemo<ParcelItem[]>(
    () =>
      stops.flatMap((stop) =>
        Array.from({ length: stop.parcels }, (_, index) => {
          const parcelIndex = index + 1;
          const trackingId = `LBC-${stop.id.toUpperCase()}-${String(parcelIndex).padStart(2, "0")}`;
          return {
            ...stop,
            parcelId: `${stop.id}-${parcelIndex}`,
            parcelIndex,
            trackingId,
          };
        })
      ),
    [stops]
  );
  const updateParcelStatus = (parcelId: string, status: ParcelStatus) => {
    setStatusByParcelId((current) => ({ ...current, [parcelId]: status }));
  };

  return (
    <TabPageScaffold title="Parcels" subtitle="Selected map stops in optimized order.">
      <div className="px-4 pb-24 pt-2">
        <div className="mb-3 rounded-2xl border border-rose-200/70 bg-linear-to-br from-white to-rose-50 p-3 shadow-sm">
          <p className="text-[10px] uppercase tracking-[0.14em] text-rose-500">Route Summary</p>
          <p className="mt-1 text-sm text-rose-900">
            {stops.length} stop{stops.length === 1 ? "" : "s"} · {totalParcels} parcel{totalParcels === 1 ? "" : "s"}
          </p>
        </div>

        {parcelItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-white p-5 text-center text-sm text-rose-700/80">
            Select parcel pins on the map to build your delivery stack.
          </div>
        ) : (
          <div className="space-y-3">
            {parcelItems.map((parcel) => {
              const status = statusByParcelId[parcel.parcelId] ?? "for-delivery";
              return (
                <section
                  key={parcel.parcelId}
                  className="rounded-2xl border border-rose-200/80 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-rose-700">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50">
                          <i className="bi bi-box-seam" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.18em] text-rose-500">Active delivery</p>
                          <p className="text-base font-semibold text-rose-700">#{parcel.trackingId}</p>
                        </div>
                      </div>
                      <div className="mt-3 text-xs text-rose-500">Receiver</div>
                      <div className="text-sm font-semibold text-rose-950">{parcel.ownerName}</div>
                      <div className="mt-2 text-xs text-rose-500">Parcel</div>
                      <div className="text-sm font-semibold text-rose-950">{parcel.parcelType}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm"
                        aria-label="Call receiver"
                      >
                        <i className="bi bi-telephone" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm"
                        aria-label="Message receiver"
                      >
                        <i className="bi bi-chat-dots" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-rose-700">{parcel.address}</div>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => updateParcelStatus(parcel.parcelId, "delivered")}
                      className={`min-w-[140px] rounded-xl border px-4 py-2 text-[12px] font-semibold tracking-[0.08em] transition ${status === "delivered" ? "border-rose-600 bg-rose-600 text-white" : "border-rose-600 bg-white text-rose-700"}`}
                    >
                      Delivered
                    </button>
                    <button
                      type="button"
                      onClick={() => updateParcelStatus(parcel.parcelId, "for-delivery")}
                      className={`min-w-[160px] rounded-xl border px-4 py-2 text-[12px] font-semibold tracking-[0.08em] transition ${status === "for-delivery" ? "border-rose-600 bg-rose-600 text-white" : "border-rose-600 bg-white text-rose-700"}`}
                    >
                      Courier
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </TabPageScaffold>
  );
}
