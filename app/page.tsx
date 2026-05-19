"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import LbcLogo from "./components/LbcLogo";

export default function LoadingScreen() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    const steps = [
      { target: 25, delay: 300 },
      { target: 55, delay: 800 },
      { target: 78, delay: 1400 },
      { target: 92, delay: 2000 },
      { target: 100, delay: 2600 },
    ];
    steps.forEach(({ target, delay }) => {
      const id = window.setTimeout(() => setProgress(target), delay);
      timers.push(id);
    });
    const doneTimer = window.setTimeout(() => {
      router.replace("/carousel");
    }, 3200);
    timers.push(doneTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [router]);

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "var(--font-barlow), sans-serif" }}>
      <div
        className="relative flex flex-col items-center justify-between min-h-screen overflow-hidden"
        style={{
          background: "linear-gradient(175deg, var(--lbc-red) 0%, var(--lbc-red-dark) 45%, var(--lbc-red-deep) 100%)",
          maxWidth: 430,
          width: "100%",
          margin: "0 auto",
          position: "relative",
        }}
      >
        {/* Noise texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "180px 180px",
          }}
        />
        {/* Radial glow */}
        <div
          className="pointer-events-none absolute"
          style={{
            top: "30%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 340,
            height: 340,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,0.09) 0%, transparent 68%)",
          }}
        />

        <div className="flex-1" />

        {/* Center content */}
        <div className="flex flex-col items-center z-10" style={{ padding: "0 20px" }}>
          <div className="anim-scale-in delay-0" style={{ marginBottom: 28 }}>
            <LbcLogo width={148} height={148} />
          </div>
          <p
            className="anim-fade-up delay-400"
            style={{
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: 18,
              color: "rgba(255,255,255,0.95)",
              letterSpacing: "0.01em",
              marginBottom: 22,
            }}
          >
            We Like To Move It
          </p>
          <div className="anim-fade-up delay-600 pill-pulse" aria-hidden="true">
            <div className="rainbow-pill">
              <span className="rainbow-pill__text">Rider Super App</span>
            </div>
          </div>
        </div>

        <div className="flex-1" />

        {/* Bottom section */}
        <div className="flex flex-col items-center gap-4 pb-8 w-full z-10 anim-fade-in delay-1000" style={{ padding: "0 20px" }}>
          {/* DPO/DPS seal */}
          <Image
            src="/seal.png"
            alt="DPO/DPS Seal"
            width={90}
            height={90}
            priority
            style={{ marginBottom: 4 }}
          />

          <p style={{ fontSize: 10.5, color: "rgba(255,255,255,0.55)", textAlign: "center", fontWeight: 500, margin: 0 }}>
            © 2026 LBC Express Holdings, Inc. All rights reserved.
          </p>
          <p style={{ fontSize: 9.5, color: "rgba(255,255,255,0.38)", textAlign: "center", fontWeight: 400, lineHeight: 1.5, maxWidth: 280, margin: 0, marginTop: -8 }}>
            LBC and the LBC logo are trademarks of LBC Express, Inc. Unauthorized use, reproduction, or distribution is strictly prohibited.
          </p>

          {/* Progress bar */}
          <div style={{ width: 120, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.12)", overflow: "hidden", marginTop: 4, marginBottom: 2 }}>
            <div
              style={{
                height: "100%",
                width: `${progress}%`,
                background: "rgba(255,255,255,0.55)",
                borderRadius: 2,
                transition: "width 0.4s ease-out",
              }}
            />
          </div>

          <p style={{ fontSize: 9, color: "rgba(255,255,255,0.32)", textAlign: "center", fontWeight: 500, letterSpacing: "0.05em", margin: 0 }}>
            Version 1.0.0 &nbsp;•&nbsp; Secure Connection Established &nbsp;•&nbsp; Powered by LBC Logistics Systems
          </p>
        </div>
      </div>
    </div>
  );
}
