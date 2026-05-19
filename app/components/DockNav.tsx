"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type DockItem = {
  icon: string;
  label: string;
  href: string;
};

const NAV_ITEMS: DockItem[] = [
  { icon: "bi-house-fill", label: "Home", href: "/home" },
  { icon: "bi-box-seam", label: "Parcels", href: "/parcels" },
  { icon: "bi-map", label: "Map", href: "/map" },
  { icon: "bi-cash-coin", label: "Earnings", href: "/earnings" },
  { icon: "bi-person-circle", label: "Profile", href: "/profile" },
];

export default function DockNav() {
  const pathname = usePathname();

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: 430,
        background: "#fff",
        borderTop: "1px solid #eee",
        display: "flex",
        justifyContent: "space-around",
        padding: "10px 0 20px",
        zIndex: 100,
        boxShadow: "0 -4px 20px rgba(0,0,0,0.06)",
      }}
      >
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.label}
            href={item.href}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              padding: "0 12px",
              textDecoration: "none",
            }}
          >
            <i
              className={`bi ${item.icon}`}
              aria-hidden="true"
              style={{
                fontSize: 20,
                color: isActive ? "var(--lbc-red)" : "#999",
                transform: isActive ? "translateY(-1px) scale(1.04)" : "translateY(0) scale(1)",
                transition: "color 180ms ease, transform 180ms ease",
              }}
            />
            <span
              style={{
                fontSize: 10,
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "var(--lbc-red)" : "#999",
                transition: "color 180ms ease, font-weight 180ms ease",
              }}
            >
              {item.label}
            </span>
            {isActive && (
              <div
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  background: "var(--lbc-red)",
                  animation: "activeDotIn 180ms ease-out",
                }}
              />
            )}
          </Link>
        );
      })}
    </div>
  );
}
