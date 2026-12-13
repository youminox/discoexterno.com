"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSenseUnitProps {
  slot: "5970091293" | "5366266691";
  format: "in-article" | "auto";
  className?: string;
}

/**
 * Renders verified real Google AdSense ad units from pub-1070738569472471:
 * - 5970091293 ("Adsense: InArticle", fluid in-article layout)
 * - 5366266691 ("Adaptable", responsive auto display)
 * Zero artificial min-height or placeholder boxes; collapses cleanly via CSS when unfilled.
 */
export default function AdSenseUnit({ slot, format, className = "my-7 overflow-hidden" }: AdSenseUnitProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script blocked or already initialized
    }
  }, []);

  if (format === "in-article") {
    return (
      <div className={className}>
        <ins
          className="adsbygoogle"
          style={{ display: "block", textAlign: "center" }}
          data-ad-layout="in-article"
          data-ad-format="fluid"
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
