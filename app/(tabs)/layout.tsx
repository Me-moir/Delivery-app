"use client";

import { useEffect, type ReactNode } from "react";
import DockNav from "../components/DockNav";

export default function TabsLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    const preloadMap = async () => {
      const alreadyPreloaded = sessionStorage.getItem("map_preloaded_v1") === "1";
      if (alreadyPreloaded) return;

      const leafletPromise = import("leaflet");
      const tileSamples = [
        "https://a.basemaps.cartocdn.com/light_all/16/54642/35792.png",
        "https://b.basemaps.cartocdn.com/light_all/16/54643/35792.png",
        "https://c.basemaps.cartocdn.com/light_all/16/54642/35793.png",
      ];

      const warmTile = (url: string) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        });

      void Promise.all([leafletPromise, ...tileSamples.map(warmTile)]).finally(() => {
        sessionStorage.setItem("map_preloaded_v1", "1");
      });
    };

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(() => {
        void preloadMap();
      });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(() => {
      void preloadMap();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "var(--font-barlow), sans-serif" }}>
      <div
        style={{
          minHeight: "100vh",
          background: "#F5F5F5",
          maxWidth: 430,
          width: "100%",
          margin: "0 auto",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <main style={{ minHeight: "100vh", paddingBottom: 92 }}>{children}</main>
        <DockNav />
      </div>
    </div>
  );
}
