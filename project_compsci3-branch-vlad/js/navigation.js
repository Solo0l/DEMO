// navigation setup
const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
const pageKey = document.body.dataset.page;

// page enter animation
window.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("page-ready");
});

// active nav highlight
for (const link of navLinks) {
  if (link.dataset.nav === pageKey) {
    link.classList.add("is-current");
    link.setAttribute("aria-current", "page");
  }
}

// smooth page transitions
for (const anchor of document.querySelectorAll("a[href]")) {
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("http")) {
    continue;
  }

  anchor.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    document.body.classList.add("page-leave");
    window.setTimeout(() => {
      window.location.href = href;
    }, 230);
  });
}
