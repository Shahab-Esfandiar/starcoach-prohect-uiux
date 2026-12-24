"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SEED_COMMENTS, SEED_LISTINGS } from "@/data/seed";
import {
  addOrIncrementCartItem,
  loadBookmarks,
  loadCart,
  loadComments,
  loadListings,
  loadSession,
  MAX_CART_QUANTITY,
  resetDemoData as resetRepoDemoData,
  saveBookmarks,
  saveCart,
  saveComments,
  saveListings,
  saveSession,
  StorageQuotaError,
  updateCartQuantity,
} from "@/lib/repository";
import type { CartItem, Comment, Listing, MemberSession } from "@/lib/types";

export interface ToastMessage {
  id: number;
  text: string;
  tone: "default" | "error";
}

interface CatalogContextValue {
  hydrated: boolean;
  listings: Listing[];
  comments: Comment[];
  createListing: (listing: Listing) => void;
  updateListing: (listing: Listing) => void;
  deleteListing: (id: string) => void;
  toggleListingStatus: (id: string) => void;
  addComment: (comment: Comment) => void;
  deleteComment: (commentId: string) => void;
  resetDemoData: () => void;
}

interface UserContextValue {
  session: MemberSession | null;
  bookmarks: string[];
  cart: CartItem[];
  cartCount: number;
  signIn: (session: MemberSession) => void;
  signOut: () => void;
  toggleBookmark: (listingId: string) => void;
  addToCart: (listing: Listing) => void;
  setCartItemQuantity: (listingId: string, nextQty: number) => void;
  removeCartItem: (listingId: string) => void;
  clearCart: () => void;
}

interface UiContextValue {
  toasts: ToastMessage[];
  authModalOpen: boolean;
  cartDrawerOpen: boolean;
  openAuthModal: (afterLogin?: (session: MemberSession) => void) => void;
  closeAuthModal: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  showToast: (text: string, tone?: "default" | "error") => void;
  dismissToast: (id: number) => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);
const UserContext = createContext<UserContextValue | null>(null);
const UiContext = createContext<UiContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [comments, setComments] = useState<Comment[]>(SEED_COMMENTS);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [session, setSession] = useState<MemberSession | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const toastIdRef = useRef(0);
  const afterLoginRef = useRef<((session: MemberSession) => void) | null>(null);

  const showToast = useCallback((text: string, tone: "default" | "error" = "default") => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const loadedListings = loadListings();
    const loadedComments = loadComments();
    const loadedBookmarks = loadBookmarks();
    const loadedCart = loadCart();
    const loadedSession = loadSession();

    setListings(loadedListings.data);
    setComments(loadedComments.data);
    setBookmarks(loadedBookmarks.data);
    setCart(loadedCart.data);
    setSession(loadedSession.data);
    setHydrated(true);

    if (
      loadedListings.corrupted ||
      loadedComments.corrupted ||
      loadedBookmarks.corrupted ||
      loadedCart.corrupted
    ) {
      showToast("داده‌های ذخیره‌شده بازنشانی شد", "error");
    }
  }, [showToast]);

  const openAuthModal = useCallback((afterLogin?: (session: MemberSession) => void) => {
    afterLoginRef.current = afterLogin ?? null;
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    afterLoginRef.current = null;
  }, []);

  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);

  const signIn = useCallback(
    (nextSession: MemberSession) => {
      setSession(nextSession);
      saveSession(nextSession);
      setAuthModalOpen(false);
      showToast(`خوش آمدید، ${nextSession.name}`);
      const cb = afterLoginRef.current;
      afterLoginRef.current = null;
      if (cb) cb(nextSession);
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setSession(null);
    saveSession(null);
    showToast("از حساب کاربری خارج شدید");
  }, [showToast]);

  const createListing = useCallback(
    (listing: Listing) => {
      const next = [listing, ...listings];
      try {
        saveListings(next);
        setListings(next);
      } catch (err) {
        if (err instanceof StorageQuotaError) {
          showToast(err.message, "error");
          throw err;
        }
        throw err;
      }
    },
    [listings, showToast]
  );

  const updateListing = useCallback(
    (updated: Listing) => {
      const next = listings.map((item) => (item.id === updated.id ? updated : item));
      try {
        saveListings(next);
        setListings(next);
      } catch (err) {
        if (err instanceof StorageQuotaError) {
          showToast(err.message, "error");
          throw err;
        }
        throw err;
      }
    },
    [listings, showToast]
  );

  const deleteListing = useCallback(
    (id: string) => {
      const nextListings = listings.filter((item) => item.id !== id);
      const nextComments = comments.filter((c) => c.listingId !== id);
      const nextBookmarks = bookmarks.filter((b) => b !== id);
      saveListings(nextListings);
      saveComments(nextComments);
      saveBookmarks(nextBookmarks);
      setListings(nextListings);
      setComments(nextComments);
      setBookmarks(nextBookmarks);
      showToast("آگهی حذف شد");
    },
    [bookmarks, comments, listings, showToast]
  );

  const toggleListingStatus = useCallback(
    (id: string) => {
      const next = listings.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "active" ? ("sold" as const) : ("active" as const) }
          : item
      );
      saveListings(next);
      setListings(next);
      const target = next.find((item) => item.id === id);
      showToast(
        target?.status === "sold" ? "وضعیت آگهی به فروخته‌شده تغییر کرد" : "آگهی دوباره فعال شد"
      );
    },
    [listings, showToast]
  );

  const toggleBookmark = useCallback(
    (listingId: string) => {
      const performToggle = () => {
        const exists = bookmarks.includes(listingId);
        const next = exists
          ? bookmarks.filter((id) => id !== listingId)
          : [...bookmarks, listingId];
        saveBookmarks(next);
        setBookmarks(next);
        showToast(exists ? "از نشان‌شده‌ها حذف شد" : "به نشان‌شده‌ها اضافه شد");
      };

      if (!session) {
        openAuthModal(() => performToggle());
        return;
      }
      performToggle();
    },
    [bookmarks, openAuthModal, session, showToast]
  );

  const addToCart = useCallback(
    (listing: Listing) => {
      const existing = cart.find((item) => item.listingId === listing.id);
      if (existing && existing.quantity >= MAX_CART_QUANTITY) {
        showToast("حداکثر ۲۰ عدد از هر آگهی مجاز است", "error");
        return;
      }
      const next = addOrIncrementCartItem(cart, listing);
      if (next === cart) return;
      saveCart(next);
      setCart(next);
      showToast("به سبد خرید اضافه شد");
    },
    [cart, showToast]
  );

  const setCartItemQuantity = useCallback(
    (listingId: string, nextQty: number) => {
      const next = updateCartQuantity(cart, listingId, nextQty);
      saveCart(next);
      setCart(next);
    },
    [cart]
  );

  const removeCartItem = useCallback(
    (listingId: string) => {
      const next = cart.filter((item) => item.listingId !== listingId);
      saveCart(next);
      setCart(next);
    },
    [cart]
  );

  const clearCart = useCallback(() => {
    saveCart([]);
    setCart([]);
  }, []);

  const addComment = useCallback(
    (comment: Comment) => {
      const next = [comment, ...comments];
      saveComments(next);
      setComments(next);
      showToast("دیدگاه شما ثبت شد");
    },
    [comments, showToast]
  );

  const deleteComment = useCallback(
    (commentId: string) => {
      const next = comments.filter((item) => item.id !== commentId);
      saveComments(next);
      setComments(next);
      showToast("دیدگاه حذف شد");
    },
    [comments, showToast]
  );

  const resetDemoData = useCallback(() => {
    const restored = resetRepoDemoData();
    setListings(restored.listings);
    setComments(restored.comments);
    setBookmarks([]);
    setCart([]);
    showToast("داده‌های نمونه بازنشانی شد");
  }, [showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const catalogValue = useMemo<CatalogContextValue>(
    () => ({
      hydrated,
      listings,
      comments,
      createListing,
      updateListing,
      deleteListing,
      toggleListingStatus,
      addComment,
      deleteComment,
      resetDemoData,
    }),
    [
      hydrated,
      listings,
      comments,
      createListing,
      updateListing,
      deleteListing,
      toggleListingStatus,
      addComment,
      deleteComment,
      resetDemoData,
    ]
  );

  const userValue = useMemo<UserContextValue>(
    () => ({
      session,
      bookmarks,
      cart,
      cartCount,
      signIn,
      signOut,
      toggleBookmark,
      addToCart,
      setCartItemQuantity,
      removeCartItem,
      clearCart,
    }),
    [
      session,
      bookmarks,
      cart,
      cartCount,
      signIn,
      signOut,
      toggleBookmark,
      addToCart,
      setCartItemQuantity,
      removeCartItem,
      clearCart,
    ]
  );

  const uiValue = useMemo<UiContextValue>(
    () => ({
      toasts,
      authModalOpen,
      cartDrawerOpen,
      openAuthModal,
      closeAuthModal,
      openCartDrawer,
      closeCartDrawer,
      showToast,
      dismissToast,
    }),
    [
      toasts,
      authModalOpen,
      cartDrawerOpen,
      openAuthModal,
      closeAuthModal,
      openCartDrawer,
      closeCartDrawer,
      showToast,
      dismissToast,
    ]
  );

  return (
    <CatalogContext.Provider value={catalogValue}>
      <UserContext.Provider value={userValue}>
        <UiContext.Provider value={uiValue}>{children}</UiContext.Provider>
      </UserContext.Provider>
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside StoreProvider");
  return ctx;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside StoreProvider");
  return ctx;
}

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside StoreProvider");
  return ctx;
}

export function useStore() {
  const catalog = useCatalog();
  const user = useUser();
  const ui = useUi();
  return { ...catalog, ...user, ...ui };
}
