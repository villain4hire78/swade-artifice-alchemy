const ID = 'swade-artifice-alchemy';
const PREFIX = `${ID}.`;
const root = `modules/${ID}/`;
let running = false;
let cachedCatalog;
const localize = (key, data) => data ? game.i18n.format(PREFIX + key, data) : game.i18n.localize(PREFIX + key);
const fail = (key, data) => new Error(localize(key, data));

function assertGM() {
  if (!game.ready || !game.user?.isGM) throw fail('GMOnly');
  if (game.system.id !== 'swade' || Number(game.version.split('.')[0]) !== 14 || foundry.utils.isNewerVersion('6.0.4', game.system.version)) throw fail('WrongSystem');
  if (game.users.activeGM?.id !== game.user.id) throw fail('ActiveGMOnly');
}

async function readJSON(path) {
  const response = await fetch(root + path, { cache: 'no-store' });
  if (!response.ok) throw fail('ReadFailed', { path, status: response.status });
  return response.json();
}

async function catalog() {
  if (!cachedCatalog) {
    const [packs, index] = await Promise.all([readJSON('data/masterwork-pack-index.json'), readJSON('data/masterwork-index.json')]);
    const sources = await Promise.all(packs.map(async p => ({ ...p, docs: await readJSON(p.source) })));
    const ids = new Set(); const keys = new Set();
    for (const p of sources) {
      if (!Number.isInteger(p.count) || p.docs.length !== p.count) throw fail('InvalidMasterworkCatalog', { detail: p.name });
      for (const d of p.docs) {
        const f = d.flags?.[ID]; const entry = index[f?.key];
        if (!f || ids.has(d._id) || keys.has(f.key) || !/^[A-Za-z0-9]{16}$/.test(d._id) || f.kind !== 'masterwork' || f.schemaVersion !== 1 || f.priceGp !== d.system.price || d.system.quantity !== 1 || !entry || entry.id !== d._id || entry.pack !== p.name || entry.uuid !== `Compendium.${ID}.${p.name}.Item.${d._id}`) throw fail('InvalidMasterworkCatalog', { detail: d.name });
        ids.add(d._id); keys.add(f.key);
      }
    }
    if (ids.size !== 205 || Object.keys(index).length !== ids.size) throw fail('InvalidMasterworkCatalog', { detail: '205' });
    cachedCatalog = { sources, index };
  }
  return cachedCatalog;
}

/** Stable lookup for approved masterwork base keys. Returns a copy. */
export async function masterworkReference(key) {
  const { index } = await catalog();
  return index[key] ? foundry.utils.deepClone(index[key]) : null;
}

function getPack(name) {
  const pack = game.packs.get(PREFIX + name);
  if (!pack || pack.documentName !== 'Item') throw fail('PackMissing', { pack: PREFIX + name });
  return pack;
}

function equalValue(actual, expected) {
  if (expected === null) return actual === null || actual === undefined;
  if (Array.isArray(expected)) {
    const values = actual instanceof Set ? [...actual] : actual;
    return Array.isArray(values) && values.length === expected.length && expected.every((value, index) => equalValue(values[index], value));
  }
  if (expected && typeof expected === 'object') return actual && typeof actual === 'object' && Object.keys(expected).every(key => equalValue(actual[key], expected[key]));
  return actual === expected;
}

function differences(doc, expected) {
  const fields = [];
  for (const key of ['name', 'type', 'img']) if (doc[key] !== expected[key]) fields.push(key);
  for (const [key, value] of Object.entries(expected.system)) if (!equalValue(doc.system?.[key], value)) fields.push(`system.${key}`);
  for (const [key, value] of Object.entries(expected.flags[ID])) if (!equalValue(doc.getFlag(ID, key), value)) fields.push(`flags.${key}`);
  if ((doc.effects?.length ?? 0) !== (expected.effects?.length ?? 0)) fields.push('effects');
  return fields;
}

/** Read persisted masterwork Items and optional icon paths; never modifies pack data. */
export async function validateMasterwork({ checkIcons = false } = {}) {
  assertGM();
  const { sources } = await catalog();
  const results = []; const problems = [];
  for (const p of sources) {
    const pack = getPack(p.name); const actual = await pack.getDocuments();
    const map = new Map(actual.map(d => [d.id, d])); const expectedIDs = new Set(p.docs.map(d => d._id)); let matched = 0;
    for (const d of p.docs) {
      const doc = map.get(d._id);
      if (!doc) { problems.push({ pack:p.name, id:d._id, name:d.name, issue:'missing' }); continue; }
      const fields = differences(doc, d);
      if (fields.length) problems.push({ pack:p.name, id:d._id, name:d.name, issue:'mismatch', fields:fields.join(', ') });
      else matched++;
    }
    for (const d of actual) if (!expectedIDs.has(d.id)) problems.push({ pack:p.name, id:d.id, name:d.name, issue:'unexpected' });
    results.push({ pack:p.name, expected:p.count, actual:actual.length, matched, locked:pack.locked });
  }
  if (checkIcons) {
    const icons = sources.flatMap(p => p.docs.map(d => d.img));
    for (let i = 0; i < icons.length; i += 12) await Promise.all(icons.slice(i, i + 12).map(path => new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve();
      image.onerror = () => { problems.push({ issue:'icon', path }); resolve(); };
      image.src = path;
    })));
  }
  const report = { ok:problems.length === 0, expected:205, actual:results.reduce((n, r) => n + r.actual, 0), packs:results, problems };
  console.table(results); if (problems.length) console.table(problems);
  return report;
}

/** Initialize missing masterwork Items with their approved IDs. Existing Items are never overwritten. */
export async function initializeMasterwork() {
  assertGM();
  if (running) throw fail('AlreadyRunning');
  running = true;
  try {
    const { sources } = await catalog(); const ItemClass = foundry.documents.Item.implementation; const work = [];
    for (const p of sources) {
      const pack = getPack(p.name); const current = await pack.getDocuments(); const existing = new Map(current.map(d => [d.id, d]));
      const expectedIDs = new Set(p.docs.map(d => d._id));
      for (const d of current) if (!expectedIDs.has(d.id)) throw fail('Conflict', { pack:p.name, name:d.name });
      const missing = [];
      for (const d of p.docs) {
        const old = existing.get(d._id);
        if (old) {
          if (differences(old, d).length) throw fail('Conflict', { pack:p.name, name:d.name });
          continue;
        }
        const source = foundry.utils.deepClone(d); const probe = new ItemClass(source, { pack:pack.collection, strict:true });
        const fields = differences(probe, d);
        if (probe.invalid || fields.length) {
          console.error(`${ID} | SWADE schema preflight`, { name:d.name, invalid:probe.invalid, fields, validationFailures:probe.validationFailures });
          throw fail('SchemaMismatch', { name:d.name, detail:fields.join(', ') || 'invalid document model; see console details' });
        }
        missing.push(source);
      }
      work.push({ pack, missing });
    }
    let created = 0;
    for (const { pack, missing } of work) {
      if (!missing.length) continue;
      const originallyLocked = pack.locked;
      try {
        if (originallyLocked) await pack.configure({ locked:false });
        for (let i = 0; i < missing.length; i += 25) {
          const batch = missing.slice(i, i + 25);
          const docs = await ItemClass.createDocuments(batch, { pack:pack.collection, keepId:true, renderSheet:false });
          const returned = new Set(docs.map(d => d.id));
          if (docs.length !== batch.length || batch.some(d => !returned.has(d._id))) throw fail('CreateMismatch', { pack:pack.collection });
          created += docs.length;
        }
      } finally { if (originallyLocked) await pack.configure({ locked:true }); }
    }
    const report = await validateMasterwork();
    if (!report.ok) throw fail('MasterworkValidationFailed');
    ui.notifications.info(localize('MasterworkInitialized', { created, total:report.actual }));
    console.info(`${ID} | masterwork`, { created, retained:205-created, report });
    return { created, retained:205-created, ...report };
  } catch (error) {
    console.error(`${ID} | masterwork`, error); ui.notifications.error(localize('InitializationFailed')); throw error;
  } finally { running = false; }
}
