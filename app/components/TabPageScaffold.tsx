import type { ReactNode } from "react";

type TabPageScaffoldProps = {
  title: string;
  subtitle: string;
  children?: ReactNode;
  noContentPadding?: boolean;
};

export default function TabPageScaffold({ title, subtitle, children, noContentPadding = false }: TabPageScaffoldProps) {
  return (
    <div>
      <div
        style={{
          minHeight: "calc(100vh - 92px)",
          background: "#F5F5F5",
        }}
      >
        {children ? (
          <div style={noContentPadding ? undefined : { padding: "12px 12px 8px" }}>{children}</div>
        ) : (
          <div style={{ padding: "24px 20px" }}>
            <div
              style={{
                background: "#fff",
                borderRadius: 16,
                border: "1px dashed #ddd",
                minHeight: 280,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                padding: 20,
              }}
            >
              <i className="bi bi-layout-text-window-reverse" style={{ fontSize: 28, color: "var(--lbc-red)", marginBottom: 8 }} aria-hidden="true" />
              <p style={{ margin: 0, fontSize: 18, color: "#222", fontWeight: 700 }}>{title}</p>
              <p style={{ margin: "8px 0 0", fontSize: 13, color: "#666" }}>{subtitle}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
