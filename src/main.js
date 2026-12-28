import { products, faq, pdf } from "./data.json";
const $ = (s) => document.querySelector(s);
const dialog = $("dialog");
const phone = "919818681674";
const email = "vrrv.enterprises@gmail.com";
const wa = (text) =>
  "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);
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
$("#contact").onclick = () =>
  open(
    `<h2>Contact VRRV</h2><p>New Delhi, India</p><p><a href="tel:+${phone}">+91 98186 81674</a></p><a href="mailto:${email}">${email}</a><br><a class="cta" href="${wa("Hello VRRV, I would like to discuss a display project.")}">Chat on WhatsApp ↗</a>`,
  );
$("#about").onclick = () =>
  open(
    `<h2>VRRV Enterprises</h2><p>Since 1996, our New Delhi team has supplied mannequins, dress forms, sizing dummies and displays to retailers, brands and institutions. We work with you on dimensions, finishes and prototypes through to production and delivery.</p><h3>Brochures</h3>${pdf.map(([url, title]) => `<p><a href="${url}" target="_blank">${title} ↗</a></p>`).join("")}<h3>Frequently asked questions</h3>${faq.map(([q, a]) => `<details><summary>${q}</summary>${a}</details>`).join("")}`,
  );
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
      '<div class="viewer"><canvas tabindex="0" aria-label="Rotate with arrow keys"></canvas></div><p>Category illustration. Drag or use arrow keys to rotate. See photo for actual model.</p>';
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
const category = $("select");
for (const cat of new Set(products.map((p) => p.cat)))
  category.add(new Option(cat));
function filter() {
  const query = $("input[type=search]").value.trim().toLowerCase();
  const matches = products.filter(
    (p) =>
      (!category.selectedIndex || category.value === p.cat) &&
      [p.name, p.cat, p.code].join(" ").toLowerCase().includes(query),
  );
  $("#count").textContent = matches.length + " models";
  $("#grid").replaceChildren(...matches.map(card));
}
category.onchange = filter;
$("input").oninput = filter;
function route() {
  const p = products.find((p) => link(p) === location.hash);
  const list = location.hash === "#list";
  page.hidden = !p;
  $("#room").hidden = !!p || list;
  $("#catalog").hidden = !list;
  $("#gallery").setAttribute("aria-pressed", !p && !list);
  $("#list").setAttribute("aria-pressed", list);
  if (p) detail(p);
  else if (list) filter();
  else if (!move) {
    try {
      move = corridor(
        $("#stage"),
        featured,
        (p) => (location.hash = link(p)),
        (p) => {
          current = p;
          $("footer small").textContent = p.code;
          $("footer h1").textContent = p.name;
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
