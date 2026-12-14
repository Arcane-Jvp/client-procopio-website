import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = resolve(process.argv[2] ?? join(root, "dist"));
const site = "https://procoopio.com.br";
// Publishing another case requires an intentional change to this contract.
const routes = ["1", "2", "3", "4"];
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

const previewFiles = await filesUnder(join(root, "src/assets/figma-preview"));
const artFiles = previewFiles.filter((file) => /\.(?:webp|png|jpe?g|svg|gif|avif)$/iu.test(file));
const previewHashes = new Set(await Promise.all(artFiles.map(async (file) => hash(await readFile(file)))));
const budgets = { js: 112 * 1024, css: 12 * 1024 };
const gzip = { js: 0, css: 0 };
const records = new Map();
for (const name of fileNames) {
  assert.doesNotMatch(name, /(?:figma-preview|\.(?:map|fig|pdf)$)/iu, `Private or debug file: ${name}`);
  const contents = await readFile(join(dist, name));
  assert.ok(contents.length, `Empty build output: ${name}`);
  assert.ok(!previewHashes.has(hash(contents)), `Local artwork copied into build: ${name}`);
  if (/\.(?:html|js|css|xml)$/iu.test(name)) {
    const string = contents.toString("utf8");
    assert.doesNotMatch(string, /figma-preview\/|VITE_SHOW_PORTFOLIO_DRAFTS|\/projetos\/(?:5|6|7)(?=[/?#"'\s<`]|$)/iu,
      `Preview-only route or asset in ${name}`);
    records.set(name, string);
  }
  if (name.endsWith(".js")) gzip.js += gzipSync(contents).length;
  if (name.endsWith(".css")) gzip.css += gzipSync(contents).length;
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
  assert.equal(preloads.length, name === "projetos/2.html" ? 0 : 1, `Responsive image preload: ${name}`);
  for (const tag of preloads) {
    assert.match(readField(tag, "imagesrcset") ?? "", /\/media\/.*\s\d+w/u);
    assert.ok(readField(tag, "imagesizes"), `Missing preload sizes for ${name}`);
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
console.log(`Public build OK: ${pages.size} indexable pages, 404 excluded from index, ${artFiles.length} local assets excluded; gzip JS ${gzip.js} B, CSS ${gzip.css} B.`);
