import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeComponents, validateComponents, componentReference, checkEnvironment } from '../scripts/components.js';
const ID='swade-artifice-alchemy';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const manifest=read('module.json'); const packIndex=read('data/pack-index.json'); const refs=read('data/component-index.json');
const docs=packIndex.flatMap(p=>read(p.source)); const byKey=new Map(docs.map(d=>[d.flags[ID].key,d]));
const expected={ 'components-catalysts':90,'components-reagents':5,'components-binders':30,'components-amplifiers':5,'components-matrices':5,'components-catalyst-doses':90,'components-reagent-dust':5,'components-amplifier-essences':5,'components-vessels':20,'components-relics':13 };
const prices={ 'components-catalysts':[500,1000,2000,4000,8000],'components-reagents':[300,600,1200,2400,4800],'components-binders':[200,400,800,1600,3200],'components-amplifiers':[500,1000,2000,4000,8000],'components-matrices':[150,400,700,900,1000],'components-catalyst-doses':[15,30,45,60,75],'components-reagent-dust':[10,20,30,40,50],'components-amplifier-essences':[20,40,100,200,400],'components-vessels':[5,10,25,50,100]};
test('manifest, all 268 IDs, SWIDs, tier prices, and flags',()=>{
  assert.equal(manifest.id,ID);assert.equal(manifest.compatibility.minimum,'14');assert.equal(manifest.packs.length,10);assert.equal(docs.length,268);
  assert.equal(new Set(docs.map(d=>d._id)).size,268); assert.equal(new Set(docs.map(d=>d.system.swid)).size,268);
  assert.equal(Object.keys(refs).length,268);
  for(const p of packIndex){const items=read(p.source);assert.equal(items.length,expected[p.name]);assert.equal(p.count,items.length);assert.ok(manifest.packs.some(m=>m.name===p.name&&m.type==='Item'&&m.system==='swade'));
    for(const d of items){const f=d.flags[ID];assert.match(d._id,/^[a-zA-Z0-9]{16}$/);assert.match(d.system.swid,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.equal(d.type,'gear');assert.equal(d.system.quantity,1);assert.equal(d.system.price,f.priceGp);assert.equal(refs[f.key].uuid,`Compendium.${ID}.${p.name}.Item.${d._id}`);
      if(p.name==='components-relics'){assert.equal(f.grade,'S');assert.equal(f.rankNumber,null);assert.equal(f.questOnly,true);assert.equal(f.priceGp,f.relicRole==='Reagent'?50000:25000);}
      else {assert.equal(f.grade,'EDCBA'[f.rankNumber-1]);assert.equal(f.priceGp,prices[p.name][f.rankNumber-1]);assert.equal(f.questOnly,false);}
      if(p.name==='components-reagents')assert.equal(f.reservoirPP,[10,25,50,80,100][f.rankNumber-1]);
      if(p.name==='components-matrices')assert.equal(f.modifierPP,[1,3,6,9,12][f.rankNumber-1]);
      if(f.parentComponentKey){const parent=byKey.get(f.parentComponentKey);assert.ok(parent);assert.equal(parent.flags[ID].rankNumber,f.rankNumber);}
    }
  }
});
test('approved recipe references and price totals',()=>{
  const recipes=read('data/approved-recipe-references.json');assert.equal(recipes.length,348);
  for(const recipe of recipes){let price=0;for(const [key,qty] of Object.entries(recipe.componentInputs)){assert.ok(byKey.has(key),key);assert.ok(Number.isInteger(qty)&&qty>0);price+=byKey.get(key).system.price*qty;}assert.equal(price,recipe.componentsGp,recipe.name);}
});
test('asset map contains 268 unique targets and 173 original PNG paths',()=>{
  const map=read('data/asset-map.json');assert.equal(map.length,268);assert.equal(new Set(map.map(a=>a.destination)).size,268);assert.equal(new Set(map.map(a=>a.source)).size,173);
  const targets=new Set(map.map(a=>`modules/${ID}/${a.destination}`));for(const d of docs)assert.ok(targets.has(d.img));
});
// Mock Foundry's public interfaces, not its actual schema/backend. Live DEV test is mandatory.
class MockItem {
  constructor(data){Object.assign(this,structuredClone(data));this.id=this._id;}
  getFlag(namespace,key){return this.flags?.[namespace]?.[key];}
  static async createDocuments(data,opts){assert.equal(opts.keepId,true);const pack=game.packs.get(opts.pack);assert.equal(pack.locked,false);const created=data.map(d=>new MockItem(d));pack.docs.push(...created);return created;}
}
class MockPack {
  constructor(name){this.collection=ID+'.'+name;this.documentName='Item';this.locked=true;this.docs=[];}
  async getDocuments(){return this.docs;}
  async configure({locked}){this.locked=locked;}
}
function mock(){
  globalThis.game={ready:true,version:'14.371',system:{id:'swade',version:'6.0.4'},user:{id:'gm',isGM:true},users:{activeGM:{id:'gm'}},modules:new Map(['beavers-crafting','beavers-system-interface','bsa-swade'].map(id=>[id,{active:true,version:'1.0.0'}])),packs:new Map(packIndex.map(p=>[ID+'.'+p.name,new MockPack(p.name)])),i18n:{localize:k=>k,format:(k,v)=>k+JSON.stringify(v)}};
  globalThis.foundry={documents:{Item:{implementation:MockItem}},utils:{deepClone:structuredClone,isNewerVersion:(a,b)=>a.localeCompare(b,undefined,{numeric:true})>0}};
  globalThis.ui={notifications:{info:()=>{},error:()=>{}}};
  globalThis.fetch=async path=>({ok:true,json:async()=>read(path.replace(`modules/${ID}/`,''))});
}
test('GM initializer writes once, preserves IDs and lock state, refuses conflict and non-GM, resumes partial creation',async()=>{
  mock(); assert.deepEqual(checkEnvironment().missing,[]);
  assert.equal((await validateComponents()).actual,0);
  const ref=await componentReference('reagents/glimmer-shard');assert.equal(ref.id,refs['reagents/glimmer-shard'].id);ref.id='bad';assert.equal((await componentReference('reagents/glimmer-shard')).id,refs['reagents/glimmer-shard'].id);
  const first=await initializeComponents();assert.equal(first.created,268);assert.equal(first.ok,true);assert.ok([...game.packs.values()].every(p=>p.locked));
  assert.equal((await initializeComponents()).created,0);
  const p=game.packs.get(ID+'.components-catalysts');p.docs.pop();assert.equal((await initializeComponents()).created,1);
  p.docs[0].system.price++;await assert.rejects(initializeComponents(),/Conflict/);p.docs[0].system.price--;
  game.user.isGM=false;await assert.rejects(initializeComponents(),/GMOnly/);game.user.isGM=true;
  game.users.activeGM.id='other';await assert.rejects(initializeComponents(),/ActiveGMOnly/);game.users.activeGM.id='gm';
  p.docs.pop();const original=MockItem.createDocuments;MockItem.createDocuments=async()=>{throw Error('mock failure');};try{await assert.rejects(initializeComponents(),/mock failure/);assert.equal(p.locked,true);}finally{MockItem.createDocuments=original;}
  assert.equal((await initializeComponents()).created,1);assert.equal((await validateComponents()).ok,true);
});
