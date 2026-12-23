"use client";

import { useEffect } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || null;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || null;

function loadScript(id: string, src: string, onLoad?: () => void) {
  if (document.getElementById(id)) {
    onLoad?.();
    return;
  }
  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  script.addEventListener("load", () => onLoad?.());
  document.head.appendChild(script);
}

function ensureGa(id: string) {
  window.dataLayer = window.dataLayer ?? [];
  window.gtag =
    window.gtag ??
    ((...args: unknown[]) => {
      window.dataLayer!.push(args);
    });

  loadScript("ga4-script", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`, () => {
    window.gtag?.("js", new Date());
    window.gtag?.("config", id, { anonymize_ip: true });
  });
}

function ensurePixel(id: string) {
  if (window.fbq) {
    window.fbq("init", id);
    window.fbq("track", "PageView");
    return;
  }

  loadScript("meta-pixel-script", "https://connect.facebook.net/en_US/fbevents.js", () => {
    window.fbq?.("init", id);
    window.fbq?.("track", "PageView");
  });
}

export function AnalyticsScripts() {
  useEffect(() => {
    if (GA_ID) ensureGa(GA_ID);
    if (PIXEL_ID) ensurePixel(PIXEL_ID);
  }, []);

  return null;
}
