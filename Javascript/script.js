document.documentElement.classList.add("has-js");

const navToggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector(".site-nav");
const search = document.querySelector("#menu-search");

function setNavigation(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
  navigation.classList.toggle("is-open", open);
}

navToggle.addEventListener("click", () => setNavigation(!navigation.classList.contains("is-open")));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setNavigation(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    setNavigation(false);
    navToggle.focus();
  }
});
matchMedia("(min-width: 721px)").addEventListener("change", (event) => {
  if (event.matches) setNavigation(false);
});
function focusSearch() {
  if (search && location.hash === "#menu-search") search.focus({ preventScroll: true });
}
window.addEventListener("hashchange", focusSearch);
focusSearch();

const toast = document.querySelector(".toast");
let toastTimer;
function announce(message) {
  clearTimeout(toastTimer);
  toast.textContent = "";
  requestAnimationFrame(() => {
    toast.textContent = message;
    toastTimer = setTimeout(() => { toast.textContent = ""; }, 3500);
  });
}

function productImage(product) {
  const photo = document.createElement("img");
  const base = "../Image/webp/menu" + product.id;
  photo.className = "product-photo";
  photo.src = base + "-320.webp";
  photo.srcset = base + "-320.webp 320w, " + base + "-640.webp 640w";
  photo.sizes = "(min-width: 901px) 24vw, (min-width: 721px) 32vw, 47vw";
  photo.width = 320;
  photo.height = 320;
  photo.loading = "lazy";
  photo.decoding = "async";
  photo.alt = "";
  return photo;
}

function productCard(product, cart) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.innerHTML = '<div class="product-info"><p class="product-category"></p><h3></h3><p class="product-description"></p><div class="product-buy"><strong></strong><button class="button button-outline" type="button">Tambah <span aria-hidden="true">+</span></button></div></div>';
  card.prepend(productImage(product));
  card.querySelector(".product-category").textContent = product.category;
  card.querySelector("h3").textContent = product.name;
  card.querySelector(".product-description").textContent = product.description;
  card.querySelector("strong").textContent = rupiah(product.price);
  const button = card.querySelector("button");
  button.setAttribute("aria-label", "Tambah " + product.name);
  button.addEventListener("click", () => {
    if (cart.change(product.id, 1)) announce(product.name + " ditambahkan ke keranjang.");
    else announce("Maksimal " + quantityLimit + " " + product.name + " per pesanan.");
  });
  return card;
}

function setupProducts(products, cart) {
  const grid = document.querySelector("[data-products]");
  if (!grid) return;
  const message = document.querySelector("[data-catalog-message]");
  const result = document.querySelector("[data-results]");
  const categories = document.querySelector(".category-filters");
  if (!search) {
    const ids = grid.dataset.products.split(",").map(Number);
    const catalog = new Map(products.map((item) => [item.id, item]));
    grid.replaceChildren(...ids.map((id) => productCard(catalog.get(id), cart)));
    message.hidden = true;
    return;
  }
  const cards = products.map((product) => productCard(product, cart));
  grid.replaceChildren(...cards);
  function filter() {
    const term = search.value.trim().toLocaleLowerCase("id-ID");
    const category = categories.querySelector(":checked").value;
    let count = 0;
    products.forEach((product, index) => {
      const itemText = [product.name, product.category, product.description].join(" ").toLocaleLowerCase("id-ID");
      const matches = (!category || product.category === category) && itemText.includes(term);
      cards[index].hidden = !matches;
      if (matches) count++;
    });
    result.textContent = count + " produk";
    message.textContent = "Produk tidak ditemukan. Coba kata kunci atau kategori lain.";
    message.hidden = count > 0;
  }
  search.addEventListener("input", filter);
  categories.addEventListener("change", filter);
  filter();
}

function setupCart(products) {
  const dialog = document.querySelector("#cart-dialog");
  const trigger = document.querySelector("[data-cart-open]");
  const badge = document.querySelector("[data-cart-count]");
  dialog.innerHTML = `
    <header class="cart-header">
      <h2 id="cart-title">Keranjang</h2>
      <button class="icon-button cart-close" type="button" aria-label="Tutup keranjang" autofocus>×</button>
    </header>
    <div class="cart-body">
      <p class="empty-state cart-empty">Keranjangmu masih kosong. Pilih minuman atau camilan dari menu.</p>
      <ul class="cart-list" aria-label="Isi keranjang"></ul>
      <p class="cart-total" hidden><span>Total pesanan</span><strong></strong></p>
    </div>`;
  const closeButton = dialog.querySelector(".cart-close");
  const list = dialog.querySelector(".cart-list");
  const empty = dialog.querySelector(".cart-empty");
  const total = dialog.querySelector(".cart-total");

  function line(product) {
    const row = document.createElement("li");
    row.className = "cart-line";
    row.innerHTML = '<img width="54" height="54" alt=""><div><h3></h3><p></p><div class="cart-line-footer"><div class="stepper"><button type="button" data-change="-1">−</button><span></span><button type="button" data-change="1">+</button></div><strong></strong></div></div>';
    row.dataset.id = product.id;
    row.querySelector("img").src = "../Image/webp/menu" + product.id + "-320.webp";
    row.querySelector("h3").textContent = product.name;
    row.querySelector("p").textContent = rupiah(product.price) + " per item";
    row.querySelector(".stepper span").textContent = product.quantity;
    row.querySelector("strong").textContent = rupiah(product.price * product.quantity);
    const [remove, add] = row.querySelectorAll("button");
    remove.setAttribute("aria-label", "Kurangi " + product.name);
    add.setAttribute("aria-label", "Tambah " + product.name + " di keranjang");
    add.disabled = product.quantity >= quantityLimit;
    return row;
  }

  function render(items) {
    const focused = document.activeElement.closest(".stepper button");
    const focusedId = focused?.closest(".cart-line").dataset.id;
    const change = focused?.dataset.change;
    const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = quantity;
    badge.hidden = quantity === 0;
    trigger.setAttribute("aria-label", quantity ? "Buka keranjang, " + quantity + " item" : "Buka keranjang");
    total.querySelector("strong").textContent = rupiah(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
    total.hidden = items.length === 0;
    empty.hidden = items.length > 0;
    list.replaceChildren(...items.map(line));
    if (focusedId) {
      const row = list.querySelector('[data-id="' + focusedId + '"]');
      const nextFocus = row?.querySelector('[data-change="' + change + '"]:enabled') ??
        row?.querySelector("button:enabled") ?? closeButton;
      nextFocus.focus({ preventScroll: true });
    }
  }

  const cart = createCart(products, render);
  render(cart.contents());
  trigger.addEventListener("click", () => {
    render(cart.contents());
    dialog.showModal();
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });
  dialog.addEventListener("close", () => trigger.focus());
  list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-change]");
    if (!button) return;
    const id = Number(button.closest(".cart-line").dataset.id);
    cart.change(id, Number(button.dataset.change));
  });

  return cart;
}

setupProducts(products, setupCart(products));
