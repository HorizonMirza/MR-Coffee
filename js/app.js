const storageKey = "mr-coffee.cart.v1";
export const quantityLimit = 20;

export const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format;

export async function loadCatalog() {
  const response = await fetch(new URL("./catalog.json", import.meta.url));
  if (!response.ok) throw new Error("Gagal memuat menu.");
  return response.json();
}

export function createCart(products, onChange) {
  const catalog = new Map(products.map((product) => [product.id, product]));
  const parse = (value) => {
    const quantities = new Map();
    try {
      const entries = JSON.parse(value ?? "[]");
      for (const [id, quantity] of entries) {
        if (catalog.has(id) && Number.isInteger(quantity) && quantity >= 1 && quantity <= quantityLimit) {
          quantities.set(id, quantity);
        }
      }
    } catch {
      return quantities;
    }
    return quantities;
  };

  const readStorage = () => {
    try {
      return parse(localStorage.getItem(storageKey));
    } catch {
      return null;
    }
  };

  let quantities = readStorage() ?? new Map();
  const contents = () => Array.from(quantities, ([id, quantity]) => ({
    ...catalog.get(id),
    quantity,
  }));

  function update(edit) {
    if (persistenceAvailable) quantities = readStorage() ?? quantities;
    const changed = edit(quantities);
    if (changed === false) return false;
    try {
      localStorage.setItem(storageKey, JSON.stringify(Array.from(quantities)));
    } catch {
      persistenceAvailable = false;
    }
    onChange(contents());
    return true;
  }

  let persistenceAvailable = readStorage() !== null;
  window.addEventListener("storage", (event) => {
    if (persistenceAvailable && event.storageArea === localStorage && (event.key === storageKey || event.key === null)) {
      quantities = readStorage() ?? quantities;
      onChange(contents());
    }
  });

  return {
    contents,
    change(id, delta) {
      return update((current) => {
        const quantity = current.get(id) ?? 0;
        const next = quantity + delta;
        if (!catalog.has(id) || next > quantityLimit || next < 0) return false;
        if (next === 0) current.delete(id);
        else current.set(id, next);
        return true;
      });
    },
    removeOrdered(items) {
      update((current) => {
        for (const { id, quantity } of items) {
          const remaining = (current.get(id) ?? 0) - quantity;
          if (remaining > 0) current.set(id, remaining);
          else current.delete(id);
        }
      });
    },
  };
}

export function requestId() {
  return crypto.randomUUID();
}

export async function submit(route, payload, id) {
  const response = await fetch(new URL(route, window.location.origin), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, requestId: id }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new Error(result?.message ?? "Layanan belum tersedia. Silakan coba lagi.");
  }
  return result;
}
