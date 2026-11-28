const header = document.querySelector(".header");
const nav = document.querySelector(".site-nav");
const menu = document.querySelector(".nav-toggle");
const disclosures = [...nav.querySelectorAll(".sub-toggle")];

function setDisclosure(button, isOpen) {
  button.setAttribute("aria-expanded", String(isOpen));
  document.getElementById(button.getAttribute("aria-controls")).hidden = !isOpen;
}

function closeNavigation() {
  disclosures.forEach(button => setDisclosure(button, false));
  menu.setAttribute("aria-expanded", "false");
  nav.dataset.open = "false";
}

menu.addEventListener("click", () => {
  if (nav.dataset.open === "true") {
    closeNavigation();
    return;
  }
  menu.setAttribute("aria-expanded", "true");
  nav.dataset.open = "true";
});

for (const button of disclosures) {
  button.addEventListener("click", () => {
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    disclosures.forEach(other => setDisclosure(other, false));
    setDisclosure(button, !wasOpen);
  });
}

header.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;

  const expanded = disclosures.find(button => button.getAttribute("aria-expanded") === "true");
  if (expanded) {
    setDisclosure(expanded, false);
    expanded.focus();
  } else if (nav.dataset.open === "true") {
    closeNavigation();
    menu.focus();
  }
});

nav.addEventListener("click", event => {
  if (event.target.closest("a")) closeNavigation();
});

document.addEventListener("click", event => {
  if (!header.contains(event.target)) closeNavigation();
});

const grid = document.querySelector(".photo-grid");
if (grid?.querySelector("button.tile-cover")) {
  const tiles = [...grid.querySelectorAll(".tile")];
  let activeButton;

  function placeSeries(button) {
    const columns = Number(getComputedStyle(grid).getPropertyValue("--tiles-per-row"));
    const index = tiles.indexOf(button.closest(".tile"));
    const last = Math.min(index - index % columns + columns, tiles.length) - 1;
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (tiles[last].nextElementSibling !== panel) tiles[last].after(panel);
    return panel;
  }

  function toggleSeries(button, reveal) {
    const wasActive = activeButton === button;
    if (activeButton) setDisclosure(activeButton, false);
    activeButton = wasActive ? undefined : button;
    if (!activeButton) return;

    const panel = placeSeries(button);
    setDisclosure(button, true);
    if (reveal && panel.getBoundingClientRect().top >= window.innerHeight) {
      panel.scrollIntoView({ block: "start" });
    }
  }

  grid.addEventListener("click", event => {
    const button = event.target.closest("button.tile-cover");
    if (button) toggleSeries(button, true);
  });

  function openLinkedSeries() {
    const tile = tiles.find(item => "#" + item.id === window.location.hash);
    const button = tile?.querySelector("button.tile-cover");
    if (button && activeButton !== button) toggleSeries(button, false);
  }

  window.addEventListener("hashchange", openLinkedSeries);
  new ResizeObserver(() => {
    if (activeButton) placeSeries(activeButton);
  }).observe(grid);
  openLinkedSeries();
}
