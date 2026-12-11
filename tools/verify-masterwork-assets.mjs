import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const root = new URL("../", import.meta.url);
const load = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));
const map = await load("data/masterwork-asset-map.json");
const hashes = await load("data/masterwork-asset-sha256.json");
assert.equal(new Set(map.map(a => a.destination)).size, map.length);
assert.equal(Object.keys(hashes).length, map.length);
for (const {destination} of map) {
    assert.match(destination, /^assets\/icons\/masterwork-(weapons|armor-shields|magic-items)\/[a-z0-9_\-]+\.png$/);
    const bytes = await readFile(new URL(destination, root));
    assert.equal(bytes.subarray(0,8).toString("hex"), "89504e470d0a1a0a", destination);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), hashes[destination], destination);
}
console.log(`Verified ${map.length} bundled masterwork PNG paths and SHA-256 hashes.`);
