# SWADE – Artifice & Alchemy

**Version:** 0.1.0 (DEV foundation; not a published release)

Ranked crafting content for SWADE using Jeremy Colantonio's Artifice & Alchemy rules. The Fantasy Companion is not an authority for magical item design. This phase delivers ten component pack definitions and 268 native SWADE Gear document sources, a deterministic UUID registry, approved-recipe references, icon staging and an explicit GM-only initializer. No crafting automation or recipes are exposed in Foundry yet.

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
| Total | 268 |

The 20 alternate reagent designs are intentionally excluded as prescribed by the ruleset. The 13 Relic components use bookkeeping values, `questOnly: true`, Grade S, and no ordinary Rank number. The metadata is not a purchase-prevention hook. All components have quantity 1, numeric price in gp, weight 0 (rules specify no weights; provisional), are not ammunition, not equippable, and not arcane devices. Bare reagents have their power-stone capacity recorded, but are not implemented as operational power stones yet. Catalog coverage that uses the obsolete term "brand" is described as a Trapping rather than a free mechanical bonus, consistent with the Trappings rule. No source mechanics were added.

## DEV installation (Windows)

This is a **bootstrap package**, not a precompiled content release. The ZIP contains `swade-artifice-alchemy/` at its root. There are ten empty pack directories; Foundry creates and writes their actual LevelDB databases when initialized. The offline environment cannot access the licensed server or install the official CLI; no fabricated database files are included. All 268 required component icon paths are bundled in this ZIP, copied byte-for-byte from 173 original PNGs supplied via Google Drive. No Drive access is required for installation.

1. Stop the local Foundry server if replacing any module directory, and back up an existing directory first. For a fresh installation, extract the ZIP into the Data/modules folder. The final manifest must be `Data/modules/swade-artifice-alchemy/module.json`, not a nested duplicate module directory.
2. Artwork is already bundled. No icon-copy step is required. Developers can optionally run `node tools/verify-assets.mjs` from the repository root to check PNG signatures and SHA-256 hashes. The PowerShell staging tool remains available for future asset maintenance. The other 37 future pack asset folders are reserved but empty.

3. Start Foundry; return to Setup and launch a disposable SWADE DEV world. Install/enable the required Beaver modules and enable SWADE – Artifice & Alchemy. Check the F12 console. Use one GM session only; avoid concurrent initialization in multiple tabs. Hard refresh after script changes; restart the world for manifest changes.
4. Open F12 as active GM and run:

```js
const aa = game.modules.get('swade-artifice-alchemy').api;
console.log(aa.checkEnvironment());
await aa.initializeComponents();
await aa.validateComponents({ checkIcons: true });
```

Expected first run: `created: 268`, `retained: 0`, `actual: 268`, `ok: true`. Subsequent run: `created: 0`, `retained: 268`, `ok: true`. Initializer performs no automatic writes on ready; it only creates missing documents with `keepId: true`, in batches of 25. It refuses altered or extra documents, and restores each pack's previous lock state even after an error. A partial write can be resumed if completed records still match. It does not delete, overwrite, or copy existing world/actor Items. Do not run it in production for the first time without DEV validation. If the empty packs are not visible, inspect the module manifest and setup logs; don't create world-level substitutes (wrong UUIDs).

5. In the Compendium sidebar, open Artifice & Alchemy > Crafting Components. Check reagent capacity, catalyst family, prices and icons. Drag a few gear Items to a test Actor and confirm price/quantity and images; change quantity and check the expected behavior. Repeat as a player with access to the packs. Beaver recipe consumption is not exercised until that phase, but test that a normal gear item can be selected in a disposable Beaver recipe. Delete only the disposable test recipe after the test. No production data needed.

### Example UUID lookup

```js
const reference = await game.modules.get('swade-artifice-alchemy').api
  .componentReference('reagents/glimmer-shard');
console.log(reference);
console.log(await fromUuid(reference.uuid));
```

The exact document UUID is canonical and must not be regenerated. `data/component-index.json` contains all 268 IDs; `data/approved-recipe-references.json` preserves all 348 recipes' required component keys and costs. Source documents are in `data/components-*.json`; `design/` holds the prior masterwork and approved recipe data for later phases. These are not native recipe documents. The registry resolves source UUIDs; actual matching/consumption in Beaver will be validated during recipe implementation.

## Verification and tests

From module root (Node.js 22+ for tests only):

```powershell
npm test
```

The tests check manifest and ID uniqueness, tier prices, capacities, parent references, recipe reference and materials totals, and icon map coverage. Mock Foundry tests exercise initial creation, idempotence, conflict handling, active-GM enforcement, interrupted creation and lock restoration. These are not a substitute for testing on licensed Foundry/SWADE. PowerShell staging has not been executed in this Linux environment. Component weights, purchase enforcement and actual power-stone actions are deferred. Review `CHANGELOG.md` for scope.

## Deploy after DEV validation

Stop the DEV Foundry server before copying the initialized `packs/` directories (never copy active LevelDB files). The full module directory with actual assets and native databases is the deployable payload. Back up the Ravage module folder first. Use your real Ravage data path, PM2 process name and account; none are assumed or embedded. Transfer the directory using scp/rsync, ensure ownership and permissions match the Foundry service account, restart the appropriate PM2 process, then verify the pack index and UUIDs from a GM browser. Linux paths are case-sensitive. A production deployment is not included in this phase.

## Repository and release

Repository intended for `villain4hire78/swade-artifice-alchemy`. No remote repository, commit, tag, or release has been created. URLs in the manifest are placeholders for that intended repo, not live install endpoints. The included GitHub Actions workflow validates the existence of staged icons, initialized LevelDB and the MIT LICENSE, runs tests, updates manifest metadata from the release tag, and attaches `module.json` and `module.zip` (manifest at ZIP root). Before release, review the contents and complete the artwork attribution audit and confirm game-content distribution rights, run live validation, stop Foundry and commit the native pack files and staged icons. The workflow only checks DB file presence, not live contents. Do not publish until the user approves. Suggested commit: `feat: initialize ranked crafting component library`.

### DEV prereleases via manifest

The MIT license applies to original software and associated documentation to the extent owned by the copyright holder. Third-party artwork and game-system material retain their respective rights; confirm redistribution permission before making the repository or assets public. The supplied Game-icons.net PNG artwork is bundled under its upstream license; see `THIRD-PARTY-NOTICES.md` and `assets/ATTRIBUTION.md`. Centralized author credits are included; original titles and any special source notices remain unverified.

The separate `prerelease.yml` workflow packages a published GitHub prerelease with mandatory bundled icon verification but without requiring native LevelDB files. It retains the Windows staging utility, and the archive includes empty pack directories. Use a version-specific manifest for DEV prereleases, because GitHub's latest-release endpoint excludes prereleases. For the first tag `v0.1.0`, use:

https://github.com/villain4hire78/swade-artifice-alchemy/releases/download/v0.1.0/module.json

This address is not live until a prerelease has been published and its workflow succeeds. Use Setup > Add-on Modules > Install Module > Manifest URL. After installation, follow the GM initialization steps above. Back up locally initialized packs before upgrading the bootstrap package; updates may replace module files. Stable releases continue to require bundled icons and compiled packs. The stable update endpoint is reserved for production releases.

### Compendium organization

All module packs are grouped under **SWADE Artifice & Alchemy** in the Compendium sidebar, with the initial ten packs in **Crafting Components**. Future masterwork, finished item and recipe packs will use subfolders under the same root. Foundry initializes manifest pack folders once per world; existing worlds may need a manual folder rename.


## v0.2.0 draft — masterwork artwork integration

This repository snapshot includes draft masterwork document sources and bundled **provisional** artwork for the 205 approved masterwork base items:

- 66 masterwork weapons and ammunition
- 31 masterwork armor, barding, and shields
- 108 masterwork magic item bases

The masterwork icons are development placeholders generated locally and bundled at their final module paths so that document image references can be validated now. They are not the final curated Game-icons.net masterwork set.
