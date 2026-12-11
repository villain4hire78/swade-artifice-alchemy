const ID = 'swade-artifice-alchemy';
const PREFIX = `${ID}.`;
const REQUIRED = ['beavers-crafting', 'beavers-system-interface', 'bsa-swade'];
const root = `modules/${ID}/`;
let running = false;
let cachedCatalog;
const localize = (key, data) => data ? game.i18n.format(PREFIX + key, data) : game.i18n.localize(PREFIX + key);
const fail = (key, data) => new Error(localize(key, data));
/** No writes; returns the currently active compatibility stack. */
export function checkEnvironment() {
  return { core: game.version, system: game.system.id, systemVersion: game.system.version,
    dependencies: Object.fromEntries([...REQUIRED, 'betterrolls-swade2'].map(id => [id, { active: !!game.modules.get(id)?.active, version: game.modules.get(id)?.version ?? null }])),
    missing: REQUIRED.filter(id => !game.modules.get(id)?.active) };
}
function assertGM() {
  if (!game.ready || !game.user?.isGM) throw fail('GMOnly');
  if (game.system.id !== 'swade' || Number(game.version.split('.')[0]) !== 14) throw fail('WrongSystem');
  if (foundry.utils.isNewerVersion('6.0.4', game.system.version)) throw fail('WrongSystem');
  // Explicit invocation only, by the active GM. Prevent simultaneous pack writes by other GMs.
  if (game.users.activeGM?.id !== game.user.id) throw fail('ActiveGMOnly');
}
async function readJSON(path) {
  const response = await fetch(root + path, { cache: 'no-store' });
  if (!response.ok) throw fail('ReadFailed', { path, status: response.status });
  return response.json();
}
async function catalog() {
  if (!cachedCatalog) {
    const [packs, index] = await Promise.all([readJSON('data/pack-index.json'), readJSON('data/component-index.json')]);
    const sources = await Promise.all(packs.map(async p => ({...p, docs: await readJSON(p.source)})));
    const ids = new Set(); const keys = new Set();
    for (const p of sources) {
      if (p.docs.length !== p.count) throw fail('InvalidCatalog', { detail: p.name });
      for (const d of p.docs) {
        const f = d.flags?.[ID]; const entry = index[f?.key];
        if (!f || ids.has(d._id) || keys.has(f.key) || !/^[A-Za-z0-9]{16}$/.test(d._id) || d.type !== 'gear' || entry?.id !== d._id || entry.pack !== p.name || entry.uuid !== `Compendium.${ID}.${p.name}.Item.${d._id}` || d.system.quantity !== 1 || d.system.price !== f.priceGp) throw fail('InvalidCatalog', { detail: d.name });
        ids.add(d._id); keys.add(f.key);
      }
    }
    if (ids.size !== 268 || Object.keys(index).length !== ids.size) throw fail('InvalidCatalog', { detail: '268' });
    cachedCatalog = { sources, index };
  }
  return cachedCatalog;
}
/** Stable lookup for later recipe generation. Returns a copy, not mutable internal state. */
export async function componentReference(key) {
  const { index } = await catalog();
  return index[key] ? foundry.utils.deepClone(index[key]) : null;
}
function getPack(name) {
  const pack = game.packs.get(PREFIX + name);
  if (!pack || pack.documentName !== 'Item') throw fail('PackMissing', { pack: PREFIX + name });
  return pack;
}
function differences(doc, expected) {
  const f = doc.getFlag(ID, 'key');
  const fields = [];
  if (f !== expected.flags[ID].key) fields.push('key');
  if (doc.type !== expected.type) fields.push('type');
  if (doc.name !== expected.name) fields.push('name');
  if (doc.img !== expected.img) fields.push('img');
  for (const k of ['price','quantity','swid','category','weight','isAmmo','isArcaneDevice','equippable']) if (doc.system[k] !== expected.system[k]) fields.push(`system.${k}`);
  for (const [k,v] of Object.entries(expected.flags[ID])) if (doc.getFlag(ID,k) !== v && !(v === null && doc.getFlag(ID,k) === undefined)) fields.push(`flags.${k}`);
  return fields;
}
/** Read and validate persisted documents and optional icon paths; never modifies data. */
export async function validateComponents({ checkIcons = false } = {}) {
  assertGM();
  const { sources } = await catalog();
  const results = []; const problems = [];
  for (const p of sources) {
    const pack = getPack(p.name);
    const actual = await pack.getDocuments();
    const map = new Map(actual.map(d => [d.id, d]));
    const expectedIDs = new Set(p.docs.map(d => d._id));
    let matched = 0;
    for (const d of p.docs) {
      const doc = map.get(d._id);
      if (!doc) { problems.push({pack:p.name,id:d._id,name:d.name,issue:'missing'}); continue; }
      const fields = differences(doc, d);
      if (fields.length) problems.push({pack:p.name,id:d._id,name:d.name,issue:'mismatch',fields:fields.join(', ')});
      else matched++;
    }
    for (const d of actual) if (!expectedIDs.has(d.id)) problems.push({pack:p.name,id:d.id,name:d.name,issue:'unexpected'});
    results.push({pack:p.name,expected:p.count,actual:actual.length,matched,locked:pack.locked});
  }
  if (checkIcons) {
    const icons = sources.flatMap(p => p.docs.map(d => d.img));
    // Limit requests to 12 at a time; use actual browser image decoding rather than HEAD.
    for (let i=0;i<icons.length;i+=12) {
      await Promise.all(icons.slice(i,i+12).map(path => new Promise(resolve => {
        const image = new Image();
        image.onload = () => resolve();
        image.onerror = () => { problems.push({issue:'icon',path}); resolve(); };
        image.src = path;
      })));
    }
  }
  const report = { ok: problems.length === 0, expected: 268, actual:results.reduce((n,r)=>n+r.actual,0), packs:results, problems };
  console.table(results); if (problems.length) console.table(problems);
  return report;
}
/** Initialize missing component documents with their approved IDs. Existing docs are never overwritten. */
export async function initializeComponents() {
  assertGM();
  if (running) throw fail('AlreadyRunning');
  running = true;
  try {
    const { sources } = await catalog();
    const ItemClass = foundry.documents.Item.implementation;
    const work = [];
    // Preflight all packs and construct missing documents before any persistent writes.
    for (const p of sources) {
      const pack = getPack(p.name);
      const current = await pack.getDocuments();
      const existing = new Map(current.map(d=>[d.id,d]));
      const expectedIDs = new Set(p.docs.map(d=>d._id));
      for (const d of current) if (!expectedIDs.has(d.id)) throw fail('Conflict',{pack:p.name,name:d.name});
      const missing = [];
      for (const d of p.docs) {
        const old = existing.get(d._id);
        if (old) {
          if (differences(old,d).length) throw fail('Conflict',{pack:p.name,name:d.name});
          continue;
        }
        const source = foundry.utils.deepClone(d);
        const probe = new ItemClass(source, {pack:pack.collection, strict:true});
        if (probe.invalid || differences(probe,d).length) throw fail('SchemaMismatch',{name:d.name});
        missing.push(source);
      }
      work.push({pack, missing});
    }
    let created = 0;
    for (const {pack,missing} of work) {
      if (!missing.length) continue;
      const originallyLocked = pack.locked;
      try {
        if (originallyLocked) await pack.configure({locked:false});
        for (let i=0;i<missing.length;i+=25) {
          const batch = missing.slice(i,i+25);
          const docs = await ItemClass.createDocuments(batch,{pack:pack.collection,keepId:true,renderSheet:false});
          const returned = new Set(docs.map(d=>d.id));
          if (docs.length !== batch.length || batch.some(d=>!returned.has(d._id))) throw fail('CreateMismatch',{pack:pack.collection});
          created += docs.length;
        }
      } finally {
        if (originallyLocked) await pack.configure({locked:true});
      }
    }
    const report = await validateComponents();
    if (!report.ok) throw fail('ValidationFailed');
    ui.notifications.info(localize('Initialized',{created,total:report.actual}));
    console.info(`${ID} |`, {created, retained:268-created, report});
    return {created,retained:268-created,...report};
  } catch (error) {
    console.error(`${ID} |`, error);
    ui.notifications.error(localize('InitializationFailed'));
    throw error;
  } finally { running = false; }
}
