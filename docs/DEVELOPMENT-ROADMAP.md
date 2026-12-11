# SWADE Artifice & Alchemy Development Roadmap

## Project baseline

- Repository: [villain4hire78/swade-artifice-alchemy](https://github.com/villain4hire78/swade-artifice-alchemy)
- Active branch: `main`
- Current published version: `v0.1.0` prerelease
- Working target: Foundry VTT 14.371 and SWADE 6.0.4
- License: MIT for original code and documentation, with separate third-party artwork licensing and attribution.
- Approval gate: Jeremy's approval is required before committing, pushing, tagging, or publishing a release.

The authoritative mechanics source is **Artifice & Alchemy — Ranked Crafting System.md**. The SWADE Fantasy Companion is a secondary source for mundane item statistics and system conventions. Beaver's Crafting, Beaver's System Interface, the Beaver SWADE adapter, and Better Rolls must be inspected at their actual supported APIs before integration. Preserve approved content and every predetermined document ID and UUID.

## Final content scope

| Content | Documents | Compendiums |
|---|---:|---:|
| Crafting components | 268 | 10 |
| Masterwork base items | 205 | 3 |
| Finished enchanted items | 348 | 17 |
| Crafting recipes | 348 | 17 |
| **Total** | **1,169** | **47** |

The approved finished item set contains 210 progressive, 34 signature, 36 hybrid, and 68 consumable items. S-Grade Relics are quest upgrades, not ordinary reproducible recipes. Do not duplicate Fantasy Companion magical items as recipes.

All compendiums are organized under **SWADE Artifice & Alchemy**, with sections for **Crafting Components**, **Masterwork Items**, **Enchanted Items**, and **Crafting Recipes**.

## Version roadmap

### v0.1.0 — Crafting Component Library — published prerelease

268 component Items in 10 compendiums, bundled component artwork, permanent UUIDs, initialization and validation APIs, and a prerelease workflow. The repository roadmap records prior successful live initialization and validation in Foundry 14.371 / SWADE 6.0.4.

### v0.2.0 — Masterwork Item Library — DEV prerelease; v0.2.1-dev.1 hotfix

Implemented locally on `main`:

- 66 weapons and ammunition, 31 armor/barding/shields, and 108 exceptional mundane magic item bases.
- Three registered Item compendiums under **Masterwork Items**, with 205 permanent document IDs and UUIDs.
- `initializeMasterwork()`, `validateMasterwork()`, and `masterworkReference()`; combined `initializeLibrary()` and `validateLibrary()` APIs.
- Approved recipe cross-reference checks for 280 masterwork bases and their quantity-adjusted prices across 348 recipes.
- Automated tests, artwork checksums, and DEV/stable release workflow checks.
- 167 exact-name curated artwork files integrated (188 documents use those shared paths). Seventeen unmatched paths remain provisional: seven ammunition icons and ten magic-item icons.

Known acceptance limits:

- The 97 weapon, ammunition, armor, barding, and shield weights have explicit Fantasy Companion Item UUID or barding-table references. The 108 magic-item base weights remain marked provisional because the approved catalog does not substantiate them. Verify against an authoritative source before changing values; do not infer weights from icon names.
- Curated artwork metadata records Drive file IDs and source folders, but individual Game-icons.net author/title attribution and redistribution rights still need confirmation. Provisional images are development assets, not final release art.
- The v0.2.0 DEV prerelease is published. In the user's Foundry world, the component initializer successfully created and validated all 268 components. Masterwork preflight then stopped before writing any masterwork documents because SWADE's `activities` field is a `SetField` while the source JSON stores it as an array.
- The v0.2.1-dev.1 hotfix is published; it treats those equivalent values consistently and exercises Set-backed activities in tests. It must be installed and rerun in the user's DEV world before masterwork live acceptance is claimed. The existing 268 component documents should be preserved and validated on retry.
- Native masterwork LevelDB contents and sample Item inspection remain unverified.

### v0.3.0 — Enchanted Item Library

Implement the 348 approved finished items with correct SWADE Item types, descriptions, prices, grade metadata, enchantment specifications, activation requirements, artwork, and permanent UUIDs. Avoid duplicate official Fantasy Companion magic items.

### v0.4.0 — Crafting Recipe Library

Implement 348 recipes using Beaver's verified recipe schema; link component, masterwork, and finished-item UUIDs; encode quantities, skills, ranks, costs, outputs, and checks; validate materials and calculated costs.

### v0.5.0 — Mechanical Automation

Implement applicable Active Effects, attribute/skill and combat adjustments, granted Edges, powers, conditional effects, ammunition behavior, and equip/unequip handling. Integrate Better Rolls only where needed.

### v0.6.0 — Advanced Crafting Mechanics

Implement crafting progress and extended rolls, Master Artificer progression, reservoirs and recharge, duration/Raise amplifiers, modifier matrices, limited-use enchantments, channeling, Focus/Wellspring, and custom power modifiers. Prefer verified Beaver's Crafting support where it fits.

### v0.7.0 — Relic System

Implement quest-only components, eligible-item upgrades, reservoirs/recharge, anti-magic immunity, dramatic tasks, and Relic metadata. Keep Relics outside ordinary recipes.

### v0.8.0 — User Interface

Build only the required crafting and Artificer management UI, using ApplicationV2, HandlebarsApplicationMixin, and DialogV2. Reuse existing Beaver interfaces where they suffice.

### v0.9.0 — Integration and Quality Assurance

Test IDs/UUIDs, native schemas, artwork, quantities, recipe prices, crafting outcomes, permissions, multiplayer, activation, equip state, recharge, migration, dependency compatibility, path casing, and performance. Resolve production blockers.

### v1.0.0 — Production Release

Release the full 1,169-document, 47-compendium library with final artwork and rights/attribution, working crafting automation, complete documentation, downloadable package and manifest, and successful production acceptance.

## Development and release practice

- Work on `main`; preserve canonical content and IDs.
- Make concrete changes and run regression and asset checks for each implementation phase.
- Keep README, CHANGELOG, tests, manifest, and workflows synchronized.
- Distinguish automated tests from live Foundry validation. Report live acceptance only after it has been performed and observed.
- DEV prereleases may use bootstrap packs; stable releases require populated native LevelDB packs and no provisional masterwork artwork. A workflow's file-presence checks are not a substitute for validating actual compendium contents.
- Do not commit, push, tag, or publish before Jeremy's approval.

## Current v0.2.0 review checklist

- [x] Register the three masterwork compendiums and folder organization.
- [x] Add masterwork initialization, validation, lookup, and combined-library APIs.
- [x] Preserve masterwork IDs and validate approved recipe references and prices.
- [x] Add automated regression and asset integrity checks.
- [x] Integrate available exact-match curated artwork and identify unmatched icons.
- [ ] Confirm the 17 unmatched art files or replace them with approved final art.
- [ ] Verify individual artwork attribution and distribution rights.
- [ ] Establish authoritative weights for magic-item bases; keep unsupported values flagged provisional.
- [x] Install the DEV package into Foundry 14.371 / SWADE 6.0.4 and initialize/validate the 10 component compendiums.
- [ ] Install v0.2.1-dev.1, then initialize and validate the 3 masterwork compendiums alongside the existing components; inspect sample Items and verify native LevelDB packs.
- [x] Review and approve the v0.2.0 implementation, commit, push, and initial DEV prerelease.
