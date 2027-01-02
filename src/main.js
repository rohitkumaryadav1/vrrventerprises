import { products, faq, pdf } from "./data.json";
import { renderCompanyPage } from "./company-pages.js";
import "./company-pages.css";
import "./theme.js";
const $ = (s) => document.querySelector(s);
const dialog = $("dialog");
const phone = "919818681674";
const email = "vrrv.enterprises@gmail.com";
const wa = (text) =>
  "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);
const siteFooter = $("#site-footer");
const isListRoute = (hash) => hash === "#list" || hash.startsWith("#list?");
const collectionUrl = (name) => "#list?category=" + encodeURIComponent(name);
const footerPhone = $("#footer-phone");
footerPhone.href = "tel:+" + phone;
footerPhone.textContent = phone.replace(/^(\d{2})(\d{5})(\d{5})$/, "+$1 $2 $3");
const footerEmail = $("#footer-email");
footerEmail.href = "mailto:" + email;
footerEmail.textContent = email;
$("#footer-whatsapp").href = wa("Hello VRRV, I would like to discuss a display project.");
$("#footer-year").textContent = new Date().getFullYear();
$("#footer-top").onclick = () => window.scrollTo({
  top: 0,
  behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
});
for (const name of [...new Set(products.map(p => p.cat))].sort((a,b) => a.localeCompare(b))) {
  const item = document.createElement("li");
  const anchor = document.createElement("a");
  anchor.href = collectionUrl(name);
  anchor.textContent = name;
  item.append(anchor);
  $("#footer-collections").append(item);
}
siteFooter.addEventListener("click", event => {
  const anchor = event.target.closest("a[href]");
  // Clicking the current collection again should reset any active search.
  if (anchor && isListRoute(anchor.hash) && anchor.hash === location.hash) {
    event.preventDefault();
    route();
  }
});
import { corridor } from "./corridor";
let draw, move, current;
const featured = [
  7, 1, 4, 6, 3, 12, 0, 11, 5, 15, 2, 41, 10, 20, 8, 13, 42,
].map((i) => products[i]);
function open(html) {
  $("article").innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$("#close").onclick = () => dialog.close();
$("#contact").onclick = () => {
  location.hash = "#contact";
};

$("#about").onclick = () => {
  location.hash = "#about";
};
const page = $("#product");
const link = (p) => "#model/" + p.code;
function detail(p) {
  const specs = p.specs || [
    ["Brand", "VRRV Enterprises"],
    ["Category", p.cat],
  ];
  page.innerHTML = `<a href="#list">Catalogue</a> / ${p.code}
<div class="detail"><div><div id="media"></div><div class="tabs">${p.studio ? '<button id="studio">AI studio preview</button>' : ""}<button id="photo">Original photo</button><button id="rotate">3D view</button></div></div>
<div><small>${p.cat} · ${p.code}</small><h1>${p.name}</h1><strong>${p.price || "Price on request"}</strong><p>${p.desc || "Contact our team for dimensions and finish options."}</p>
<form><label>Quantity <input type="number" required min="1" value="1" style="width:90px"></label><br><button class="cta">Enquire on WhatsApp ↗</button> <a href="/brochures/product-catalogue.pdf">Download brochure</a></form>
<p>Confirm pricing and availability with VRRV.</p>
<details open><summary>Product details</summary>${specs.map(([k, v]) => `<p class="spec"><span>${k}</span>${v}</p>`).join("")}</details>
<details><summary>Description & key features</summary>${(p.features || [p.desc || p.name]).map((x) => `<p>${x}</p>`).join("")}</details>
<details><summary>Size & fit guide</summary><a href="/brochures/model-lookbook.pdf#page=19">Measurement chart ↗</a></details></div></div>
<h2>Similar models</h2><div id="related"></div>`;
  $("#related").append(
    ...products
      .filter((q) => p !== q && q.cat === p.cat)
      .slice(0, 4)
      .map(card),
  );
  const media = $("#media");
  function photo(url) {
    media.innerHTML = `<img src="${url}" alt="${p.name}">`;
  }
  $("#photo").onclick = () => photo(p.photo);
  if (p.studio) $("#studio").onclick = () => photo(p.studio);
  $("#rotate").onclick = async () => {
    media.textContent = "Loading 3D view…";
    try {
      draw = (await import("./model")).draw;
    } catch {
      media.textContent = "3D requires WebGL. Select a photo to continue.";
      return;
    }
    media.innerHTML =
      '<div class="viewer"><canvas tabindex="0" aria-label="Rotate with arrow keys"></canvas></div><p>Approximate 3D preview. Drag or use arrow keys to rotate. See the original photo for the actual product.</p>';
    const c = $("#media canvas");
    let x = 0,
      y = 0,
      last;
    function render() {
      draw(c, p, x, y, true);
    }
    c.onpointerdown = (e) => {
      last = e;
      c.setPointerCapture(e.pointerId);
    };
    c.onpointermove = (e) => {
      if (c.hasPointerCapture(e.pointerId)) {
        y += (e.clientX - last.clientX) * 0.015;
        x += (e.clientY - last.clientY) * 0.015;
        last = e;
        render();
      }
    };
    c.onkeydown = (e) => {
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        x += { ArrowDown: 0.2, ArrowUp: -0.2 }[e.key] || 0;
        y += { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key] || 0;
        render();
      }
    };
    render();
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    location.href = wa(
      `Hello VRRV, please quote for ${p.name} (${p.code}), quantity ${$("form input").value}. ${location.href}`,
    );
  };
  photo(p.studio || p.photo);
}
function card(p) {
  const a = document.createElement("a");
  a.href = link(p);
  a.innerHTML = `<img loading="lazy" src="${p.studio || p.photo}" alt=""><small>${p.code} ↗</small><strong>${p.name}</strong>${p.price || "Price on request"}`;
  return a;
}
const category = $("#catalog select");
const search = $("#catalog input[type=search]");
const grid = $("#grid");
const loadMore = $("#load-more");
const rowsPerLoad = 3;
let visibleRows = rowsPerLoad;
let matches = [];

for (const cat of new Set(products.map((p) => p.cat)))
  category.add(new Option(cat));

function renderVisibleProducts() {
  if ($("#catalog").hidden) return;
  // Read the resolved CSS grid tracks so each batch contains three rows
  // at the current screen width, including the two-column mobile layout.
  const columns = Math.max(1, getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length);
  const limit = Math.min(matches.length, visibleRows * columns);
  while (grid.children.length > limit) grid.lastElementChild.remove();
  if (grid.children.length < limit) {
    grid.append(...matches.slice(grid.children.length, limit).map(card));
  }
  $("#count").textContent = matches.length
    ? "Showing " + limit + " of " + matches.length + " models"
    : "No models found";
  loadMore.hidden = limit >= matches.length;
}

function filter() {
  const query = search.value.trim().toLowerCase();
  matches = products.filter(
    (p) =>
      (!category.selectedIndex || category.value === p.cat) &&
      [p.name, p.cat, p.code].join(" ").toLowerCase().includes(query),
  );
  visibleRows = rowsPerLoad;
  grid.replaceChildren();
  renderVisibleProducts();
}

loadMore.onclick = () => {
  const firstNewIndex = grid.children.length;
  visibleRows += rowsPerLoad;
  renderVisibleProducts();
  grid.children[firstNewIndex]?.focus({ preventScroll: true });
};

$("#back-to-top").onclick = () => window.scrollTo({
  top: 0,
  behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
});

category.onchange = filter;
search.oninput = filter;
new ResizeObserver(renderVisibleProducts).observe(grid);

function route() {
  const companyPage = $("#company-page");

const companyType =
  location.hash === "#about" ? "about" :
  location.hash === "#contact" ? "contact" :
  null;

companyPage.hidden = !companyType;

if (companyType) {
  siteFooter.hidden = false;
  $("#room").hidden = true;
  $("#catalog").hidden = true;
  $("#product").hidden = true;

  renderCompanyPage(companyPage, companyType, {
    phone,
    email,
    wa,
    pdf,
    faq
  });

  window.scrollTo(0, 0);
  return;
}
  const p = products.find((p) => link(p) === location.hash);
  const list = isListRoute(location.hash);
  page.hidden = !p;
  $("#room").hidden = !!p || list;
  $("#catalog").hidden = !list;
  // The gallery uses the full viewport for walking. Keep its caption and
  // scroll controls independent of the conventional footer on other pages.
  siteFooter.hidden = !p && !list;
  $("#gallery").setAttribute("aria-pressed", !p && !list);
  $("#list").setAttribute("aria-pressed", list);
  if (p) detail(p);
  else if (list) {
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    if (params.has("category")) {
      const requested = params.get("category");
      const index = [...category.options].findIndex(option => option.value === requested);
      category.selectedIndex = Math.max(0, index);
      $("input[type=search]").value = "";
    }
    filter();
  }
  else if (!move) {
    try {
      move = corridor(
        $("#stage"),
        featured,
        (p) => (location.hash = link(p)),
        (p) => {
          current = p;
          $("#room footer small").textContent = p.code;
          $("#room footer h1").textContent = p.name;
        },
      );
    } catch {
      location.hash = "#list";
    }
  }
  window.scrollTo(0, 0);
}
$("#inspect").onclick = () => (location.hash = link(current));
$("#next").onclick = () => move(1);
$("#prev").onclick = () => move(-1);
document.onkeydown = (e) => {
  if (!dialog.open && !$("#room").hidden && e.key.startsWith("Arrow"))
    move(["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : -1);
};
$("#list").onclick = () => (location.hash = "#list");
$("#gallery").onclick = () => (location.hash = "");
window.onhashchange = route;
route();
// Smooth navigation indicator
const navigation = $(".main-nav");
const indicator = $(".nav-indicator");
const navButtons = navigation.querySelectorAll("button");

function setActiveNav(button) {
  if (!button) return;

  const previous = navigation.querySelector(
    '[aria-pressed="true"]'
  );

  navButtons.forEach((item) => {
    item.setAttribute("aria-pressed", item === button);
  });

  indicator.style.width = `${button.offsetWidth}px`;

  indicator.style.transform =
    `translateX(${button.offsetLeft - 3}px)`;

  if (previous !== button) {
    indicator.classList.remove("jelly");

    void indicator.offsetWidth;

    indicator.classList.add("jelly");
  }
}

function syncNavigation() {
  const hash = location.hash;

  const activeButton =
    hash === "#about" ? $("#about") :
    hash === "#contact" ? $("#contact") :
    isListRoute(hash) ||
    hash.startsWith("#model/") ? $("#list") :
    $("#gallery");

  setActiveNav(activeButton);
}

// Move indicator when a button is clicked
navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveNav(button);
  });
});

// Keep navigation synchronized with the page
window.addEventListener("hashchange", syncNavigation);

// Restore the active page after closing a popup
dialog.addEventListener("close", syncNavigation);

// Adjust indicator when screen size changes
window.addEventListener("resize", () => {
  const active = navigation.querySelector(
    '[aria-pressed="true"]'
  );

  if (active) setActiveNav(active);
});

// Initial navigation position
indicator.style.transition = "none";
syncNavigation();

requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    indicator.style.transition = "";
  });
});
