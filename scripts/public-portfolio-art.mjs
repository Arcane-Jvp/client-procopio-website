import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const inventory = JSON.parse(await readFile(new URL("../src/data/publicPortfolioArt.json", import.meta.url), "utf8"));
export const publicArtFiles = new Map(Object.entries(inventory).map(([name, sha]) => {
  assert.match(name, /^(?:about|cover|baby|porsche|hazard|tfi|duda|time)-[a-z0-9-]+$/u, `Unapproved art slot: ${name}`);
  assert.match(sha, /^[0-9a-f]{64}$/u, `Invalid hash for ${name}`);
  return [`portfolio-art/${name}.${sha.slice(0, 12)}.webp`, { name, sha }];
}));

export async function emitPublicPortfolioArt(dist) {
  await mkdir(new URL("portfolio-art/", dist), { recursive: true });
  for (const [destination, { name, sha }] of publicArtFiles) {
    const source = new URL(`../src/assets/figma-preview/${name}.webp`, import.meta.url);
    const buffer = await readFile(source);
    assert.equal(createHash("sha256").update(buffer).digest("hex"), sha, `Unapproved art contents: ${name}`);
    assert.equal(buffer.subarray(0, 4).toString(), "RIFF", `Invalid WebP: ${name}`);
    assert.equal(buffer.subarray(8, 12).toString(), "WEBP", `Invalid WebP: ${name}`);
    await writeFile(new URL(destination, dist), buffer);
  }
}
