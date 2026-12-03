# Studio GA4 release

This integration sends opted-in events directly to GA4 Measurement Protocol through the Studio Supabase project. It uses stream `G-9BS9FPVLQK` and requires no Google script, Google Tag Manager, database migration, or paid service. The browser sends no authentication credentials or referrer to the relay. Only the approved event fields are rebuilt for Google.

## Before enabling

1. Have the owner review the opt-in controls and the new paragraph in Studio Policies, including the overseas processing arrangements and applicable privacy and device-storage rules. Analytics starts off worldwide. Declining has no effect on access. Visitors can withdraw from Studio Policies.
2. Confirm Enhanced Measurement stays disabled on the separate Studio stream. Keep advertising and Google Signals disabled for this use. In GA4, create event-scoped custom dimensions `traffic_source` and `demo_type`. `traffic_source` groups sources into search, social, K-Labs, campaign, internal, external referral or direct. It omits raw referrers, campaign names and query values. Use these dimensions for source and tour reporting. Measurement Protocol without a browser tag can provide only partial GA4 reporting.
3. Create a Measurement Protocol API secret on this stream and save it as `STUDIO_GA4_API_SECRET` in the production Supabase Edge Function secrets. Deploy only `studio-analytics` with JWT verification disabled. The endpoint checks the Studio Origin, size, event names and parameter allowlists. Origin checks enforce browser access and can be imitated by a non-browser client. Treat the figures as site usage estimates.
4. Release the web build after approval. Verify that decline and withdrawal produce no analytics requests. With consent, use one controlled visit or demo on the production domain to verify GA4 receives the expected event and safe parameters. The Google collection endpoint may acknowledge an event before it appears in reporting. Review the GA4 settings and Realtime data. Development hosts and automated browser runs remain excluded.

To stop forwarding immediately, remove the analytics secret from the Edge Functions configuration. To remove the client controls and requests, revert the web changes and release a new app-shell version.

## Conversion definitions

`sign_up` counts a successful new Auth signup response with a non-empty identities array. Email confirmation is a separate action. `begin_checkout` counts a valid Stripe-hosted checkout URL just before the browser navigates to it. Demo starts count plays, including replays and chapter links. A completion requires playback from Chapter 1 through the end.

Stripe's existing signed webhook checks live/test mode, reads the current subscription from Stripe, and passes the verified status and latest invoice payment to the existing deduplicating database operation. For future paid-subscription measurement, distinguish a first paid subscription invoice from renewals, retry or duplicate delivery and zero-cost starts. Use a separately approved, consent-aware attribution and deduplication design that keeps Stripe IDs, account IDs and payment details out of Google. Checkout returns and this public relay are unsuitable as payment evidence. This release leaves Stripe and paid conversion tracking untouched.

## Review sources

- [Google Analytics Measurement Protocol and reporting limits](https://developers.google.com/analytics/devguides/collection/protocol/ga4)
- [EU ePrivacy Directive, Article 5](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A02002L0058-20091219)
- [UK ICO storage and access technology exceptions](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/)
- [New Zealand Privacy Commissioner guidance on overseas disclosure](https://www.privacy.org.nz/privacy-principles/12/)
