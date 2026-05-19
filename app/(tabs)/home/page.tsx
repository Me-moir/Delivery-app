"use client";

import LbcLogo from "../../components/LbcLogo";

const QUICK_ACTIONS = [
  { icon: "bi-clipboard2-check", label: "Today's\nDeliveries", count: "12" },
  { icon: "bi-bell", label: "Notifications", count: "3" },
  { icon: "bi-geo-alt", label: "Live\nTracking" },
  { icon: "bi-wallet2", label: "My\nWallet" },
];

const DELIVERIES = [
  {
    id: "LBC-2026-00821",
    recipient: "Maria Santos",
    address: "Quezon City, Metro Manila",
    status: "For Pick-up",
    statusColor: "#F59E0B",
    weight: "1.2 kg",
  },
  {
    id: "LBC-2026-00819",
    recipient: "Juan dela Cruz",
    address: "Makati City, Metro Manila",
    status: "In Transit",
    statusColor: "#3B82F6",
    weight: "0.8 kg",
  },
  {
    id: "LBC-2026-00815",
    recipient: "Ana Reyes",
    address: "Pasig City, Metro Manila",
    status: "Delivered",
    statusColor: "#10B981",
    weight: "2.5 kg",
  },
];

export default function HomePage() {
  return (
    <div>
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(175deg, var(--lbc-red) 0%, var(--lbc-red-dark) 100%)",
            padding: "52px 20px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
        {/* BG glow */}
        <div
          style={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <LbcLogo width={38} height={38} />
            <div>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", margin: 0, fontWeight: 500 }}>
                Good morning,
              </p>
              <p style={{ fontSize: 17, color: "#fff", margin: 0, fontWeight: 700 }}>
                Rider
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                border: "none",
                cursor: "pointer",
                fontSize: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
              aria-label="Notifications"
            >
              <i className="bi bi-bell" aria-hidden="true" />
            </button>
            <button
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
                color: "#fff",
              }}
              aria-label="AI Chat Support"
            >
              <i className="bi bi-robot" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Earnings card */}
        <div
          style={{
            marginTop: 20,
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(8px)",
            borderRadius: 16,
            padding: "16px 20px",
            border: "1px solid rgba(255,255,255,0.18)",
          }}
        >
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", margin: "0 0 4px", fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            Today&apos;s Earnings
          </p>
          <p style={{ fontSize: 30, color: "#fff", margin: "0 0 8px", fontWeight: 800, letterSpacing: "-0.5px" }}>
            ₱ 1,240.00
          </p>
          <div style={{ display: "flex", gap: 16 }}>
            <div>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", margin: "0 0 2px", fontWeight: 500 }}>Completed</p>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", margin: 0, fontWeight: 700 }}>8 drops</p>
            </div>
            <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />
            <div>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", margin: "0 0 2px", fontWeight: 500 }}>Pending</p>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", margin: 0, fontWeight: 700 }}>4 drops</p>
            </div>
            <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />
            <div>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", margin: "0 0 2px", fontWeight: 500 }}>Rating</p>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", margin: 0, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="bi bi-star-fill" aria-hidden="true" />
                4.9
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ padding: "20px 20px 0" }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: "#333", margin: "0 0 12px", letterSpacing: "0.02em", textTransform: "uppercase" }}>
          Quick Actions
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              style={{
                background: "#fff",
                border: "none",
                borderRadius: 14,
                padding: "14px 8px",
                cursor: "pointer",
                position: "relative",
                boxShadow: "0 1px 8px rgba(0,0,0,0.07)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
              }}
            >
              {action.count && (
                <span
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    background: "var(--lbc-red)",
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 700,
                    borderRadius: 10,
                    padding: "1px 5px",
                  }}
                >
                  {action.count}
                </span>
              )}
              <i className={`bi ${action.icon}`} aria-hidden="true" style={{ fontSize: 20 }} />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#444",
                  textAlign: "center",
                  lineHeight: 1.3,
                  whiteSpace: "pre-line",
                }}
              >
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Active deliveries */}
      <div style={{ padding: "20px 20px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#333", margin: 0, letterSpacing: "0.02em", textTransform: "uppercase" }}>
            Active Deliveries
          </p>
          <button style={{ fontSize: 12, fontWeight: 600, color: "var(--lbc-red)", background: "none", border: "none", cursor: "pointer" }}>
            View All
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {DELIVERIES.map((d) => (
            <div
              key={d.id}
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: "14px 16px",
                boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: "rgba(var(--lbc-red-rgb), 0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                <i className="bi bi-box-seam" aria-hidden="true" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 2 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#222", margin: 0 }}>{d.recipient}</p>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: d.statusColor,
                      background: `${d.statusColor}18`,
                      padding: "2px 8px",
                      borderRadius: 20,
                    }}
                  >
                    {d.status}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 11,
                    color: "#888",
                    margin: "0 0 2px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  {d.address}
                </p>
                <p style={{ fontSize: 10, color: "#aaa", margin: 0, fontWeight: 500 }}>
                  {d.id} &nbsp;·&nbsp; {d.weight}
                </p>
              </div>
              <i className="bi bi-chevron-right" aria-hidden="true" style={{ fontSize: 16, color: "#ccc" }} />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
