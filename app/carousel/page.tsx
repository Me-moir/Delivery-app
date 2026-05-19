"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const SLIDES = [
  {
    title: "RUSH TO THE RESCUE!",
    subtitle: "Guaranteed 24 to 48-hour bills delivery",
  },
  {
    title: "FAST PICKUP",
    subtitle: "Schedule pickups with real-time updates",
  },
  {
    title: "SMART ROUTES",
    subtitle: "Optimized navigation for faster drops",
  },
  {
    title: "SECURE DELIVERIES",
    subtitle: "Proof of delivery in every stop",
  },
];

export default function CarouselPage() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [complianceStep, setComplianceStep] = useState<"terms" | "privacy">("terms");
  const [isSwitchingToPrivacy, setIsSwitchingToPrivacy] = useState(false);
  const privacySwitchTimerRef = useRef<number | null>(null);
  const slide = useMemo(() => SLIDES[activeIndex], [activeIndex]);
  const isLast = activeIndex === SLIDES.length - 1;
  const canContinue = acceptedTerms && acceptedPrivacy;
  const complianceProgress = acceptedPrivacy ? 100 : acceptedTerms ? 50 : 0;

  const handleNext = () => {
    if (isLast) {
      if (!canContinue) {
        return;
      }
      router.push("/login");
      return;
    }
    setActiveIndex((prev) => Math.min(prev + 1, SLIDES.length - 1));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "var(--font-barlow), sans-serif" }}>
      <div
        className="tab-content-fade"
        style={{
          minHeight: "100vh",
          background: "#F5F5F5",
          maxWidth: 430,
          width: "100%",
          margin: "0 auto",
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            background: "var(--lbc-red)",
            height: "80vh",
            minHeight: 520,
            padding: "52px 16px 0",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", position: "relative", marginTop: 16 }}>
            <div
              style={{
                background: "#fff",
                borderRadius: 999,
                padding: "6px 14px",
                fontSize: 10.5,
                fontWeight: 700,
                color: "var(--lbc-red)",
                boxShadow: "0 6px 14px rgba(0,0,0,0.18)",
              }}
            >
              Rider Super App
            </div>
          </div>

          {!isLast ? (
            <>
              <div style={{ padding: "38px 8px 0" }}>
                <div
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 3",
                    borderRadius: 18,
                    overflow: "hidden",
                    background: "#fff",
                    border: "1px solid rgba(0,0,0,0.12)",
                    boxShadow: "0 14px 28px rgba(0,0,0,0.2)",
                  }}
                >
                  <Image
                    src="/2.png"
                    alt="Campaign preview"
                    width={800}
                    height={600}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    priority
                  />
                </div>
              </div>

              <div style={{ padding: "14px 8px 0", textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 11.5, fontWeight: 800, color: "#fff" }}>
                  {slide.title}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 9.5, color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>
                  {slide.subtitle}
                </p>
              </div>
            </>
          ) : (
            <div style={{ padding: "20px 8px 0" }}>
              <div
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  border: "1px solid rgba(0,0,0,0.12)",
                  boxShadow: "0 10px 22px rgba(0,0,0,0.2)",
                  height: "54vh",
                  minHeight: 360,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid #eee" }}>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "var(--lbc-red)" }}>
                    {complianceStep === "terms" ? "Terms of Service" : "Data Privacy Policy"}
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: 11, color: "#777" }}>
                    {complianceStep === "terms"
                      ? "Step 1 of 2: Please review and accept before continuing."
                      : "Step 2 of 2: Review and accept data privacy policy."}
                  </p>
                </div>
                <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px 10px" }}>
                  {complianceStep === "terms" ? (
                    <>
                      <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        By using the LBC Rider Super App, you agree to perform delivery services in accordance with LBC operations, safety standards, and applicable local regulations.
                      </p>
                      <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        You are responsible for keeping your login credentials secure and for all activities performed under your account. Report any unauthorized access immediately.
                      </p>
                      <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        You agree to handle customer parcels with care and follow all verification and handover procedures. Violations may result in account review or suspension.
                      </p>
                      <p style={{ margin: 0, fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        Continued use of this app confirms your acceptance of these Terms and related LBC policies.
                      </p>
                    </>
                  ) : (
                    <>
                      <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        LBC may collect rider personal data, route location, proof-of-delivery media, and operational logs to provide dispatch, support, and service quality improvements.
                      </p>
                      <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        Data is processed for legitimate business purposes including fraud prevention, compliance obligations, customer support, and rider safety monitoring.
                      </p>
                      <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        Access to personal data is limited to authorized personnel and protected with technical and organizational controls aligned with company policy.
                      </p>
                      <p style={{ margin: 0, fontSize: 11.5, color: "#333", lineHeight: 1.55 }}>
                        By accepting, you acknowledge this data processing and your right to request access, correction, and other rights allowed under applicable privacy laws.
                      </p>
                    </>
                  )}
                </div>
                {complianceStep === "terms" ? (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "12px 16px 14px",
                      borderTop: "1px solid #eee",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setAcceptedTerms(checked);
                        if (privacySwitchTimerRef.current) {
                          window.clearTimeout(privacySwitchTimerRef.current);
                          privacySwitchTimerRef.current = null;
                        }
                        if (!checked) {
                          setIsSwitchingToPrivacy(false);
                          setComplianceStep("terms");
                          setAcceptedPrivacy(false);
                        } else if (complianceStep === "terms") {
                          setIsSwitchingToPrivacy(true);
                          privacySwitchTimerRef.current = window.setTimeout(() => {
                            setComplianceStep("privacy");
                            setIsSwitchingToPrivacy(false);
                            privacySwitchTimerRef.current = null;
                          }, 3000);
                        }
                      }}
                      disabled={isSwitchingToPrivacy}
                      style={{ width: 16, height: 16, accentColor: "var(--lbc-red)" }}
                    />
                    <span style={{ fontSize: 11.5, color: "#444", fontWeight: 600 }}>
                      I have read and accept the Terms of Service.
                    </span>
                  </label>
                ) : (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "12px 16px 14px",
                      borderTop: "1px solid #eee",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(event) => setAcceptedPrivacy(event.target.checked)}
                      disabled={isSwitchingToPrivacy}
                      style={{ width: 16, height: 16, accentColor: "var(--lbc-red)" }}
                    />
                    <span style={{ fontSize: 11.5, color: "#444", fontWeight: 600 }}>
                      I have read and accept the Data Privacy Policy.
                    </span>
                  </label>
                )}
                {complianceStep === "privacy" && (
                  <div style={{ padding: "0 16px 10px" }}>
                    <button
                      type="button"
                      onClick={() => setComplianceStep("terms")}
                      style={{
                        border: "none",
                        background: "none",
                        color: "var(--lbc-red)",
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      ← Back to Terms of Service
                    </button>
                  </div>
                )}
                <div style={{ padding: "0 16px 14px" }}>
                  <div
                    style={{
                      width: "100%",
                      height: 6,
                      borderRadius: 999,
                      background: "#ececec",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${complianceProgress}%`,
                        background: "var(--lbc-red)",
                        transition: "width 260ms ease",
                      }}
                    />
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 10, color: "#888", textAlign: "right", fontWeight: 600 }}>
                    {complianceProgress === 0 ? "Step 1 of 2" : complianceProgress === 50 ? "Step 1 complete" : "Step 2 complete"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            background: "#F5F5F5",
            height: "20vh",
            minHeight: 140,
            padding: "10px 22px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
            {SLIDES.map((_, index) => (
              <div
                key={index}
                style={{
                  width: index === activeIndex ? 26 : 12,
                  height: 4,
                  borderRadius: 999,
                  background: index === activeIndex ? "var(--lbc-red)" : "#ddd",
                  transition: "all 0.2s ease",
                }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleNext}
            disabled={isLast && !canContinue}
            style={{
              width: "100%",
              height: 40,
              borderRadius: 10,
              border: "1.5px solid var(--lbc-red)",
              background: isLast && !canContinue ? "#f2f2f2" : "#fff",
              color: isLast && !canContinue ? "#999" : "var(--lbc-red)",
              fontWeight: 700,
              fontSize: 12.5,
              letterSpacing: "0.02em",
              cursor: isLast && !canContinue ? "not-allowed" : "pointer",
              transition: "all 160ms ease",
            }}
          >
            {isLast ? "Accept & Continue" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
