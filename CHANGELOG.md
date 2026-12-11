# Changelog

## 0.2.1-dev.2 — Curated artwork update
- Replaced provisional dice-bag and bracers icons with visually matched artwork from the curated library.
- Added Drive source IDs, semantic-match metadata, and SHA-256 validation; 15 masterwork icon paths remain provisional.

## 0.2.1-dev.1 — SWADE schema compatibility
- Fixed masterwork initialization preflight to compare SWADE SetField `activities` values against their JSON array sources.
- Added regression coverage for Set-backed activity values and detailed diagnostics for any remaining SWADE schema mismatch.
- Bumped the DEV prerelease version so Foundry can distinguish the fix from the already installed v0.2.0 build.

## 0.2.0 — DEV masterwork library
- Registered three masterwork Item compendiums under the `Masterwork Items` folder.
- Added strict GM-only masterwork initialization, validation, and stable UUID lookup APIs; added combined library initialization and validation.
- Preserved all 205 masterwork Item IDs; verified all 280 masterwork base references and quantity-adjusted prices within the 348 approved recipe designs.
- Added automated regression coverage and SHA-256 verification for the provisional masterwork artwork.
- Updated DEV prerelease packaging and blocked stable packaging until masterwork artwork is no longer marked provisional.
- Integrated 167 exact-match curated masterwork assets (188 documents); 17 unmatched paths remain provisional and block stable publication.
- Recorded Fantasy Companion sources for the 97 mundane masterwork equipment weights; explicitly marked all 108 magic-item base weights provisional until sourced.

## 0.1.0 — DEV foundation
- Added 10 SWADE Gear compendium definitions and 268 canonical component documents.
- Preserved component keys and IDs used by the approved 348-recipe catalog.
- Added per-pack icon mapping, strict local staging utility, and explicit GM initialization/validation.
- Added schema, price, reference, and initializer mock tests.
- Pending: native LevelDB initialization and live DEV validation, finished items, recipes and automation.

### Repository preparation
- Adopted the MIT license.
- Added a separate bootstrap prerelease workflow for manifest-based DEV installation; stable release checks remain in place.
- Preserved empty pack and icon directories in Git using `.gitkeep` files.

### Bundled artwork
- Bundled all 268 component icon paths from 173 original PNGs, preserving exact supplied bytes.
- Added hash manifest and mandatory artwork verification to both release workflows.
- Added separate third-party notices and artwork licensing; individual icon attribution remains pending before public distribution.
- Removed the end-user icon staging requirement.

### Compendium organization and credits
- Renamed the manifest root compendium folder to `SWADE Artifice & Alchemy`.
- Clarified centralized artwork attribution and remaining provenance checks.


## [0.2.0] - Draft
### Added
- Draft masterwork document source files for 205 approved masterwork base items.
- Bundled provisional masterwork artwork under `assets/icons/masterwork-weapons`, `assets/icons/masterwork-armor-shields`, and `assets/icons/masterwork-magic-items`.
- `data/masterwork-asset-map.json` and `data/masterwork-asset-sha256.json`.
- `tools/verify-masterwork-assets.mjs`.
- `.gitattributes` for cross-platform line-ending control.

### Notes
- Masterwork artwork is currently a generated development placeholder set used to eliminate broken icon references while the final curated art pass is pending.
