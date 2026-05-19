"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import LbcLogo from "../components/LbcLogo";

type LoginStep = "main" | "request" | "verify";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<LoginStep>("main");
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [biometricState, setBiometricState] = useState<"idle" | "scanning" | "success">("idle");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [otpValues, setOtpValues] = useState<string[]>(Array.from({ length: 6 }, () => ""));
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [otpVerified, setOtpVerified] = useState(false);

  useEffect(() => {
    if (step !== "verify" || timerSeconds <= 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setTimerSeconds((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [step, timerSeconds]);

  const formattedTimer = useMemo(() => {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }, [timerSeconds]);

  const handleOtpChange = (index: number, value: string) => {
    const normalized = value.replace(/\s/g, "").slice(-1);
    setOtpValues((prev) => {
      const next = [...prev];
      next[index] = normalized;
      return next;
    });

    if (normalized && index < otpRefs.current.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }

    const nextValues = otpValues.map((item, idx) => (idx === index ? normalized : item));
    if (nextValues.every((item) => item !== "")) {
      setOtpVerified(true);
      window.setTimeout(() => {
        setOtpVerified(false);
        router.push("/home");
      }, 1600);
    }
  };

  const handleOtpKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && otpValues[index] === "" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  useEffect(() => {
    if (biometricState !== "scanning") {
      return;
    }

    const successTimer = window.setTimeout(() => {
      setBiometricState("success");
    }, 900);

    return () => {
      window.clearTimeout(successTimer);
    };
  }, [biometricState]);

  useEffect(() => {
    if (biometricState !== "success") {
      return;
    }

    const closeTimer = window.setTimeout(() => {
      setBiometricState("idle");
      router.push("/home");
    }, 3000);

    return () => window.clearTimeout(closeTimer);
  }, [biometricState, router]);

  const headerTitle = useMemo(() => {
    if (step === "verify") {
      return "Rider Log In";
    }
    return "Rider Log In";
  }, [step]);

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "var(--font-barlow), sans-serif" }}>
      <div
        style={{
          minHeight: "100vh",
          background: "#fff",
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
            padding: "28px 24px 20px",
            borderBottom: "2px solid rgba(255,255,255,0.35)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <LbcLogo width={44} height={44} />
            <div>
              <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.22em", color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>
                WELCOME
              </p>
              <p style={{ margin: "6px 0 0", fontSize: 17, color: "#fff", fontWeight: 700 }}>
                {headerTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStep("main")}
            style={{
              position: "absolute",
              top: 18,
              right: 18,
              width: 32,
              height: 32,
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.5)",
              background: "rgba(255,255,255,0.12)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
            aria-label="Back"
          >
            <i className="bi bi-arrow-left" aria-hidden="true" />
          </button>
        </div>

        <div style={{ flex: 1, padding: "20px 24px 0" }}>
          {step === "main" && (
            <>
              <p style={{ margin: "6px 0 10px", fontSize: 12, color: "#666" }}>Login to an Existing Account</p>
              <button
                type="button"
                onClick={() => setBiometricState("scanning")}
                className="login-option-card"
                style={{
                  width: "100%",
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                  marginBottom: 10,
                  background: "#fff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Login using Biometrics</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Face ID / Touch ID with one touch.</p>
              </button>
              <button
                type="button"
                onClick={() => setStep("request")}
                className="login-option-card"
                style={{
                  width: "100%",
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                  background: "#fff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Login using Email or Mobile</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Receive a One-Time Code in your phone or email address.</p>
              </button>

              <p style={{ margin: "40px 0 10px", fontSize: 12, color: "#666" }}>Sign up for a New Account</p>
              <div
                className="login-option-card"
                style={{
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Create Account</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Secure signup with your mobile number or email.</p>
              </div>

              <p style={{ margin: "18px 0 0", fontSize: 9.5, color: "#888" }}>Need help? Contact admin support 24/7.</p>
            </>
          )}

          {step === "request" && (
            <>
              <p style={{ margin: "6px 0 10px", fontSize: 12, color: "#666" }}>Log in using Email or Mobile</p>
              <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, color: "#222" }}>Login using Email or Mobile</p>
              <div
                style={{
                  border: "1px solid #e6e6e6",
                  borderRadius: 6,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <input
                  type="text"
                  placeholder="Enter Email or Mobile Number"
                  value={loginIdentifier}
                  onChange={(event) => setLoginIdentifier(event.target.value)}
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    fontSize: 10,
                    color: "#333",
                    background: "transparent",
                  }}
                />
                <Image
                  src="/flag.png"
                  alt="Philippines"
                  width={16}
                  height={12}
                  style={{ display: "block" }}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setTimerSeconds(300);
                  setStep("verify");
                }}
                style={{
                  width: "100%",
                  marginTop: 12,
                  height: 32,
                  borderRadius: 6,
                  border: "none",
                  background: "var(--lbc-red)",
                  color: "#fff",
                  fontSize: 10.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Send One-Time Password (OTP)
              </button>

              <p style={{ margin: "14px 0 22px", fontSize: 9.5, color: "#888" }}>Need help? Contact admin support 24/7.</p>

              <p style={{ margin: "0 0 8px", fontSize: 11, color: "#666" }}>Switch to Biometrics</p>
              <button
                type="button"
                onClick={() => setBiometricState("scanning")}
                className="login-option-card"
                style={{
                  width: "100%",
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                  marginBottom: 12,
                  background: "#fff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Login using Biometrics</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Face ID / Touch ID with one touch.</p>
              </button>

              <p style={{ margin: "0 0 8px", fontSize: 11, color: "#666" }}>Sign up for a New Account</p>
              <div
                className="login-option-card"
                style={{
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Create Account</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Secure signup with your mobile number or email.</p>
              </div>
            </>
          )}

          {step === "verify" && (
            <>
              <p style={{ margin: "6px 0 10px", fontSize: 12, color: "#666" }}>Log in using Email or Mobile</p>
              <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, color: "#222" }}>Login using Email or Mobile</p>
              <p style={{ margin: "0 0 12px", fontSize: 9, color: "#999" }}>
                One-Time Password (OTP) sent to {loginIdentifier || "your contact"}
              </p>

              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 12 }}>
                {otpValues.map((value, index) => (
                  <input
                    key={index}
                    ref={(node) => {
                      otpRefs.current[index] = node;
                    }}
                    value={value}
                    onChange={(event) => handleOtpChange(index, event.target.value)}
                    onKeyDown={(event) => handleOtpKeyDown(index, event)}
                    type="text"
                    inputMode="numeric"
                    style={{
                      width: 36,
                      height: 34,
                      borderRadius: 6,
                      border: "1px solid #e6e6e6",
                      background: "#fff",
                      textAlign: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#333",
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (timerSeconds === 0) {
                    setTimerSeconds(300);
                  }
                }}
                style={{
                  width: "100%",
                  height: 32,
                  borderRadius: 6,
                  border: "1.5px solid var(--lbc-red)",
                  background: "#fff",
                  color: "var(--lbc-red)",
                  fontSize: 10.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  opacity: timerSeconds === 0 ? 1 : 0.7,
                }}
              >
                {timerSeconds === 0 ? "Resend Code" : `Resend Code in ${formattedTimer}`}
              </button>

              <p style={{ margin: "14px 0 22px", fontSize: 9.5, color: "#888" }}>Need help? Contact admin support 24/7.</p>

              <p style={{ margin: "0 0 8px", fontSize: 11, color: "#666" }}>Switch to Biometrics</p>
              <button
                type="button"
                onClick={() => setBiometricState("scanning")}
                className="login-option-card"
                style={{
                  width: "100%",
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                  marginBottom: 12,
                  background: "#fff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Login using Biometrics</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Face ID / Touch ID with one touch.</p>
              </button>

              <p style={{ margin: "0 0 8px", fontSize: 11, color: "#666" }}>Sign up for a New Account</p>
              <div
                className="login-option-card"
                style={{
                  border: "1px solid #e6e6e6",
                  borderRadius: 8,
                  padding: "12px",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#222" }}>Create Account</p>
                <p style={{ margin: "6px 0 0", fontSize: 9, color: "#888" }}>Secure signup with your mobile number or email.</p>
              </div>
            </>
          )}
        </div>

        {(biometricState !== "idle" || otpVerified) && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              zIndex: 20,
              textAlign: "center",
            }}
          >
            {otpVerified ? (
              <>
                <div
                  className="check-pop"
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "var(--lbc-red)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 28,
                  }}
                >
                  <i className="bi bi-check-lg" aria-hidden="true" />
                </div>
                <p className="verify-pop" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#fff" }}>
                  OTP Verified
                </p>
                <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.75)" }}>Signing you in…</p>
              </>
            ) : (
              <>
                <Image
                  src="/faceID.png"
                  alt="Face ID"
                  width={72}
                  height={72}
                  className="faceid-pulse"
                />
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#fff" }}>
                  Face ID
                </p>
                <div
                  className={biometricState === "success" ? "verify-pop" : undefined}
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.75)" }}>
                    {biometricState === "success" ? "Verified" : "Confirming identity"}
                  </p>
                  {biometricState === "success" && (
                    <span
                      className="check-pop"
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "var(--lbc-red)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontSize: 11,
                      }}
                    >
                      <i className="bi bi-check-lg" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <div>
          <div style={{ height: 14, background: "var(--lbc-red)" }} />
          <div style={{ height: 40, background: "var(--lbc-red)" }} />
        </div>
      </div>
    </div>
  );
}
