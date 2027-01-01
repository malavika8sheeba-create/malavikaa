import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  STANDARD_SHIPPING_FEE,
} from '../data/catalog';
import type {CartItem, Metal, OrderReceipt, Product, ToastMessage} from '../types';

const STORAGE_KEYS = {
  cart: 'zenvia_cart_v1',
  wishlist: 'zenvia_wishlist_v1',
  recent: 'zenvia_recently_viewed_v1',
} as const;

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  shippingFee: number;
  cartTotal: number;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  toasts: ToastMessage[];
  lastOrder: OrderReceipt | null;
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  addToCart: (product: Product, options?: {metal?: Metal; size?: string; quantity?: number; openDrawer?: boolean}) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  trackRecentlyViewed: (productId: string) => void;
  showToast: (message: string, detail?: string) => void;
  dismissToast: (id: string) => void;
  placeOrder: (details: {
    customerName: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  }) => OrderReceipt;
  clearLastOrder: () => void;
  getProductById: (id: string) => Product | undefined;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage<string[]>(STORAGE_KEYS.wishlist, []));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recent, [])
  );

  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastOrder, setLastOrder] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentlyViewed));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [recentlyViewed]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), {id, message, detail}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const getProductById = useCallback(
    (id: string) => PRODUCTS.find((p) => p.id === id),
    []
  );

  const addToCart = useCallback(
    (
      product: Product,
      options?: {metal?: Metal; size?: string; quantity?: number; openDrawer?: boolean}
    ) => {
      if (!product.inStock) {
        showToast('Currently out of stock', product.stockNote || product.name);
        return;
      }

      const metal = options?.metal ?? product.metal;
      const size = options?.size ?? product.sizes[0];
      const quantity = options?.quantity ?? 1;
      const key = `${product.id}::${metal}::${size}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? {...item, quantity: item.quantity + quantity} : item
          );
        }
        return [...prev, {key, productId: product.id, metal, size, quantity}];
      });

      setLastOrder(null);
      showToast('Added to bag', `${product.name} · ${metal} · ${size}`);

      if (options?.openDrawer) {
        setWishlistOpen(false);
        setSearchOpen(false);
        setCartOpen(true);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? {...item, quantity: Math.min(quantity, 12)} : item))
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) showToast('Removed from wishlist', product.name);
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast('Saved to wishlist', product.name);
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const trackRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  }, [cart]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  const shippingFee =
    cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  const cartTotal = cartSubtotal + shippingFee;

  const placeOrder = useCallback(
    (details: {
      customerName: string;
      email: string;
      address: string;
      city: string;
      postalCode: string;
      country: string;
    }): OrderReceipt => {
      const orderNumber = `ZNV-${Math.floor(100000 + Math.random() * 900000)}`;
      const receiptItems = cart
        .map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.productId);
          if (!product) return null;
          return {
            name: product.name,
            metal: item.metal,
            size: item.size,
            quantity: item.quantity,
            unitPrice: product.price,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const receipt: OrderReceipt = {
        orderNumber,
        placedAt: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        ...details,
        items: receiptItems,
        subtotal: cartSubtotal,
        shipping: shippingFee,
        total: cartTotal,
      };

      setLastOrder(receipt);
      setCart([]);
      showToast('Order confirmed', `Confirmation ${orderNumber}`);
      return receipt;
    },
    [cart, cartSubtotal, cartTotal, shippingFee, showToast]
  );

  const clearLastOrder = useCallback(() => setLastOrder(null), []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      recentlyViewed,
      cartCount,
      wishlistCount,
      cartSubtotal,
      shippingFee,
      cartTotal,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      toasts,
      lastOrder,
      setCartOpen,
      setWishlistOpen,
      setSearchOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      trackRecentlyViewed,
      showToast,
      dismissToast,
      placeOrder,
      clearLastOrder,
      getProductById,
    }),
    [
      addToCart,
      cart,
      cartCount,
      cartSubtotal,
      cartTotal,
      clearCart,
      clearLastOrder,
      dismissToast,
      getProductById,
      isCartOpen,
      isInWishlist,
      isSearchOpen,
      isWishlistOpen,
      lastOrder,
      placeOrder,
      recentlyViewed,
      removeFromCart,
      shippingFee,
      showToast,
      toasts,
      toggleWishlist,
      trackRecentlyViewed,
      updateCartQuantity,
      wishlist,
      wishlistCount,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
