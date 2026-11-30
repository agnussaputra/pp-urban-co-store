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
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem, openDrawer?: boolean) => void;
  updateQty: (productId: string, size: string, delta: number) => void;
  removeItem: (productId: string, size: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      addItem: (item, openDrawer = true) =>
        set((s) => {
          const exists = s.items.find((i) => i.productId === item.productId && i.size === item.size);
          const nextItems = exists
            ? s.items.map((i) =>
                i.productId === item.productId && i.size === item.size ? { ...i, qty: i.qty + item.qty } : i
              )
            : [...s.items, item];
          return { items: nextItems, isOpen: openDrawer ? true : s.isOpen };
        }),
      updateQty: (productId, size, delta) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId && i.size === size
              ? { ...i, qty: Math.max(1, i.qty + delta) }
              : i
          ),
        })),
      removeItem: (productId, size) =>
        set((s) => ({ items: s.items.filter((i) => !(i.productId === productId && i.size === size)) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'pp-urban-co-cart-v2',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
