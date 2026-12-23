export type ClientEventParams = Record<string, unknown>;

export function trackClientEvent(
  gaEvent: string,
  metaEvent: string | null,
  params: ClientEventParams,
): void {
  if (typeof window === "undefined") return;

  if (window.gtag) {
    window.gtag("event", gaEvent, params);
  }
  if (metaEvent && window.fbq) {
    window.fbq("track", metaEvent, params);
  }
}
