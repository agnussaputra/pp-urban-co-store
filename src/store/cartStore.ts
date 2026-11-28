'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  slug: string;
  size: string;
  price: number;
  imageUrl: string;
  qty: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQty: (productId: string, size: string, delta: number) => void;
  removeItem: (productId: string, size: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((s) => {
          const exists = s.items.find((i) => i.productId === item.productId && i.size === item.size);
          if (exists) {
            return {
              items: s.items.map((i) =>
                i.productId === item.productId && i.size === item.size ? { ...i, qty: i.qty + item.qty } : i
              ),
            };
          }
          return { items: [...s.items, item] };
        }),
      updateQty: (productId, size, delta) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.productId === productId && i.size === size ? { ...i, qty: i.qty + delta } : i))
            .filter((i) => i.qty > 0),
        })),
      removeItem: (productId, size) =>
        set((s) => ({ items: s.items.filter((i) => !(i.productId === productId && i.size === size)) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'pp-urban-co-cart-v2' }
  )
);
