# Working on the field guides

- Read `PROGRESS.md` first. Update it with changes, decisions, failed checks and next steps before handoff.
- Keep `docs/` static and public-safe. Use original English prose and assets. No credentials, personal records, licensed content without permission, tracking or remote runtime dependencies.
- Reuse the shared presentation under `docs/shared/`. Keep per-guide research in the two `data.js` files. Never evaluate data as code in tooling or insert its strings as HTML. See `README.md` for evidence and cost conventions.
- Preserve direct local opening and repository-prefixed URLs. Use relative links to actual files and classic scripts, not module imports or runtime requests.
- Run `./check` before handoff. For presentation changes verify both guides in a browser, including narrow screens. For evidence changes verify the affected citations against the public sources.
- Use focused branches after initial setup. Do not push, merge or enable Pages without explicit approval.
