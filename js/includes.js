document.addEventListener("DOMContentLoaded", async () => {
  const includes = [...document.querySelectorAll("[data-include]")];
  await Promise.allSettled(includes.map(async el => {
    try {
      const response = await fetch(el.dataset.include);
      if (!response.ok) throw new Error("HTTP " + response.status);
      el.innerHTML = await response.text();
    } catch (error) {
      console.error("Could not load site navigation:", error);
      const a = document.createElement("a");
      a.href = "/";
      a.textContent = "Return to the homepage";
      el.replaceChildren(a);
    }
  }));
  const main = document.querySelector("main");
  if (main) {
    main.id ||= "main-content";
    main.tabIndex = -1;
    const skip = document.createElement("a");
    skip.href = "#" + main.id;
    skip.className = "skip-link";
    skip.textContent = "Skip to main content";
    document.body.prepend(skip);
  }
  const year = document.getElementById("copyright-year");
  if (year) year.textContent = new Date().getFullYear();
  const nav = document.getElementById("mainNav");
  const toggle = document.getElementById("navToggle");
  if (nav && toggle) {
    toggle.addEventListener("click", () => {
      const opened = nav.classList.toggle("active");
      toggle.setAttribute("aria-expanded", String(opened));
    });
    const disclosures = [...nav.querySelectorAll(".nav-disclosure")];
    function setOpen(button, open) {
      button.setAttribute("aria-expanded", String(open));
      button.closest(".dropdown").classList.toggle("is-open", open);
      if (!open) delete button.dataset.pinned;
    }
    disclosures.forEach(button => {
      const dropdown = button.closest(".dropdown");
      button.addEventListener("click", event => {
        const open = button.getAttribute("aria-expanded") !== "true" || (event.detail > 0 && button.dataset.pinned !== "true");
        disclosures.forEach(b => setOpen(b, b === button && open));
        if (open) button.dataset.pinned = "true";
      });
      dropdown.addEventListener("mouseenter", () => {
        if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
          disclosures.forEach(b => setOpen(b, b === button));
        }
      });
      dropdown.addEventListener("mouseleave", () => {
        if (!dropdown.contains(document.activeElement)) setOpen(button, false);
      });
      dropdown.addEventListener("focusout", event => {
        if (!dropdown.contains(event.relatedTarget)) setOpen(button, false);
      });
      dropdown.addEventListener("keydown", event => {
        if (event.key === "Escape") { setOpen(button, false); button.focus(); }
      });
    });
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        disclosures.forEach(b => setOpen(b, false));
        nav.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    nav.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("active")) {
        nav.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    nav.querySelectorAll("a[href]").forEach(a => {
      const url = new URL(a.href);
      if (url.origin === location.origin && url.pathname === location.pathname && !url.hash)
        a.setAttribute("aria-current", "page");
    });
  }
  const user = "p.s.davis", domain = "psdavisbooks.com";
  const email = user + "@" + domain;
  const text = document.getElementById("email");
  if (text) {
    const a = document.createElement("a");
    a.href = "mailto:" + email;
    a.textContent = user + "(at)" + domain.replace(".", "(dot)");
    text.replaceChildren(a);
  }
  const icon = document.getElementById("email-icon-wrapper");
  if (icon) {
    icon.innerHTML = '<i class="fa-solid fa-envelope" aria-hidden="true"></i>';
    icon.href = "mailto:" + email;
    icon.setAttribute("aria-label", "Email P. S. Davis");
    icon.title = "Email P. S. Davis";
  }
  if (typeof FontAwesome !== "undefined") FontAwesome.dom.i2svg();
  const modal = document.getElementById("newsletter-modal");
  const open = document.getElementById("open-newsletter-modal");
  const close = document.getElementById("close-newsletter-modal");
  if (modal && open && close) {
    function closeModal() {
      modal.classList.add("hidden");
      open.focus();
    }
    open.addEventListener("click", event => {
      event.preventDefault();
      modal.classList.remove("hidden");
      modal.querySelector('input[type="email"]').focus();
    });
    close.addEventListener("click", closeModal);
    modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
    modal.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); closeModal(); }
      if (event.key === "Tab") {
        const controls = [...modal.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])")];
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
  }
  // Native submission is intentional: cross-origin no-cors fetch cannot tell
  // whether the receiving server actually stored the subscriber.
  document.querySelectorAll(".newsletter-form").forEach(form => {
    const field = form.querySelector('input[type="email"]');
    const consent = form.querySelector('input[name="consent"]');
    if (!field || !consent) return;
    field.required = true;
    field.setAttribute("aria-label", "Email address");
    field.autocomplete = "email";
    consent.required = true;
    form.method = "POST";
    form.removeAttribute("target");
    form.removeAttribute("novalidate");
    form.addEventListener("submit", event => {
      field.value = field.value.trim();
      if (!form.checkValidity()) { event.preventDefault(); form.reportValidity(); return; }
      const button = form.querySelector('button[type="submit"], input[type="submit"]');
      if (button) button.disabled = true;
      const status = document.createElement("p");
      status.className = "newsletter-submit-status";
      status.setAttribute("role", "status");
      status.textContent = "Sending your request. Please wait for the newsletter service's response.";
      form.append(status);
    });
    // Restore the submit control if the reader returns via Back.
    window.addEventListener("pageshow", () => {
      form.querySelectorAll('[type="submit"]').forEach(button => button.disabled = false);
      form.querySelectorAll(".newsletter-submit-status").forEach(status => status.remove());
    });
  });
});
(() => {
  const script = document.createElement("script");
  script.id = "structured-data-loader";
  script.src = "/js/structured-data.js";
  script.async = true;
  document.head.appendChild(script);
})();
