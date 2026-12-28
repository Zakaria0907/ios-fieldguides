# Handoff status

Both static guides are integrated. Reader covers 102 features and 69 references; Cycle covers 101 features and 147 references. Together they cite 203 distinct URLs. These are research handoffs, not iOS products.

## Prototype presentation

- Replaced the rejected illustrated phones and warm editorial palette with original compact interface excerpts, system text, white surfaces and blue actions. The launcher and guides share the same assets. Kept red for blockers and losses. Research and interaction code are unchanged.
- Reviewed [Primer ProgressBar](https://primer.style/product/components/progress-bar/) for progress and documentation hierarchy and [GOV.UK date input](https://design-system.service.gov.uk/components/date-input/) for an isolated form example without device chrome. No copied assets or runtime dependencies.
- Chromium passed local and `/ios-fieldguides/` routes at 320, 390, 768 and 1280 px: launcher links, journeys, feature links and chart, architecture nodes, calculator, sources, image loading and page width. No external requests. Playwright initially looked for an absent browser revision; used the existing Chromium executable instead.
- Review found Later badges shared the chart gray and reached only 4.33:1 on highlighted rows. Changed badge text alone to the muted text color. Chromium direct loads of Reader #F05 and Cycle #F03 measured 6.39:1 at 390 and 1280 px; chart colors unchanged. The initial same-page navigation probe timed out; direct fragment loads reproduced the finding.
- Next: independent review and visual approval. Nothing published.

## Earlier reading layout (superseded)

- Adapted Ink Editorial across the launcher and both guides using shared CSS only: local serif headings, 17px body text, shorter lines and rules instead of cards. Kept dark backgrounds behind the original phone artwork for contrast.
- Chromium passed both guides at 320, 390 and 1280 px via local files and a localhost `/ios-fieldguides/` prefix. Checked navigation, deep links, journey controls, chart filtering, diagram nodes, sources and calculator tiers, invalid input and reset. No horizontal page overflow or offsite loads. Fixed a narrow date wrap; the initial browser assertion also omitted `index.html` before the hash and passed after correcting the test URL.
- Next: independent diff review and publication approval. No content or interaction changes.

## Review and verification

- Independent review: moved conditional Suwayomi connections to Launch, distinguished host-only controls, added the user-funded host support stress case and linked the reader introduction directly to the host analysis. The original introduction lacked a targeted link. Retested after correction.
- Five core Cycle actions lacked journey coverage. A long-break journey closed the gap. All 44 core actions now appear across 18 journeys (nine per guide).
- Local `./check` passed. The setup gate also rejected 27 deliberately broken fixtures. Chromium checks with Playwright covered local files and a repository-prefixed localhost site at 320, 390, 768, 1280 and 1440 px, with desktop and mobile visual review. Verified all 24 group chart rows, journeys, deep links, source filters, diagram controls, three MAU tiers and host stress arithmetic, including edited, reset and invalid inputs. No offsite loads observed.

## Next decisions

- Reader: secure permission, then test the actual Keiyoushi Komga extension on a personal Suwayomi host with owned samples. Require 20 correct runs and an uncached failure with the extension disabled. A direct connection is not a substitute.
- Cycle: compare a fictional after-midnight correction in a mockup against Apple Health with 30 adult shift workers. Require 27 unaided corrections, 25% faster median time and no unnoticed date errors or unintended disclosures.

Live compatibility, unobservable app behavior, real demand and iOS Safari/device behavior remain unverified. No medical or rights approvals, remote CI runs, deployment or account changes. Obtain explicit approval before pushing, merging or enabling Pages.
