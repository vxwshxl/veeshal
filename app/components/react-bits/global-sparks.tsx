"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ClickSpark = dynamic(() => import("./ClickSpark"), { ssr: false });

/** The console's primary buttons (components/erp/ui/button, variant "default"). */
const PRIMARY = '[data-slot="button"][data-variant="default"]';

/**
 * React Bits ClickSpark for every primary button on every page: one fixed, click-through layer
 * that listens on the document, so no page or button is wrapped (wrapping would change layout
 * and stacking). Mounted once the browser is idle, like the toaster; ClickSpark itself stays
 * still when the system asks for reduced motion.
 */
export function GlobalSparks({
  colors = ["#1fc776", "#0f9b5a", "#7ee2ad"],
  selector = PRIMARY,
}: {
  colors?: string[];
  /** Which clicks spark; the console's primary buttons unless told otherwise. */
  selector?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(go, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(go, 1500);
    return () => clearTimeout(id);
  }, []);
  if (!ready) return null;
  return (
    <ClickSpark
      listenOn="document"
      selector={selector}
      sparkColor={colors}
      sparkCount={10}
      sparkRadius={24}
      sparkSize={9}
      duration={420}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100dvh", pointerEvents: "none", zIndex: 90 }}
    />
  );
}
