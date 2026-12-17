document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("sneakModal");
  const openBtn = document.getElementById("openModalBtn");
  const closeBtn = document.getElementById("closeModalBtn");
  const modalImage = document.getElementById("modalImage");
  const prevBtn = document.getElementById("prevImage");
  const nextBtn = document.getElementById("nextImage");

  if (!modal || !openBtn || !closeBtn || !modalImage || !prevBtn || !nextBtn) return;
  // Detect WebP support
  function supportsWebP(callback) {
    const img = new Image();
    img.onload = () => callback(img.width > 0 && img.height > 0);
    img.onerror = () => callback(false);
    img.src =
      "data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEALkA0YAAA/v8=";
  }

  supportsWebP(function (isSupported) {
    const ext1 = isSupported ? "webp" : "png";
    const ext2 = isSupported ? "webp" : "jpg";

    const images = [
      `images/books/the-seekers-wrath/Deyra-(1).${ext1}`,
      `images/books/the-seekers-wrath/the-seekers-wrath(1).${ext1}`,
      `images/books/the-seekers-wrath/beach4.${ext1}`,
      `images/books/the-seekers-wrath/Paul-Davis(Deyra1).${ext2}`,
    ];

    let currentIndex = 0;

    function updateModalImage(index) {
      modalImage.src = images[index];
      modalImage.alt = ["Deyra artwork", "The Seeker’s Wrath artwork", "Saylong grieving artwork", "Alternate Deyra artwork"][index];
    }

    openBtn.addEventListener("click", () => {
      modal.style.display = "block";
      updateModalImage(currentIndex);
      closeBtn.focus();
    });

    closeBtn.addEventListener("click", () => {
      if (modal.style.display === "block") { modal.style.display = "none"; openBtn.focus(); }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && modal.style.display === "block") {
        const controls = [closeBtn, prevBtn, nextBtn];
        if (e.shiftKey && document.activeElement === controls[0]) { e.preventDefault(); controls[2].focus(); }
        else if (!e.shiftKey && document.activeElement === controls[2]) { e.preventDefault(); controls[0].focus(); }
      }
      if (e.key === "Escape") {
        if (modal.style.display === "block") { modal.style.display = "none"; openBtn.focus(); }
      }
    });

    window.addEventListener("click", (e) => {
      if (e.target === modal) {
        if (modal.style.display === "block") { modal.style.display = "none"; openBtn.focus(); }
      }
    });

    prevBtn.addEventListener("click", () => {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      updateModalImage(currentIndex);
    });

    nextBtn.addEventListener("click", () => {
      currentIndex = (currentIndex + 1) % images.length;
      updateModalImage(currentIndex);
    });
  });
});
