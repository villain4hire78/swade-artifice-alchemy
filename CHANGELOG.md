# Changelog

## 0.1.0 — DEV foundation
- Added 10 SWADE Gear compendium definitions and 268 canonical component documents.
- Preserved component keys and IDs used by the approved 348-recipe catalog.
- Added per-pack icon mapping, strict local staging utility, and explicit GM initialization/validation.
- Added schema, price, reference, and initializer mock tests.
- Pending: native LevelDB initialization and live DEV validation, masterwork and finished items, recipes and automation.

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
