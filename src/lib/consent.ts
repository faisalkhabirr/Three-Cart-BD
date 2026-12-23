/**
 * Analytics and marketing are enabled for every visitor. There is no cookie
 * consent banner or per-visitor privacy choice.
 */
export type Consent = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  version: 1;
  updatedAt: string;
};

const ENABLED_CONSENT: Consent = {
  necessary: true,
  analytics: true,
  marketing: true,
  version: 1,
  updatedAt: "",
};

export function getConsent(): Consent {
  return ENABLED_CONSENT;
}
