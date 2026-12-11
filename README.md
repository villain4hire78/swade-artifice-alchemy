# SWADE – Artifice & Alchemy

**Version:** 0.2.1-dev.2 (DEV prerelease; curated artwork update)

Ranked crafting content for SWADE using Jeremy Colantonio's Artifice & Alchemy rules. The Fantasy Companion is not an authority for magical item design. Version 0.2.0 adds an explicit GM-only initializer and validator for the 268 crafting components and 205 masterwork base Items, with permanent document IDs and UUID registries. Version 0.2.1-dev.1 fixes SWADE's SetField-backed weapon activity schema during masterwork preflight. Version 0.2.1-dev.2 integrates two additional curated masterwork images. Crafting recipes and automation are not exposed in Foundry yet.

## Compatibility

Target Foundry VTT 14, SWADE 6.0.4, Beaver's Crafting 5.1.5, Beaver's System Interface 2.6.0 and Beaver's SWADE adaptation (`bsa-swade`) 1.3.1. Better Rolls 2 (`betterrolls-swade2`) is recommended, not used or required by this phase. The Beaver developer's compatibility table records this stack on 14.368, not a test of this module. The manifest's `verified: 14` is a target per the project convention, not a claim that this module has been run in Foundry. The initializer verifies the major core version and minimum SWADE version; `checkEnvironment()` reports the active dependencies for DEV inspection. No new third-party runtime dependency or bundler is needed.

Sources consulted:
- [SWADE v6.0.4 gear.ts](https://gitlab.com/peginc/swade/-/raw/v6.0.4/src/module/data/item/gear.ts), [base/physical.ts](https://gitlab.com/peginc/swade/-/raw/v6.0.4/src/module/data/item/base/physical.ts), [base/base.ts](https://gitlab.com/peginc/swade/-/raw/v6.0.4/src/module/data/item/base/base.ts), [common.ts](https://gitlab.com/peginc/swade/-/raw/v6.0.4/src/module/data/item/common.ts)
- [Foundry v14 document API](https://foundryvtt.com/api/v14/classes/foundry.ClientDocument.html), [create operations](https://foundryvtt.com/api/v14/interfaces/foundry.abstract.types.DatabaseCreateOperation.html), [CompendiumCollection](https://foundryvtt.com/api/v14/classes/foundry.documents.collections.CompendiumCollection.html), [pack manifest schema](https://foundryvtt.com/api/v14/interfaces/foundry.packages.types.PackageCompendiumData.html)
- [Beaver's Crafting compatibility table](https://foundryvtt.com/packages/beavers-crafting), [Better Rolls 2 manifest](https://raw.githubusercontent.com/ddbrown30/betteroll-swade/version_2/module.json)

## Pack contents

| Pack | Count |
|---|---:|
| Catalysts | 90 |
| Reagents (Arcane names only) | 5 |
| Binders | 30 |
| Amplifiers | 5 |
| Matrices | 5 |
| Catalyst Doses | 90 |
| Reagent Dust | 5 |
| Amplifier Essences | 5 |
| Alchemical Vessels | 20 |
| Relic Components | 13 |
| **Crafting Components** | **268** |
| Masterwork Weapons & Ammunition | 66 |
| Masterwork Armor, Barding & Shields | 31 |
| Masterwork Magic Item Bases | 108 |
| **Masterwork Items** | **205** |
| **Library total** | **473** |

The 20 alternate reagent designs are intentionally excluded as prescribed by the ruleset. The 13 Relic components use bookkeeping values, `questOnly: true`, Grade S, and no ordinary Rank number. The metadata is not a purchase-prevention hook. All components have quantity 1, numeric price in gp, weight 0 (rules specify no weights; provisional), are not ammunition, not equippable, and not arcane devices. Bare reagents have their power-stone capacity recorded, but are not implemented as operational power stones yet. Catalog coverage that uses the obsolete term "brand" is described as a Trapping rather than a free mechanical bonus, consistent with the Trappings rule. No source mechanics were added.

The 97 masterwork weapons, ammunition, armor, barding, and shields use weights referenced to specific Fantasy Companion equipment Items or its barding table. The 108 exceptional magic-item base weights remain explicitly provisional because the approved catalog does not provide authoritative weights for those bespoke mundane bases.

## DEV installation (Windows)

This is a **bootstrap package**, not a precompiled content release. The ZIP contains `swade-artifice-alchemy/` at its root. There are thirteen empty pack directories; Foundry creates and writes their actual LevelDB databases when initialized. No fabricated database files are included. Component artwork and all 184 masterwork icon paths are SHA-256 checked. Curated artwork now replaces 169 masterwork icon paths (190 Item documents); 15 unmatched paths remain provisional pending a suitable curated source.

1. Stop the local Foundry server if replacing any module directory, and back up an existing directory first. For a fresh installation, extract the ZIP into the Data/modules folder. The final manifest must be `Data/modules/swade-artifice-alchemy/module.json`, not a nested duplicate module directory.
2. Artwork is already bundled. No icon-copy step is required. Developers can run `node tools/verify-assets.mjs` and `node tools/verify-masterwork-assets.mjs` from the repository root to check PNG signatures and SHA-256 hashes. The masterwork verification covers provisional icons too.

3. Start Foundry; return to Setup and launch a disposable SWADE DEV world. Install/enable the required Beaver modules and enable SWADE – Artifice & Alchemy. Check the F12 console. Use one GM session only; avoid concurrent initialization in multiple tabs. Hard refresh after script changes; restart the world for manifest changes.
4. Open F12 as active GM and run:

```js
const aa = game.modules.get('swade-artifice-alchemy').api;
console.log(aa.checkEnvironment());
await aa.initializeComponents();
await aa.validateComponents({ checkIcons: true });
await aa.initializeMasterwork();
await aa.validateMasterwork({ checkIcons: true });
await aa.validateLibrary();
```

For a single combined operation, use `await aa.initializeLibrary()` and `await aa.validateLibrary({ checkIcons: true })`.

Expected first run: 268 components and 205 masterwork Items created; subsequent runs create zero. The `initializeLibrary()` convenience method initializes both sets. Initializers perform no automatic writes on ready; they create only missing documents with `keepId: true`, in batches of 25. They refuse altered or extra documents and restore each pack's previous lock state after errors. Partial writes can be resumed if existing records still match. They do not delete, overwrite, or copy existing world/actor Items. Do not run in production before DEV validation.

5. In the Compendium sidebar, open **SWADE Artifice & Alchemy > Crafting Components** and **Masterwork Items**. Check component prices and masterwork weapon, armor, shield, and gear data. Drag sample Items to a test Actor and verify their system fields and images. Recipes and Beaver consumption will be implemented in a later phase.

### Example UUID lookup

```js
const reference = await game.modules.get('swade-artifice-alchemy').api
  .componentReference('reagents/glimmer-shard');
console.log(reference);
console.log(await fromUuid(reference.uuid));
```

The exact document UUID is canonical and must not be regenerated. `data/component-index.json` contains all 268 IDs; `data/approved-recipe-references.json` preserves all 348 recipes' required component keys and costs. Source documents are in `data/components-*.json`; `design/` holds the prior masterwork and approved recipe data for later phases. These are not native recipe documents. The registry resolves source UUIDs; actual matching/consumption in Beaver will be validated during recipe implementation.

`data/masterwork-index.json` contains the 205 permanent masterwork IDs and UUIDs. `masterworkReference('base/long-sword')` returns the canonical lookup. The 348 approved recipe designs include 280 masterwork base references and 68 recipes that have no masterwork base; regression tests verify all linked base names and prices.

## Verification and tests

From module root (Node.js 22+ for tests only):

```powershell
npm test
```

The tests check manifest and ID uniqueness, tier prices, capacities, parent references, all recipe base references and costs, and SHA-256 checksums for both asset libraries. Mock Foundry tests exercise initialization, idempotence, conflicts, active-GM enforcement, partial-write recovery, and lock restoration. These are not a substitute for testing on licensed Foundry/SWADE. Live Foundry schema validation remains necessary. Review `CHANGELOG.md` for scope.

## Deploy after DEV validation

Stop the DEV Foundry server before copying the initialized `packs/` directories (never copy active LevelDB files). The full module directory with actual assets and native databases is the deployable payload. Back up the Ravage module folder first. Use your real Ravage data path, PM2 process name and account; none are assumed or embedded. Transfer the directory using scp/rsync, ensure ownership and permissions match the Foundry service account, restart the appropriate PM2 process, then verify the pack index and UUIDs from a GM browser. Linux paths are case-sensitive. A production deployment is not included in this phase.

## Repository and release

The repository is `villain4hire78/swade-artifice-alchemy`; `v0.2.1-dev.2` adds two curated masterwork images to the schema-validated v0.2.1-dev.1 build. In the target Foundry 14.371 / SWADE 6.0.4 DEV world, `initializeLibrary()` recreated all 473 Items after installation and `validateLibrary({ checkIcons: true })` passed across all 13 packs. GitHub Actions runs regression and artwork verification, updates manifest metadata from the release tag, and attaches `module.json` and `module.zip` (manifest at ZIP root). Stable packaging still requires final artwork and weights, attribution and distribution-rights review, and production acceptance. The workflow checks DB file presence, not live compendium contents.

### DEV prereleases via manifest

The MIT license applies to original software and associated documentation to the extent owned by the copyright holder. Third-party artwork and game-system material retain their respective rights; confirm redistribution permission before making the repository or assets public. The supplied Game-icons.net PNG artwork is bundled under its upstream license; see `THIRD-PARTY-NOTICES.md` and `assets/ATTRIBUTION.md`. Centralized author credits are included; original titles and any special source notices remain unverified.

The separate `prerelease.yml` workflow packages a published GitHub prerelease with mandatory component and masterwork asset verification but without requiring native LevelDB files. It retains the Windows staging utility, and the archive includes empty pack directories. Use a version-specific manifest for DEV prereleases, because GitHub's latest-release endpoint excludes prereleases. For `v0.2.1-dev.2`, use:

https://github.com/villain4hire78/swade-artifice-alchemy/releases/download/v0.2.1-dev.2/module.json

This version-specific address installs the DEV prerelease. Use Setup > Add-on Modules > Install Module > Manifest URL. The v0.2.0 preflight stopped before writing masterwork Items because SWADE represents weapon activities as Sets; v0.2.1-dev.1 fixes that comparison and adds a matching regression test. Bootstrap packages contain empty pack databases, so after installing or upgrading one, run `await game.modules.get("swade-artifice-alchemy").api.initializeLibrary()` and then `await game.modules.get("swade-artifice-alchemy").api.validateLibrary({ checkIcons: true })`. Back up locally initialized packs before upgrading if you need to preserve them. Stable releases continue to require bundled icons and compiled packs. The stable update endpoint is reserved for production releases.

### Compendium organization

All module packs are grouped under **SWADE Artifice & Alchemy** in the Compendium sidebar. Component packs are under **Crafting Components**; the three masterwork packs are under **Masterwork Items**. Foundry initializes manifest pack folders once per world; existing worlds may need a manual folder setup.


## v0.2.0 — masterwork library implementation

This repository snapshot includes draft masterwork document sources and bundled **provisional** artwork for the 205 approved masterwork base items:

- 66 masterwork weapons and ammunition
- 31 masterwork armor, barding, and shields
- 108 masterwork magic item bases

Curated artwork from the linked Drive library now replaces 169 masterwork icon paths (190 Item documents), including two semantically confirmed source matches. Fifteen unique paths remain provisional: seven ammunition images and eight magic-item base images. Source file IDs, match type, and provisional status are recorded in `data/masterwork-asset-map.json`; stable release packaging remains blocked until all masterwork sources are final.

The `v0.2.1-dev.1` hotfix changes runtime comparison for SWADE's `activities` SetField, so valid masterwork Items pass strict schema preflight and validation. It also adds regression coverage that simulates Foundry's Set-backed schema data. The `v0.2.1-dev.2` artwork update adds curated dice-bag and bracers icons while preserving their established asset paths.
