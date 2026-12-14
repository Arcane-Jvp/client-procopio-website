import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { publicArtFiles } from "./public-portfolio-art.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = resolve(process.argv[2] ?? join(root, "dist"));
const approvedAssets = JSON.parse(await readFile(new URL("./public-asset-manifest.json", import.meta.url), "utf8"));
const site = "https://procoopio.com.br";
// Publishing another case requires an intentional change to this contract.
const routes = ["1", "2", "3", "4", "5", "6", "7"];
const pages = new Map([
  ["index.html", `${site}/`],
  ...routes.map((id) => [`projetos/${id}.html`, `${site}/projetos/${id}`]),
]);

async function filesUnder(path) {
  const entries = await readdir(path, { withFileTypes: true });
  return (await Promise.all(entries.map((e) => {
    const child = join(path, e.name);
    assert.ok(e.isDirectory() || e.isFile(), `Unexpected entry: ${child}`);
    return e.isDirectory() ? filesUnder(child) : [child];
  }))).flat();
}

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const fileNames = (await filesUnder(dist)).map((file) => relative(dist, file).replaceAll("\\", "/"));
assert.deepEqual(fileNames.filter((p) => p.endsWith(".html")).sort(), [
  "404.html", ...pages.keys(),
].sort(), "HTML output must include only approved public routes and the 404 page");

const expectedDocuments = new Set(["404.html", ...pages.keys(), "robots.txt", "sitemap.xml"]);
const seenAssets = new Set();
const budgets = { js: 112 * 1024, css: 12 * 1024 };
const gzip = { js: 0, css: 0 };
const records = new Map();
for (const name of fileNames) {
  const bundle = /^assets\/index-[\w-]+\.(js|css)$/u.exec(name)?.[1];
  const font = /^assets\/(forma-djr-micro|obvia-medium)-[\w-]+\.otf$/u.exec(name)?.[1];
  const assetHash = approvedAssets.static[name] ?? publicArtFiles.get(name)?.sha ?? (font ? approvedAssets.fonts[font] : undefined);
  assert.ok(expectedDocuments.has(name) || bundle || assetHash, `Unapproved build file: ${name}`);
  const assetKey = font ?? bundle ?? name;
  assert.ok(!seenAssets.has(assetKey), `Duplicate public asset slot: ${assetKey}`);
  seenAssets.add(assetKey);
  const contents = await readFile(join(dist, name));
  assert.ok(contents.length, `Empty build output: ${name}`);
  if (assetHash) assert.equal(hash(contents), assetHash, `Unexpected content for approved asset: ${name}`);
  if (/\.(?:html|js|css|xml)$/iu.test(name)) {
    const string = contents.toString("utf8");
    assert.doesNotMatch(string, /figma-preview\/|VITE_SHOW_PORTFOLIO_DRAFTS/iu,
      `Preview-only route or asset in ${name}`);
    assert.doesNotMatch(string, /data:image\/(?:webp|avif|png|jpe?g|gif)[;,]/iu, `Unapproved inline raster asset in ${name}`);
    records.set(name, string);
  }
  if (name.endsWith(".js")) gzip.js += gzipSync(contents).length;
  if (name.endsWith(".css")) gzip.css += gzipSync(contents).length;
}
for (const name of [...Object.keys(approvedAssets.static), ...Object.keys(approvedAssets.fonts), ...publicArtFiles.keys()]) {
  assert.ok(seenAssets.has(name), `Missing approved asset: ${name}`);
}
for (const kind of ["js", "css"]) {
  assert.ok(gzip[kind] > 0 && gzip[kind] <= budgets[kind],
    `Compressed ${kind} budget: ${gzip[kind]} bytes (limit ${budgets[kind]})`);
}

const readField = (tag, key) => tag.match(new RegExp(`(?:^|\\s)${key}="([^"]*)"`, "iu"))?.[1];
function meta(html, key, kind = "name") {
  return [...html.matchAll(/<meta\b[^>]*>/giu)].map(([tag]) => tag)
    .filter((tag) => readField(tag, kind) === key).map((tag) => readField(tag, "content"));
}

const titles = new Set();
for (const [name, canonical] of pages) {
  const html = records.get(name);
  assert.doesNotMatch(html, /SEO_FALLBACK_START|SEO_FALLBACK_END/u, `Unrendered SEO: ${name}`);
  const links = [...html.matchAll(/<link\b[^>]*>/giu)].map(([tag]) => tag);
  assert.deepEqual(links.filter((tag) => readField(tag, "rel") === "canonical")
    .map((tag) => readField(tag, "href")), [canonical], name);
  assert.deepEqual(meta(html, "og:url", "property"), [canonical], name);
  assert.deepEqual(meta(html, "twitter:url"), [canonical], name);
  for (const values of [meta(html, "description"), meta(html, "og:title", "property"), meta(html, "og:image", "property")]) {
    assert.ok(values.length === 1 && values[0]?.trim(), `Missing or duplicate SEO field in ${name}`);
  }
  const title = [...html.matchAll(/<title\b[^>]*>([^<]+)<\/title>/giu)].map((m) => m[1]);
  assert.ok(title.length === 1 && !titles.has(title[0]), `Missing or duplicate title in ${name}`);
  titles.add(title[0]);
  assert.ok(!meta(html, "robots").some((v) => /noindex/iu.test(v)), `Public route noindexed: ${name}`);
  const preloads = links.filter((tag) => readField(tag, "rel") === "preload" && readField(tag, "as") === "image");
  assert.equal(preloads.length, name === "projetos/2.html" ? 0 : name === "index.html" ? 2 : 1, `Responsive image preload: ${name}`);
  if (preloads.length && name !== "index.html") {
    const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/giu)];
    assert.equal(scripts.length, 1, `Missing project JSON-LD in ${name}`);
    const { image } = JSON.parse(scripts[0][1]);
    assert.match(image, /^https:\/\//u, `Non-absolute JSON-LD image in ${name}`);
    assert.equal(image, meta(html, "og:image", "property")[0], `Inconsistent project image in ${name}`);
    assert.equal(new URL(image).pathname, readField(preloads[0], "href"), `JSON-LD points away from the poster: ${name}`);
  }
  const expectedPreloads = name === "index.html" ? ["cover-mobile", "cover-desktop"]
    : [{ "projetos/1.html": "baby-poster", "projetos/3.html": "porsche-poster", "projetos/4.html": "hazard-poster", "projetos/5.html": "tfi-poster", "projetos/6.html": "duda-poster", "projetos/7.html": "time-poster" }[name]].filter(Boolean);
  for (const [index, tag] of preloads.entries()) {
    const href = readField(tag, "href");
    assert.equal(publicArtFiles.get(href?.slice(1))?.name, expectedPreloads[index], `Incorrect artwork preload: ${name}`);
    if (name === "index.html") assert.equal(readField(tag, "media"),
      index === 0 ? "(width &lt; 48rem)" : "(width &gt;= 48rem)");
  }
}

assert.deepEqual(meta(records.get("404.html"), "robots"), ["noindex, nofollow"]);
const sitemap = records.get("sitemap.xml");
assert.ok(sitemap, "Missing sitemap.xml");
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((m) => m[1]);
assert.equal(locations.filter((u) => u === `${site}/`).length, 1);
assert.deepEqual(locations.filter((u) => u.includes("/projetos/")).sort(), routes.map((id) => `${site}/projetos/${id}`));
const robots = await readFile(join(dist, "robots.txt"), "utf8");
assert.ok(robots.split(/\r?\n/u).some((line) => line === `Sitemap: ${site}/sitemap.xml`));
console.log(`Public build OK: ${pages.size} indexable pages, 404 excluded from index, only approved assets; gzip JS ${gzip.js} B, CSS ${gzip.css} B.`);
