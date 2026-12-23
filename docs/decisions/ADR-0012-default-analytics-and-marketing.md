# ADR-0012: Analytics and marketing enabled by default

- **Status:** Accepted
- **Date:** 2026-12-24
- **Amends:** ADR-0007 (consent-gated analytics)

## Context

The owner does not want visitors to choose analytics/marketing permissions and
asked to remove the privacy-choice banner and enable all measurement by default.

## Decision

1. **No consent banner or footer privacy-choice button.** The storefront no
   longer renders a consent dialog or sets `tc_consent`.
2. **Analytics and marketing are enabled for all visitors.** GA4 and Meta
   scripts load on storefront pages when their IDs are configured, and client
   events fire without a consent check.
3. **Orders default to consent enabled.** Checkout sends
   `{ analytics: true, marketing: true }`; server-side order flags default to
   `true` when the optional `consent` field is omitted. Server Purchase
   analytics therefore run for all confirmed orders.
4. **Privacy policy updated.** `src/lib/policies.ts` describes analytics and
   marketing measurement without promising a consent prompt or choice.
5. **PII protections remain:** hashed email/phone/external ID for CAPI, no raw
   PII in analytics payloads, and no stock counts exposed.

## Consequences

- Visitors cannot opt out through the website. This may not satisfy consent
  requirements in jurisdictions that require prior opt-in (for example GDPR
  visitors); the owner accepted that trade-off for this Bangladesh-focused
  store. Confirm compliance with the Privacy Policy and applicable law.
- The server still accepts an explicit `consent: false` from API callers for
  backward compatibility, but the storefront UI always sends both flags true.
- ADR-0007's consent-gating points are superseded by this ADR; its hashing,
  deduplication, and event definitions still apply.
