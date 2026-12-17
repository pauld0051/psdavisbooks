const fs = require("node:fs");
const path = require("node:path");

const SITE_URL = "https://psdavisbooks.com";
const ROOT_DIR = path.resolve(__dirname, "..");
const IGNORE_DIRS = new Set([
  ".git", ".github", ".vscode", "node_modules", "scripts", "styles", "css",
  "js", "images", "img", "fonts", "assets", "includes", "partials", "templates",
  "www",
]);
const IGNORE_FILES = new Set([
  "404.html", "thank-you.html", "zoho-domain-verification.html",
]);

function attribute(tag, name) {
  const pattern = new RegExp(
    "\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s\"'<>]+))", "i"
  );
  const match = tag.match(pattern);
  return match ? match[1] ?? match[2] ?? match[3] : null;
}

function escapeXml(str) {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function walk(root, dir = root) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name.toLowerCase())) result.push(...walk(root, fullPath));
    } else if (entry.isFile() && /\.html$/i.test(entry.name)) {
      const lower = entry.name.toLowerCase();
      if (!IGNORE_FILES.has(lower) && !/^yandex_[a-z0-9]+\.html$/i.test(lower)
          && !/^google[a-z0-9]+\.html$/i.test(lower)) {
        result.push(path.relative(root, fullPath).replace(/\\/g, "/"));
      }
    }
  }
  return result;
}

function expectedUrl(relative) {
  // Keep the real .html URLs. Only index.html represents a directory root.
  const urlPath = relative.replace(/(^|\/)index\.html$/i, "$1");
  return SITE_URL + "/" + urlPath.split("/").map(encodeURIComponent).join("/");
}

function generate(root = ROOT_DIR) {
  const entries = [];
  const seen = new Set();
  for (const file of walk(root).sort()) {
    const fullPath = path.join(root, ...file.split("/"));
    const source = fs.readFileSync(fullPath, "utf8")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "");
    const head = source.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1];
    if (!head) throw new Error("Missing HTML head: " + file);
    const metas = head.match(/<meta\b[^>]*>/gi) || [];
    if (metas.some(tag =>
      ["robots", "googlebot", "bingbot"].includes((attribute(tag, "name") || "").toLowerCase())
      && /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(attribute(tag, "content") || "")
    )) continue;
    if (metas.some(tag => (attribute(tag, "http-equiv") || "").toLowerCase() === "refresh")) continue;
    const canonicalTags = (head.match(/<link\b[^>]*>/gi) || [])
      .filter(tag => (attribute(tag, "rel") || "").toLowerCase().split(/\s+/).includes("canonical"));
    const expected = expectedUrl(file);
    const canonical = canonicalTags.length === 1 ? attribute(canonicalTags[0], "href") : null;
    if (canonical !== expected) {
      throw new Error("Canonical mismatch in " + file + "\nExpected: " + expected +
        "\nFound: " + (canonical || "missing or duplicate canonical link"));
    }
    if (seen.has(canonical)) throw new Error("Duplicate canonical URL: " + canonical);
    seen.add(canonical);
    entries.push({ loc: canonical, lastmod: fs.statSync(fullPath).mtime.toISOString().split("T")[0] });
  }
  if (!entries.length) throw new Error("No indexable pages found.");
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map(({loc, lastmod}) => "  <url>\n    <loc>" + escapeXml(loc) +
      "</loc>\n    <lastmod>" + lastmod + "</lastmod>\n  </url>").join("\n") +
    "\n</urlset>\n";
  return { xml, entries };
}

if (require.main === module) {
  try {
    const { xml, entries } = generate();
    fs.writeFileSync(path.join(ROOT_DIR, "sitemap.xml"), xml, "utf8");
    console.log("sitemap.xml generated with " + entries.length + " canonical URLs");
  } catch (error) {
    console.error("Sitemap not changed: " + error.message);
    process.exitCode = 1;
  }
}

module.exports = { generate, expectedUrl };
