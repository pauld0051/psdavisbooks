const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const APPLY = process.argv.includes("--apply");

const changes = new Map();
const errors = [];

console.log("========================================");
console.log("P. S. DAVIS BOOKS - SEO WARNING FIX");
console.log("========================================");
console.log("Mode: " + (APPLY ? "APPLY" : "PREVIEW"));
console.log("");

// ==========================================
// FILE HELPERS
// ==========================================

function getFile(file) {
  if (changes.has(file)) {
    return changes.get(file).updated;
  }

  return fs.readFileSync(path.join(ROOT, file), "utf8");
}

function saveChange(file, updated) {
  const original = changes.has(file)
    ? changes.get(file).original
    : fs.readFileSync(path.join(ROOT, file), "utf8");

  changes.set(file, {
    original,
    updated,
  });
}

function replaceExact(file, before, after, expected = 1) {
  try {
    const content = getFile(file);

    if (content.includes(after)) {
      const remaining = content.split(after).join("");

      if (!remaining.includes(before)) {
        console.log("SKIPPED: " + file);
        console.log("  Already corrected.");
        return;
      }
    }

    const count = content.split(before).length - 1;

    if (count !== expected) {
      errors.push(`${file}: Expected ${expected} matches, found ${count}`);
      return;
    }

    const updated = content.split(before).join(after);

    saveChange(file, updated);

    console.log(file);
    console.log("  BEFORE: " + before);
    console.log("  AFTER:  " + after);
    console.log("");
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
  }
}

// ==========================================
// 1. FIX MAIN PAGE HEADINGS
// ==========================================

replaceExact(
  "about.html",
  "<h2>About P. S. Davis</h2>",
  "<h1>About P. S. Davis</h1>",
);

replaceExact(
  "contact.html",
  "<h2>Get in Touch</h2>",
  '<h1 class="page-heading">Get in Touch</h1>',
);

replaceExact(
  "marketing.html",
  '<h2 id="marketing-heading">Marketing & Collaboration</h2>',
  '<h1 id="marketing-heading" class="page-heading">Marketing & Collaboration</h1>',
);

replaceExact(
  "news.html",
  "<h2>Latest News</h2>",
  '<h1 class="page-heading">Latest News</h1>',
);

// ==========================================
// 2. FIX NEWSLETTER HEADINGS
// ==========================================

const newsletters = [
  ["newsletter-aug-2026.html", "August Newsletter"],
  ["newsletter-dec-2025.html", "December Newsletter"],
  ["newsletter-mar-2026.html", "March Newsletter"],
  ["newsletter-nov-2025.html", "November Newsletter"],
  ["newsletter-sep-2026.html", "September Newsletter"],
];

for (const [file, heading] of newsletters) {
  replaceExact(
    file,
    `<h2 id="nl-title" class="center">${heading}</h2>`,
    `<h1 id="nl-title" class="center">${heading}</h1>`,
  );
}

// ==========================================
// 3. PRESERVE ABOUT PAGE STYLING
// ==========================================

try {
  const file = "css/news.css";
  const css = getFile(file);

  const nl = css.includes("\r\n") ? "\r\n" : "\n";

  replaceExact(
    file,
    ".about-text h2 {",
    ".about-text h1," + nl + ".about-text h2 {",
  );
} catch (error) {
  errors.push(error.message);
}

// ==========================================
// 4. PRESERVE OTHER PAGE HEADING STYLING
// ==========================================

try {
  const file = "css/news.css";
  const css = getFile(file);

  const nl = css.includes("\r\n") ? "\r\n" : "\n";

  const marker = "/* Main page headings: preserve former H2 appearance */";

  if (!css.includes(marker)) {
    const addition = [
      "",
      "",
      marker,
      "main h1.page-heading {",
      "    font-size: 1.5em;",
      "    font-weight: bold;",
      "    margin-block-start: 0.83em;",
      "    margin-block-end: 0.83em;",
      "}",
      "",
    ].join(nl);

    saveChange(file, css + addition);

    console.log(file + ": Added page-heading styling");
  } else {
    console.log(file + ": Page-heading styling already present");
  }
} catch (error) {
  errors.push(error.message);
}

// ==========================================
// 5. PRESERVE NEWSLETTER STYLING
// ==========================================

try {
  const file = "css/newsletter.css";
  const css = getFile(file);

  const nl = css.includes("\r\n") ? "\r\n" : "\n";

  replaceExact(
    file,
    ".news-container h2,",
    ".news-container h1," + nl + ".news-container h2,",
  );

  replaceExact(
    file,
    ".news-container h2 {",
    ".news-container h1," + nl + ".news-container h2 {",
  );
} catch (error) {
  errors.push(error.message);
}

// ==========================================
// 6. FIX NON-CANONICAL HOMEPAGE LINKS
// ==========================================

replaceExact("includes/header.html", 'href="index.html"', 'href="/"', 2);

replaceExact("404.html", 'href="index.html"', 'href="/"');

// ==========================================
// 7. VALIDATE HEADING CHANGES
// ==========================================

const headingFiles = [
  "about.html",
  "contact.html",
  "marketing.html",
  "news.html",
  ...newsletters.map((item) => item[0]),
];

for (const file of headingFiles) {
  try {
    const html = getFile(file);

    const headings = html.match(/<h1\b[^>]*>/gi) || [];

    if (headings.length !== 1) {
      errors.push(`${file}: Expected exactly one H1, found ${headings.length}`);
    }

    if (!/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html)) {
      errors.push(`${file}: No complete H1 element found`);
    }
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
  }
}

// ==========================================
// 8. REPORT AND APPLY
// ==========================================

console.log("");
console.log("========================================");
console.log("SUMMARY");
console.log("========================================");

const pending = [...changes.entries()].filter(
  ([file, change]) => change.original !== change.updated,
);

console.log("Files requiring changes: " + pending.length);
console.log("Errors: " + errors.length);

if (errors.length) {
  console.log("");
  console.log("VALIDATION ERRORS:");

  for (const error of errors) {
    console.log("  - " + error);
  }

  console.log("");
  console.log("No files modified.");

  process.exitCode = 1;
} else if (APPLY) {
  for (const [file, change] of pending) {
    fs.writeFileSync(path.join(ROOT, file), change.updated, "utf8");

    console.log("UPDATED: " + file);
  }

  console.log("");
  console.log(`Successfully updated ${pending.length} files.`);
} else {
  console.log("");

  for (const [file] of pending) {
    console.log("  READY: " + file);
  }

  console.log("");
  console.log("No files modified.");
  console.log("");
  console.log("To apply the changes:");
  console.log("node js/fix-seo-warnings.js --apply");
}

console.log("========================================");
