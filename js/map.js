document.addEventListener("DOMContentLoaded", () => {
  const link = document.getElementById("open-map");
  if (!link || typeof HTMLDialogElement === "undefined") return;
  const dialog = document.createElement("dialog");
  dialog.className = "map-dialog";
  dialog.setAttribute("aria-label", "Full-resolution map of Teloshka");
  dialog.innerHTML = '<button type="button" class="map-dialog-close" aria-label="Close map">Close ×</button><img alt="Full-resolution map of Teloshka"><p><a target="_blank" rel="noopener">Open original in a new tab to zoom</a></p>';
  document.body.append(dialog);
  const image = dialog.querySelector("img");
  dialog.querySelector("a").href = link.href;
  link.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !dialog.showModal) return;
    e.preventDefault();
    image.src = link.href;
    dialog.showModal();
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => link.focus());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
});
