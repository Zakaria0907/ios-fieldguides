# iOS field guides

Two offline product and engineering handoffs for original iOS apps. These are planning documents, not working iOS apps, medical guidance or a service for accessing content.

Open [docs/index.html](docs/index.html) in a browser with JavaScript enabled. No build, server, login or installation is needed. Only following external evidence links requires a connection.

- [Reader](docs/reader/index.html) — test Keiyoushi extension compatibility first, with Tachimanga as a workflow reference.
- [Cycle](docs/cycle/index.html) — cycle tracking workflows, with Flo as a reference.

Start with the verdict. Follow a user journey back to its feature IDs and sources. Compare the core scope with the validation test, then trace the architecture, costs, risks and roadmap before committing to a build. Public evidence does not establish complete coverage of every version, locale or subscription. The proposed scope is a hypothesis, not measured usage.

## First decisions

**Reader — prove the extension works before building the library.** With permission, test [Keiyoushi’s Komga extension on an existing personal Suwayomi server](docs/reader/index.html#note-4) using owned samples. Require 20 correct runs out of 20 and confirm an uncached title fails with the extension disabled. A direct connection would bypass the test.

**Cycle — test a mockup before building the tracker.** Ask 30 adult shift workers to correct a fictional entry after midnight. Require 27 unaided corrections, a median time at least 25% faster than Apple Health and no unnoticed date errors or unintended disclosures. Compare the [broader Flo feature cut](docs/cycle/index.html#note-2) separately and review [privacy and recovery](docs/cycle/index.html#note-8) before storing records.

**Read the calculators as monthly contribution, not profit.** At 10,000 active users, 4% paying and a 15% store fee:

- Reader: the direct client is a comparison, not a substitute for extensions. Its $387.37 becomes **−$812.63** after $1,200 in connector maintenance. If users pay for their own extension hosts but support contacts double from 0.75% to 1.5%, support costs rise from $450 to $900, leaving **−$62.63** before engineering or rights costs.
- Cycle models a later paid pilot, not the free prototype. Replacing 32 lost subscribers at $8 each turns $156.60 into **−$99.40**. A 30% store fee alone would put it at **−$22.80** before acquisition.

## Maintain the guides

Edit `docs/reader/data.js` or `docs/cycle/data.js`. Keep the single `window.FIELDGUIDE = {...};` assignment, strict JSON inside it and plain text throughout. Keep source and feature IDs stable. Update `asOf` and use direct public HTTPS links with notes on what was checked, when and any limits. Separate documented behavior from inference, uncertainty and original proposals. Leave references empty only for original proposals.

Model 1,000, 10,000 and 100,000 monthly active users. Use percentage points for conversion and fees. Both fixed and variable costs are monthly USD totals at each tier. Contribution is rounded payer count × monthly price, less store fees and those costs, not net profit. State exclusions and recheck rates before budgeting.

## Verify

Run `./check` from the checkout root with Git, a POSIX shell and Node.js 22+ (CI: 24). It checks syntax, whitespace, static page paths and assets, and both data contracts without fetching sources. It does not render pages, audit privacy, verify claims or guarantee that sources still work. Open all three pages offline; also test under a repository URL prefix, including navigation, mobile layouts and cost examples.

## Publish only with approval

Review the entire public tree and repository history for private or unlicensed material first. Once authorized, push the reviewed revision to `main`. Under **Settings → Pages**, choose **Deploy from a branch**, `main`, `/docs`, then save. Keep `docs/.nojekyll` and relative URLs. Verify the published root, `reader/` and `cycle/`. The check workflow does not deploy. GitHub Pages serves public static guides only, not production app backends or private user data.
