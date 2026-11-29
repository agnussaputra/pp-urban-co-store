'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string;
  category: string;
}

interface WishlistState {
  items: WishlistItem[];
  toggle: (item: WishlistItem) => void;
  has: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) =>
        set((state) => {
          const exists = state.items.some((x) => x.productId === item.productId);
          return {
            items: exists ? state.items.filter((x) => x.productId !== item.productId) : [item, ...state.items],
          };
        }),
      has: (productId) => get().items.some((x) => x.productId === productId),
    }),
    { name: 'pp-urban-wishlist-v1' }
  )
);
