import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types';

interface WishlistState {
  items: Product[];
}

type WishlistAction =
  | { type: 'SET_ITEMS'; payload: Product[] }
  | { type: 'TOGGLE_ITEM'; payload: Product };

const initialState: WishlistState = { items: [] };

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case 'SET_ITEMS':
      return { items: action.payload };
    case 'TOGGLE_ITEM': {
      const exists = state.items.some((i) => i.id === action.payload.id);
      if (exists) return { items: state.items.filter((i) => i.id !== action.payload.id) };
      return { items: [...state.items, action.payload] };
    }
    default:
      return state;
  }
}

interface WishlistContextValue {
  items: Product[];
  toggleItem: (product: Product) => Promise<void>;
  isWishlisted: (id: number) => boolean;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);

  useEffect(() => {
    loadWishlist();
  }, []);

  useEffect(() => {
    saveWishlist();
  }, [state.items]);

  const loadWishlist = async () => {
    try {
      const json = await AsyncStorage.getItem('void_wishlist');
      if (json) dispatch({ type: 'SET_ITEMS', payload: JSON.parse(json) });
    } catch {}
  };

  const saveWishlist = async () => {
    try {
      await AsyncStorage.setItem('void_wishlist', JSON.stringify(state.items));
    } catch {}
  };

  const toggleItem = async (product: Product) => dispatch({ type: 'TOGGLE_ITEM', payload: product });
  const isWishlisted = (id: number) => state.items.some((i) => i.id === id);

  return (
    <WishlistContext.Provider value={{ items: state.items, toggleItem, isWishlisted, count: state.items.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
}
