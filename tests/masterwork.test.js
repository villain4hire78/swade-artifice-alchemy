import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeMasterwork, validateMasterwork, masterworkReference } from '../scripts/masterwork.js';
import { initializeLibrary, validateLibrary } from '../scripts/library.js';

const ID = 'swade-artifice-alchemy';
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const manifest = read('module.json'); const packageMeta = read('package.json'); const packIndex = read('data/masterwork-pack-index.json'); const refs = read('data/masterwork-index.json');
const docs = packIndex.flatMap(pack => read(pack.source)); const byKey = new Map(docs.map(doc => [doc.flags[ID].key, doc]));
const expectedCounts = { 'masterwork-weapons':66, 'masterwork-armor-shields':31, 'masterwork-magic-items':108 };
const artwork = read('data/masterwork-asset-map.json'); const artworkByPath = new Map(artwork.map(entry => [entry.destination, entry]));

test('manifest registers masterwork packs beneath the expected folder and preserves all canonical references', () => {
  assert.equal(manifest.version, packageMeta.version); assert.equal(manifest.compatibility.minimum, '14');
  assert.equal(manifest.packs.length, 13); assert.equal(docs.length, 205); assert.equal(new Set(docs.map(doc => doc._id)).size, 205);
  assert.equal(Object.keys(refs).length, 205);
  const folder = manifest.packFolders[0].folders.find(entry => entry.name === 'Masterwork Items');
  assert.deepEqual(folder.packs, Object.keys(expectedCounts));
  for (const pack of packIndex) {
    const entries = read(pack.source); assert.equal(entries.length, expectedCounts[pack.name]); assert.equal(pack.count, entries.length);
    assert.ok(manifest.packs.some(entry => entry.name === pack.name && entry.type === 'Item' && entry.system === 'swade'));
    for (const doc of entries) {
      const flags = doc.flags[ID]; const ref = refs[flags.key];
      assert.match(doc._id, /^[A-Za-z0-9]{16}$/); assert.equal(flags.kind, 'masterwork'); assert.equal(flags.schemaVersion, 1);
      assert.equal(doc.system.quantity, 1); assert.equal(doc.system.price, flags.priceGp); assert.ok(flags.priceGp >= flags.normalPriceGp);
      const source = artworkByPath.get(flags.plannedIcon); assert.ok(source, flags.plannedIcon);
      assert.equal(flags.provisionalArtwork, source.provisional); assert.equal(flags.artworkSource, source.provisional ? 'generated-draft' : 'google-drive-curated');
      assert.deepEqual(ref, { id:doc._id, pack:pack.name, uuid:`Compendium.${ID}.${pack.name}.Item.${doc._id}` });
      assert.match(doc.type, /^(weapon|armor|shield|gear)$/); assert.equal(doc.img, `modules/${ID}/${flags.plannedIcon}`);
    }
  }
  for (const path of ['data/masterwork-weapons.json', 'data/masterwork-armor-shields.json']) {
    for (const doc of read(path)) {
      const flags = doc.flags[ID]; assert.equal(flags.weightProvisional, false, `${doc.name} should have a verified equipment weight`);
      assert.match(flags.sourceReference, /^(Compendium\.swade-fantasy-companion\.|Fantasy Companion p\.55 barding table)/, `${doc.name} needs its source reference`);
    }
  }
  for (const doc of read('data/masterwork-magic-items.json')) assert.equal(doc.flags[ID].weightProvisional, true, `${doc.name} needs a verified weight source`);
  assert.equal(artworkByPath.get('assets/icons/masterwork-magic-items/dice_bag.png').matchType, 'semantic');
  assert.equal(artworkByPath.get('assets/icons/masterwork-magic-items/bracers.png').matchType, 'semantic');
});

test('all 348 approved crafting recipe base references and base prices resolve exactly', () => {
  const design = read('design/Recipe-Catalog-Revised.json'); const recipes = design.recipes;
  assert.equal(recipes.length, 348);
  let linked = 0;
  for (const recipe of recipes) {
    if (recipe.base === null) { assert.equal(recipe.baseGp, 0, recipe.name); continue; }
    linked++;
    const base = byKey.get(recipe.base); assert.ok(base, `${recipe.name}: ${recipe.base}`);
    assert.equal(recipe.baseName, base.name, recipe.name); assert.equal(recipe.baseGp, base.system.price * (recipe.baseQuantity ?? 1), recipe.name);
  }
  assert.equal(linked, 280);
});

test('masterwork ammunition retains native SWADE gear ammunition fields', () => {
  const weapons = read('data/masterwork-weapons.json');
  const ammunition = weapons.filter(doc => doc.system.isAmmo === true);
  assert.equal(weapons.filter(doc => doc.type === 'weapon').length, 59);
  assert.equal(ammunition.length, 7);
  for (const item of ammunition) {
    assert.equal(item.type, 'gear', item.name);
    assert.equal(item.system.equippable, false, item.name);
    assert.equal(item.system.quantity, 1, item.name);
  }
});

class MockItem {
  constructor(data) {
    const clone = structuredClone(data);
    if (Array.isArray(clone.system?.activities)) clone.system.activities = new Set(clone.system.activities);
    Object.assign(this, clone); this.id = this._id;
  }
  getFlag(namespace, key) { return this.flags?.[namespace]?.[key]; }
  static async createDocuments(data, options) {
    assert.equal(options.keepId, true); const pack = game.packs.get(options.pack); assert.equal(pack.locked, false);
    const created = data.map(doc => new MockItem(doc)); pack.docs.push(...created); return created;
  }
}
class MockPack {
  constructor(name) { this.collection = `${ID}.${name}`; this.documentName = 'Item'; this.locked = true; this.docs = []; }
  async getDocuments() { return this.docs; }
  async configure({ locked }) { this.locked = locked; }
}
function mock() {
  const componentPacks = read('data/pack-index.json');
  globalThis.game = { ready:true, version:'14.371', system:{ id:'swade', version:'6.0.4' }, user:{ id:'gm', isGM:true }, users:{ activeGM:{ id:'gm' } },
    modules:new Map(['beavers-crafting','beavers-system-interface','bsa-swade'].map(id => [id,{ active:true, version:'1.0.0' }])),
    packs:new Map([...componentPacks, ...packIndex].map(pack => [`${ID}.${pack.name}`, new MockPack(pack.name)])), i18n:{ localize:key => key, format:(key, data) => `${key}${JSON.stringify(data)}` } };
  globalThis.foundry = { documents:{ Item:{ implementation:MockItem } }, utils:{ deepClone:structuredClone, isNewerVersion:(a,b) => a.localeCompare(b, undefined, { numeric:true }) > 0 } };
  globalThis.ui = { notifications:{ info:() => {}, error:() => {} } };
  globalThis.fetch = async path => ({ ok:true, json:async() => read(path.replace(`modules/${ID}/`, '')) });
}

test('masterwork lookup returns a defensive copy and initializer creates, resumes, and validates permanent IDs', async () => {
  mock();
  const ref = await masterworkReference('base/long-sword'); assert.equal(ref.id, refs['base/long-sword'].id);
  ref.id = 'not-the-canonical-id'; assert.equal((await masterworkReference('base/long-sword')).id, refs['base/long-sword'].id);
  assert.equal(await masterworkReference('base/not-listed'), null);
  assert.equal((await validateMasterwork()).actual, 0);
  const created = await initializeMasterwork(); assert.equal(created.created, 205); assert.equal(created.ok, true);
  assert.ok([...game.packs.values()].filter(pack => pack.collection.includes('masterwork-')).every(pack => pack.locked));
  assert.equal((await initializeMasterwork()).created, 0);
  const pack = game.packs.get(`${ID}.masterwork-weapons`); pack.docs.pop(); assert.equal((await initializeMasterwork()).created, 1);
  pack.docs[0].system.price += 1; await assert.rejects(initializeMasterwork(), /Conflict/); pack.docs[0].system.price -= 1;
  pack.docs.pop(); const original = MockItem.createDocuments; MockItem.createDocuments = async () => { throw Error('mock failure'); };
  try { await assert.rejects(initializeMasterwork(), /mock failure/); assert.equal(pack.locked, true); }
  finally { MockItem.createDocuments = original; }
  assert.equal((await initializeMasterwork()).created, 1); assert.equal((await validateMasterwork()).ok, true);
});

test('combined library API reports components and masterwork together', async () => {
  mock();
  const initialized = await initializeLibrary(); assert.equal(initialized.created, 473); assert.equal(initialized.expected, 473); assert.equal(initialized.ok, true);
  const report = await validateLibrary(); assert.equal(report.expected, 473); assert.equal(report.actual, 473); assert.equal(report.ok, true);
});
