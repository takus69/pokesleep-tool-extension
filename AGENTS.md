# AGENTS.md

## Scope

This repository is a Manifest V3 browser-extension suite for Pokémon Sleep Tool. The initial targets are desktop Chrome and Edge. Keep reusable logic independent from Chromium APIs so Safari and a limited bookmarklet remain possible.

Treat the pinned `vendor/pokesleep-tool` submodule as read-only official upstream source and update its commit only through a reviewed compatibility PR.

## Starting a new task

- Begin with `git status`, the current `develop`/`main` refs, and the relevant GitHub Issue. Do not assume a previous chat's checkout, release, or Issue state is still current.
- Use `README.md` for the current public store links, `docs/README.md` for the document map, `docs/upstream-integration.md` for the upstream boundary, and `docs/release.md` for release steps.
- Changes to the distributed extension require a new version and store submission; merging a documentation-only PR to `main` does not change an already submitted ZIP. Keep existing release tags immutable.
- Keep future work in the same repository. A new conversation may start from an Issue and this documentation; the old fork is not a development dependency.

## Architecture rules

- Keep browser-independent logic in `src/domain`.
- Keep each optional feature in `src/features/<feature>` and register it through `FeatureModule`.
- Confine upstream URL, DOM, and storage-format knowledge to `src/integration`.
- Confine Chrome APIs and MV3 entry points to `src/runtime/chromium` and storage implementations.
- UI must consume typed models, not inspect upstream DOM or storage directly.
- Fail closed on missing or unknown upstream data. Do not display guessed calculations or rewrite upstream storage.
- Request only minimal target-site permissions. Do not load executable code remotely.

## Workflow

- Follow Semantic Versioning: `MAJOR.MINOR.PATCH` means incompatible change, backward-compatible feature, and backward-compatible fix respectively. Prefix release tags with `v`.
- Never push directly to `main` or `develop`. Branch from `develop` with `feature/`, `fix/`, `refactor/`, `docs/`, or `chore/`, then merge through a reviewed PR.
- PRs into `develop` require automated verification. Promote `develop` to `main` only through a release PR after unpacked-extension acceptance in both Chrome and Edge.
- Link normal PRs into `develop` with `Refs #N`; do not use automatic closing keywords. Record acceptance on the issue and keep it open until release.
- Track issue progress in the extension-wide GitHub Project: `未着手`, `作業中`, `developマージ済み`, and `mainマージ済み`. Use feature views within the same Project. Keep acceptance results in issue comments, and close issues when their work reaches `main` (or when post-merge publication work is complete).
- In a `develop` to `main` release PR, list accepted issues completed by that release as `Closes #N`, one per line. Use only `Refs #N` for store-publication or other work that remains after the merge, and close it manually when actually complete.
- Treat `main` as release-ready. Create an annotated `vX.Y.Z` tag from the accepted `main` commit and use that exact commit for both browser stores.
- Start emergency fixes from `main`, merge them to `main` through a PR, then merge the released fix back into `develop`.
- Before implementing a feature, use `docs/design/feature-design-template.md` to agree on inputs, browser-independent processing, outputs, UI/mock, upstream interfaces, Chromium concerns, errors, and unresolved decisions.
- Use small PDCA units: document the plan, inspect relevant code, implement narrowly, run the closest test, adjust, then run `npm run verify`.
- Preserve user changes and avoid unrelated formatting.
- Add contract tests for every adapter/schema change and behavioral tests for domain changes.
- Browser acceptance of the unpacked `dist` extension in Chrome and Edge is performed by the user (agreed 2026-12-10). Provide the verified build, target commit, and acceptance steps, then record the user-reported results on the issue. Do not repeat browser acceptance through UI automation unless the user requests it.
- Commit only verified changes, one clear purpose per commit. Do not bypass hooks. Use Conventional Commit style.
- When importing third-party code, record source repository, commit, original path, license, and material modifications in `THIRD_PARTY_NOTICES.md`.

## Commands

- `npm run test -- <path>`: narrow test
- `npm run typecheck`: TypeScript
- `npm run lint`: Biome check
- `npm run build`: production MV3 bundle
- `npm run sync:upstream-data`: refresh checked-in upstream JSON from `POKESLEEP_TOOL_SOURCE` or the pinned upstream submodule
- `npm run release:prepare`: refresh upstream JSON, then run full verification
- `npm run verify`: full verification
