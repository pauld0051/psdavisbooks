(() => {
  const carousel = document.getElementById("book-carousel");
  const track = carousel?.querySelector(".carousel-track");
  const items = [...(track?.querySelectorAll(".carousel-item") || [])];
  const prev = document.getElementById("prev"), next = document.getElementById("next");
  if (!track || !items.length || !prev || !next) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0, paused = reduced.matches, hovering = false, focusInside = false;
  carousel.setAttribute("role", "region");
  carousel.setAttribute("aria-label", "Featured books");
  carousel.setAttribute("aria-roledescription", "carousel");
  const pause = document.createElement("button");
  pause.type = "button";
  pause.className = "carousel-pause";
  const status = document.createElement("span");
  status.className = "visually-hidden";
  status.setAttribute("aria-live", "polite");
  (carousel.closest(".carousel-container") || carousel).after(pause, status);
  const sync = () => { pause.textContent = paused ? "Play book slideshow" : "Pause book slideshow"; };
  function show(n, manual = false) {
    index = (n + items.length) % items.length;
    track.style.transform = "translateX(" + (-100 * index) + "%)";
    items.forEach((item, i) => {
      item.inert = i !== index;
      item.setAttribute("aria-hidden", String(i !== index));
    });
    if (manual) status.textContent = "Book " + (index + 1) + " of " + items.length + ": " + (items[index].querySelector("h3")?.textContent || "");
  }
  prev.addEventListener("click", () => show(index - 1, true));
  next.addEventListener("click", () => show(index + 1, true));
  pause.addEventListener("click", () => { paused = !paused; sync(); });
  carousel.addEventListener("mouseenter", () => hovering = true);
  carousel.addEventListener("mouseleave", () => hovering = false);
  carousel.addEventListener("focusin", () => focusInside = true);
  carousel.addEventListener("focusout", e => { if (!carousel.contains(e.relatedTarget)) focusInside = false; });
  reduced.addEventListener("change", e => { if (e.matches) { paused = true; sync(); } });
  show(0); sync();
  setInterval(() => { if (!paused && !hovering && !focusInside && !document.hidden) show(index + 1); }, 8000);
})();
