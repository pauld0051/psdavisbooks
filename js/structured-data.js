(() => {
  "use strict";

  function addStructuredData() {
    const site = "https://psdavisbooks.com";
    const authorId = `${site}/#author`;
    const websiteId = `${site}/#website`;

    let page;

    // Homepage has its own static structured data.
    // Do not add structured data to utility pages.

    const excludedPages = [
      "index.html",
      "404.html",
      "thank-you.html",
      "header.html",
      "footer.html",
    ];

    

    // Prevent duplicate structured data.

    if (document.getElementById("psdavis-structured-data")) {
      return;
    }

    // Read the existing canonical URL.

    const canonical = document.querySelector('link[rel="canonical"]');

    if (!canonical) {
      return;
    }

    let canonicalUrl;

    try {
      canonicalUrl = new URL(canonical.href);
    } catch {
      return;
    }

    if (canonicalUrl.origin !== site) {
      return;
    }

    const pageUrl = canonicalUrl.href;
    page = canonicalUrl.pathname.split("/").pop() || "index.html";
    if (excludedPages.includes(page)) return;
    // Static JSON-LD is authoritative where present.
    if ([...document.querySelectorAll('script[type="application/ld+json"]')].some(tag => {
      try { JSON.parse(tag.textContent); return true; } catch { return false; }
    })) return;

    // AUTHOR INFORMATION

    const author = {
      "@type": "Person",
      "@id": authorId,
      name: "P. S. Davis",
      url: `${site}/about.html`,
      jobTitle: "Author",
    };

    // BOOK SERIES

    const essenceWars = {
      "@type": "BookSeries",
      "@id": `${site}/#the-essence-wars`,
      name: "The Essence Wars",
      author: {
        "@id": authorId,
      },
    };

    // ==========================================
    // CENTRAL BOOK DATABASE
    // Add future published books here.
    // ==========================================

    const books = {
      "the-seekers-wrath.html": {
        name: "The Seeker's Wrath",
        datePublished: "2025-06-30",
      },

      "the-essence-wars-book-one.html": {
        name: "An Envious God",
        datePublished: "2025-11-30",
        isPartOf: essenceWars,
      },

      "the-essence-wars-book-two.html": {
        name: "The Anvil and the Throne",
        datePublished: "2026-09-30",
        isPartOf: essenceWars,
      },

      "the-white-beast-of-trie.html": {
        name: "The White Beast of Trie",
        datePublished: "2026-03-25",
      },
    };

    // ==========================================
    // READ EXISTING PAGE INFORMATION
    // ==========================================

    const description = document
      .querySelector('meta[name="description"]')
      ?.content?.trim();

    const pageAuthor = document
      .querySelector('meta[name="author"]')
      ?.content?.trim();

    const heading = document
      .querySelector("main h1, article h1")
      ?.textContent?.trim();

    let schema = null;

    // ==========================================
    // INDIVIDUAL BOOK PAGES
    // ==========================================

    if (Object.prototype.hasOwnProperty.call(books, page)) {
      schema = {
        "@type": "Book",
        "@id": `${pageUrl}#book`,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        author: author,
        inLanguage: "en",
        genre: "Fantasy",
        ...books[page],
      };
    }

    // ==========================================
    // AUTHOR PROFILE
    // ==========================================
    else if (page === "about.html") {
      schema = {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        name: "About P. S. Davis",
        url: pageUrl,
        mainEntity: author,
        isPartOf: {
          "@id": websiteId,
        },
      };
    }

    // ==========================================
    // BLOG LANDING PAGE
    // ==========================================
    else if (page === "blog.html") {
      schema = {
        "@type": "Blog",
        "@id": `${pageUrl}#blog`,
        name: "P. S. Davis Blog",
        url: pageUrl,
        author: author,
      };
    }

    // ==========================================
    // INDIVIDUAL BLOG POSTS
    // ==========================================
    else if (
      (page.startsWith("blog-") ||
        canonicalUrl.pathname.startsWith("/blog/")) &&
      pageAuthor === "P. S. Davis" &&
      heading
    ) {
      schema = {
        "@type": "BlogPosting",
        "@id": `${pageUrl}#article`,
        headline: heading,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        author: author,
        inLanguage: "en",
        isPartOf: {
          "@id": `${site}/blog.html#blog`,
        },
      };
    }

    // ==========================================
    // NEWSLETTERS
    // ==========================================
    else if (
      (page.startsWith("newsletter-") ||
        canonicalUrl.pathname.startsWith("/newsletters/")) &&
      pageAuthor === "P. S. Davis" &&
      heading
    ) {
      schema = {
        "@type": "Article",
        "@id": `${pageUrl}#newsletter`,
        headline: heading,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        author: author,
        inLanguage: "en",
      };
    }

    // ==========================================
    // CONTACT PAGE
    // ==========================================
    else if (page === "contact.html") {
      schema = {
        "@type": "ContactPage",
        "@id": `${pageUrl}#contact`,
        name: "Contact P. S. Davis",
        url: pageUrl,
        about: author,
      };
    }

    // Do not incorrectly classify unknown pages
    // or books written by other authors.

    if (!schema) {
      return;
    }

    const image = document.querySelector('meta[property="og:image"]')?.content;
    if (image && /^(Book|BlogPosting|Article)$/.test(schema["@type"])) schema.image = image;
    const published = document.querySelector('meta[property="article:published_time"]')?.content;
    if (published && !Number.isNaN(Date.parse(published)) && /^(BlogPosting|Article)$/.test(schema["@type"])) schema.datePublished = published;
    // Include the existing SEO description.

    if (description) {
      schema.description = description;
    }

    // ==========================================
    // INSERT JSON-LD INTO DOCUMENT HEAD
    // ==========================================

    const script = document.createElement("script");

    script.id = "psdavis-structured-data";
    script.type = "application/ld+json";

    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      ...schema,
    });

    document.head.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addStructuredData, {
      once: true,
    });
  } else {
    addStructuredData();
  }
})();
