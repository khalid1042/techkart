// The cart lives in the browser (localStorage). Only product ids and
// quantities are sent to the server at checkout; prices are re-read
// from MongoDB there, so the cart cannot change a price.
export type CartItem = {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  stock: number;
  quantity: number;
};

const KEY = "techkart_cart";

export function readCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartItem[];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("techkart-cart-changed"));
}

export function addToCart(item: Omit<CartItem, "quantity">) {
  const items = readCart();
  const existing = items.find((i) => i.id === item.id);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + 1, item.stock);
  } else {
    items.push({ ...item, quantity: 1 });
  }
  writeCart(items);
}
