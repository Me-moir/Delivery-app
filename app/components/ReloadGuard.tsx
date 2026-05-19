"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ReloadGuard() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/") {
      return;
    }

    const navEntries = performance.getEntriesByType("navigation");
    const navType = navEntries[0] && "type" in navEntries[0] ? navEntries[0].type : "";

    if (navType === "reload") {
      window.location.replace("/");
    }
  }, [pathname]);

  return null;
}
