import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const checkAssets = (mapPath, hashPath, expression, total) => {
  const map = read(mapPath); const hashes = read(hashPath);
  assert.equal(map.length, total); assert.equal(new Set(map.map(asset => asset.destination)).size, total); assert.equal(Object.keys(hashes).length, total);
  for (const { destination } of map) {
    assert.match(destination, expression);
    const bytes = readFileSync(new URL(`../${destination}`, import.meta.url));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', destination);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hashes[destination], destination);
  }
};

test('component assets have valid paths, PNG signatures, and recorded SHA-256 hashes', () => {
  checkAssets('data/asset-map.json', 'data/asset-sha256.json', /^assets\/icons\/[a-z0-9-]+\/[a-z0-9_-]+\.png$/, 268);
});
test('masterwork assets have valid paths, PNG signatures, and recorded SHA-256 hashes', () => {
  checkAssets('data/masterwork-asset-map.json', 'data/masterwork-asset-sha256.json', /^assets\/icons\/masterwork-(weapons|armor-shields|magic-items)\/[a-z0-9_-]+\.png$/, 184);
  const map = read('data/masterwork-asset-map.json');
  const curated = map.filter(asset => !asset.provisional && asset.sourceDriveFileId);
  assert.equal(curated.length, 169);
  assert.equal(new Set(curated.map(asset => asset.sourceDriveFileId)).size, 168);
  assert.equal(map.filter(asset => asset.provisional && !asset.sourceDriveFileId).length, 15);
  assert.equal(map.filter(asset => asset.matchType === 'semantic').length, 2);
});
