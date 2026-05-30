import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, CheckCircle, X, ShoppingBag, Plus, Minus, Trash2, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { INITIAL_MENU, INITIAL_CATEGORIES } from "@/lib/initial-data";

const API_BASE = "/api";

type Lang = "tr" | "en" | "or" | "am";

interface LangMap { tr: string; en: string; or: string; am: string; }
interface MenuItem { id: string; name: LangMap; description: LangMap; price: number; category: string; image: string; }
interface Category { id: string; name: LangMap; order: number; }
type Cart = Record<string, number>;

const T = {
  callWaiter: { tr: "Garson Çağır", en: "Call Waiter", or: "Waami", am: "ዌይተር ጥራ" },
  calling:    { tr: "Çağırılıyor…", en: "Calling…",   or: "Waamamaa…", am: "እየጠሩ ነው…" },
  waiterComing:{ tr: "Garson Yolda!", en: "Coming!", or: "Dhufa!", am: "እየመጣ ነው!" },
  addToCart:  { tr: "Sepete Ekle",  en: "Add to Cart", or: "Galee Ergi", am: "ወደ ቅርጫት ጨምር" },
  cart:       { tr: "Sepet",        en: "Cart",        or: "Kaadhimaa",   am: "ቅርጫት" },
  orderNow:   { tr: "Sipariş Ver",  en: "Place Order", or: "Ajaja Kaa",   am: "ትዕዛዝ ስጥ" },
  ordering:   { tr: "Gönderiliyor…",en: "Sending…",    or: "Ergisamaa…",  am: "እየላኩ…" },
  orderDone:  { tr: "Siparişiniz Alındı!", en: "Order Received!", or: "Ajajni Fudhataame!", am: "ትዕዛዝ ተቀብሏል!" },
  orderSub:   { tr: "En kısa sürede hazırlanacak.", en: "We'll prepare it shortly.", or: "Sirritti qopheeffama.", am: "በቅርቡ እናዘጋጃለን።" },
  total:      { tr: "Toplam",       en: "Total",       or: "Ida'amaa",    am: "ድምር" },
  empty:      { tr: "Sepetiniz boş", en: "Your cart is empty", or: "Kaadhimaan kee duwwaa", am: "ቅርጫትዎ ባዶ ነው" },
  remove:     { tr: "Kaldır",       en: "Remove",      or: "Kaasi",       am: "አስወግድ" },
} as const;

const t = (key: keyof typeof T, lang: Lang) => T[key][lang];

function QrGate({ tableId }: { tableId: string }) {
  return (
    <div className="min-h-[100dvh] bg-[#F8F5F2] flex flex-col items-center justify-center p-8 text-center">
      <img src="/logo.png" alt="Sofra" className="h-20 mx-auto drop-shadow-md mb-6" fetchPriority="high" />
      <h2 className="text-2xl font-serif font-bold text-[#C1440E] mb-3">Masa {tableId}</h2>
      <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-md mb-6 mx-auto border border-stone-200">
        <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-stone-400" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75V16.5zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
        </svg>
      </div>
      <p className="text-stone-700 font-semibold text-lg mb-2">QR Kod ile Giriş Yapın</p>
      <p className="text-stone-400 text-sm max-w-xs">Menüye erişmek için lütfen masanızdaki QR kodu telefon kameranızla okutunuz.</p>
    </div>
  );
}

function ItemDetailModal({
  item, lang, onClose, cartQty, onAdd, onRemove,
}: {
  item: MenuItem; lang: Lang; onClose: () => void;
  cartQty: number; onAdd: () => void; onRemove: () => void;
}) {
  const gl = (map: LangMap | undefined) => map ? (map[lang] || map.tr || "") : "";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end justify-center"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          className="relative w-full max-w-[430px] bg-white rounded-t-[2rem] overflow-hidden shadow-2xl"
          initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        >
          <div className="relative w-full aspect-[4/3] bg-stone-100 overflow-hidden">
            {item.image ? (
              <img src={item.image} alt={gl(item.name)}
                className="w-full h-full object-cover"
                style={{ filter: "brightness(1.06) saturate(1.1)" }}
                loading="eager" decoding="async" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-stone-100">
                <span className="text-stone-300 text-6xl">🍽</span>
              </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
            <button onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-6 pt-5 pb-7">
            <h2 className="font-serif font-bold text-[#1B2A4A] text-xl leading-snug mb-2">{gl(item.name)}</h2>
            {gl(item.description) && (
              <p className="text-stone-500 text-sm leading-relaxed mb-4">{gl(item.description)}</p>
            )}
            <div className="flex items-center justify-between mb-5">
              <span className="text-[#C1440E] font-bold text-2xl">{item.price} ETB</span>
            </div>

            {cartQty === 0 ? (
              <button onClick={onAdd}
                className="w-full bg-[#C1440E] hover:bg-[#a83a0c] active:bg-[#a83a0c] text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#C1440E]/25">
                <Plus className="w-4 h-4" />
                {t("addToCart", lang)}
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button onClick={onRemove}
                  className="w-12 h-12 rounded-2xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors flex-shrink-0">
                  {cartQty === 1 ? <Trash2 className="w-4 h-4 text-stone-500" /> : <Minus className="w-4 h-4 text-stone-700" />}
                </button>
                <span className="flex-1 text-center font-bold text-2xl text-[#1B2A4A]">{cartQty}</span>
                <button onClick={onAdd}
                  className="w-12 h-12 rounded-2xl bg-[#C1440E] hover:bg-[#a83a0c] flex items-center justify-center transition-colors flex-shrink-0">
                  <Plus className="w-4 h-4 text-white" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function CartDrawer({
  open, onClose, cart, menu, lang, tableId, onOrderSuccess,
}: {
  open: boolean; onClose: () => void; cart: Cart; menu: MenuItem[];
  lang: Lang; tableId: string; onOrderSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const [cartState, setCartState] = useState<Cart>(cart);
  React.useEffect(() => { setCartState(cart); }, [cart]);

  const gl = (map: LangMap | undefined) => map ? (map[lang] || map.tr || "") : "";

  const entries = Object.entries(cartState).filter(([, qty]) => qty > 0);
  const items = entries.map(([id, qty]) => {
    const mi = menu.find(m => m.id === id);
    return mi ? { ...mi, qty } : null;
  }).filter(Boolean) as (MenuItem & { qty: number })[];

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const setQty = (id: string, qty: number) => {
    setCartState(prev => {
      const next = { ...prev };
      if (qty <= 0) delete next[id]; else next[id] = qty;
      return next;
    });
  };

  const orderMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableId,
          items: items.map(i => ({ menuItemId: i.id, quantity: i.qty })),
        }),
      });
      if (!res.ok) throw new Error("Order failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      onOrderSuccess();
    },
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-[430px] bg-white rounded-t-[2rem] overflow-hidden shadow-2xl flex flex-col max-h-[85dvh]"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
          >
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-stone-100 flex-shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#C1440E]" />
                <h2 className="font-bold text-[#1B2A4A] text-lg">{t("cart", lang)}</h2>
                <span className="bg-[#C1440E] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {items.reduce((s, i) => s + i.qty, 0)}
                </span>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">
                <ChevronDown className="w-4 h-4 text-stone-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {items.length === 0 ? (
                <p className="text-center text-stone-400 text-sm py-10">{t("empty", lang)}</p>
              ) : (
                items.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0">
                      <img src={item.image} alt={gl(item.name)} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#1B2A4A] truncate">{gl(item.name)}</p>
                      <p className="text-[#C1440E] text-sm font-bold">{item.price * item.qty} ETB</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => setQty(item.id, item.qty - 1)}
                        className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors">
                        {item.qty === 1 ? <Trash2 className="w-3 h-3 text-stone-500" /> : <Minus className="w-3 h-3 text-stone-600" />}
                      </button>
                      <span className="w-6 text-center font-bold text-sm">{item.qty}</span>
                      <button onClick={() => setQty(item.id, item.qty + 1)}
                        className="w-8 h-8 rounded-xl bg-[#C1440E] hover:bg-[#a83a0c] flex items-center justify-center transition-colors">
                        <Plus className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 pb-8 pt-4 border-t border-stone-100 flex-shrink-0 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-stone-500 font-medium">{t("total", lang)}</span>
                  <span className="text-[#1B2A4A] font-bold text-xl">{total} ETB</span>
                </div>
                <button
                  onClick={() => orderMutation.mutate()}
                  disabled={orderMutation.isPending}
                  className="w-full bg-[#C1440E] hover:bg-[#a83a0c] active:bg-[#a83a0c] text-white font-bold py-4 rounded-2xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-[#C1440E]/25">
                  {orderMutation.isPending ? (
                    <>{t("ordering", lang)}</>
                  ) : (
                    <><ShoppingBag className="w-4 h-4" />{t("orderNow", lang)}</>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function OrderSuccessModal({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative bg-white rounded-3xl p-8 max-w-xs w-full text-center shadow-2xl"
        initial={{ scale: 0.85, y: 20 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
      >
        <motion.div
          className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5"
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.1 }}
        >
          <CheckCircle className="w-8 h-8 text-green-600" />
        </motion.div>
        <h2 className="font-serif font-bold text-[#1B2A4A] text-xl mb-2">{t("orderDone", lang)}</h2>
        <p className="text-stone-500 text-sm mb-6">{t("orderSub", lang)}</p>
        <button onClick={onClose}
          className="w-full bg-[#1B2A4A] text-white font-bold py-3.5 rounded-2xl transition-colors hover:bg-[#243760]">
          OK
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function MenuPage() {
  const params = useParams();
  const tableId = params.tableId || "1";

  const hasQrParam = new URLSearchParams(window.location.search).get("qr") === "true";
  if (hasQrParam) { try { sessionStorage.setItem("qr_" + tableId, "true"); } catch {} }
  const hasSession = (() => { try { return sessionStorage.getItem("qr_" + tableId) === "true"; } catch { return false; } })();
  if (!hasQrParam && !hasSession) return <QrGate tableId={tableId} />;

  return <MenuContent tableId={tableId} />;
}

function MenuContent({ tableId }: { tableId: string }) {
  const [lang, setLang] = useState<Lang>(() => {
    try { return (localStorage.getItem("menu_lang") as Lang) || "am"; } catch { return "am"; }
  });
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<Cart>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);

  const { data: settingsData } = useQuery<{ logo: string | null }>({
    queryKey: ["settings"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/settings`); return r.ok ? r.json() : { logo: null }; },
  });
  const restaurantLogo = settingsData?.logo ?? null;

  const { data: menuData = INITIAL_MENU } = useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/menu`);
      if (!res.ok) return INITIAL_MENU;
      return res.json() as Promise<MenuItem[]>;
    },
  });

  const { data: categories = INITIAL_CATEGORIES } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/categories`);
      if (!res.ok) return INITIAL_CATEGORIES;
      return res.json() as Promise<Category[]>;
    },
  });

  const callWaiter = useMutation({
    mutationFn: async () => {
      await fetch(`${API_BASE}/waiter-call`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId }),
      });
    },
    onSuccess: () => { setWaiterCalled(true); setTimeout(() => setWaiterCalled(false), 4000); },
  });

  const addToCart = (id: string) => setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const removeFromCart = (id: string) => setCart(prev => {
    const next = { ...prev };
    if ((next[id] || 0) <= 1) delete next[id]; else next[id]--;
    return next;
  });

  const totalCartItems = Object.values(cart).reduce((s, n) => s + n, 0);

  const allCategory: Category = { id: "all", name: { tr: "Tümü", en: "All", or: "Hundumaa", am: "ሁሉም" }, order: 0 };
  const allTabs = [allCategory, ...categories];
  const filteredItems = activeCategory === "all" ? menuData : menuData.filter(item => item.category === activeCategory);
  const gl = (map: LangMap | undefined) => map ? (map[lang] || map.tr || "") : "";

  return (
    <div className="min-h-[100dvh] bg-background max-w-[430px] mx-auto w-full flex flex-col relative shadow-2xl shadow-foreground/5 md:my-4 md:rounded-[2rem] overflow-hidden border border-border/50">

      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          lang={lang}
          onClose={() => setSelectedItem(null)}
          cartQty={cart[selectedItem.id] || 0}
          onAdd={() => addToCart(selectedItem.id)}
          onRemove={() => removeFromCart(selectedItem.id)}
        />
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        menu={menuData}
        lang={lang}
        tableId={tableId}
        onOrderSuccess={() => {
          setCart({});
          setCartOpen(false);
          setOrderSuccess(true);
        }}
      />

      <AnimatePresence>
        {orderSuccess && (
          <OrderSuccessModal lang={lang} onClose={() => setOrderSuccess(false)} />
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-20 border-b border-border/40 backdrop-blur-xl bg-background/95">
        <div className="relative w-full flex flex-col items-center justify-center py-8 px-6 overflow-hidden" style={{ minHeight: "160px" }}>
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/images/banner-bg.png')" }} />
          <div className="absolute inset-0 bg-[#1a0a00]/72 backdrop-blur-[2px]" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />

          <p className="relative text-[#D4AF37]/70 text-[10px] tracking-[0.35em] font-bold mb-2">مطعم</p>

          {restaurantLogo && (
            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#D4AF37]/40 shadow-lg mb-2 bg-white/5">
              <img src={restaurantLogo} alt="Logo" className="w-full h-full object-contain p-1" fetchPriority="high" />
            </div>
          )}

          <h1 className="relative font-serif text-3xl font-bold text-white tracking-[0.15em] uppercase drop-shadow-lg">AL-RISALA</h1>
          <p className="relative text-[#D4AF37]/90 text-sm font-bold tracking-[0.3em] mt-1">الرسالة</p>

          <div className="relative flex items-center gap-3 mt-3 w-48">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
            <span className="text-[#D4AF37]/80 text-[9px] tracking-[0.2em] font-semibold">✦</span>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
          </div>
        </div>

        <div className="fixed top-4 right-4 z-50">
          <button
            onClick={() => setLangMenuOpen(o => !o)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-xs font-bold text-white transition-colors backdrop-blur-sm"
          >
            <span>{lang === "tr" ? "🇹🇷" : lang === "en" ? "🇬🇧" : "🇪🇹"}</span>
            <span>{lang === "tr" ? "TR" : lang === "en" ? "EN" : lang === "or" ? "OR" : "AM"}</span>
            <span className="text-white/60 text-[10px]">▾</span>
          </button>
          {langMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setLangMenuOpen(false)} />
              <div className="fixed top-14 right-4 z-50 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden w-40 py-1">
                {([
                  { code: "tr", flag: "🇹🇷", label: "Türkçe" },
                  { code: "en", flag: "🇬🇧", label: "English" },
                  { code: "or", flag: "🇪🇹", label: "Afaan Oromoo" },
                  { code: "am", flag: "🇪🇹", label: "አማርኛ" },
                ] as { code: Lang; flag: string; label: string }[]).map(({ code, flag, label }) => (
                  <button key={code}
                    onClick={() => { setLang(code); setLangMenuOpen(false); try { localStorage.setItem("menu_lang", code); } catch {} }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                      lang === code ? "bg-primary/10 text-primary font-semibold" : "text-slate-700 hover:bg-slate-50"
                    )}>
                    <span className="text-base">{flag}</span>
                    <span className="flex-1 text-left">{label}</span>
                    {lang === code && <span className="text-primary text-xs font-bold">✓</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto py-3 px-6 no-scrollbar snap-x bg-background">
          {allTabs.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button key={category.id} onClick={() => setActiveCategory(category.id)}
                className={cn(
                  "snap-start px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex-shrink-0",
                  isActive
                    ? "bg-primary text-white shadow-md shadow-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}>
                {gl(category.name)}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 px-4 py-6 overflow-y-auto pb-28 bg-[#F8F5F2]">
        <div className="grid grid-cols-2 gap-4">
          {filteredItems.map((item, index) => {
            const eager = index < 4;
            const inCart = (cart[item.id] || 0) > 0;
            return (
              <div key={item.id} className="group flex flex-col bg-card rounded-[1.25rem] overflow-hidden shadow-sm border border-border/40 hover:shadow-md transition-shadow relative">
                {inCart && (
                  <span className="absolute top-2 left-2 z-10 bg-[#C1440E] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                    {cart[item.id]}
                  </span>
                )}
                <button onClick={() => setSelectedItem(item)} className="flex flex-col flex-1 text-left active:scale-[0.97] transition-transform">
                  <div className="relative aspect-square overflow-hidden bg-muted w-full">
                    <img src={item.image} alt={gl(item.name)}
                      className="w-full h-full object-cover"
                      style={{ filter: "brightness(1.08) saturate(1.12)" }}
                      loading={eager ? "eager" : "lazy"}
                      fetchPriority={eager ? "high" : "auto"}
                      decoding="async" width={200} height={200} />
                  </div>
                  <div className="px-3 pt-3 pb-2 flex flex-col">
                    <h3 className="font-serif font-bold text-foreground leading-tight text-sm mb-1">{gl(item.name)}</h3>
                    <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2 h-[2.4rem] overflow-hidden mb-2">
                      {gl(item.description)}
                    </p>
                  </div>
                </button>
                <div className="px-3 pb-3 flex items-center justify-between">
                  <span className="font-semibold text-primary">{item.price} ETB</span>
                  {inCart ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }}
                        className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors">
                        <Minus className="w-3 h-3 text-stone-600" />
                      </button>
                      <span className="w-5 text-center font-bold text-sm text-[#1B2A4A]">{cart[item.id]}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); addToCart(item.id); }}
                        className="w-7 h-7 rounded-full bg-[#C1440E] hover:bg-[#a83a0c] flex items-center justify-center transition-colors">
                        <Plus className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); addToCart(item.id); }}
                      className="w-8 h-8 rounded-full bg-[#C1440E] hover:bg-[#a83a0c] active:scale-90 flex items-center justify-center transition-all shadow-md shadow-[#C1440E]/30">
                      <Plus className="w-4 h-4 text-white" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 pb-6 flex items-end justify-between pointer-events-none z-30">

        <AnimatePresence>
          {totalCartItems > 0 && (
            <motion.button
              key="cart-btn"
              initial={{ scale: 0.7, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.7, opacity: 0, y: 16 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              onClick={() => setCartOpen(true)}
              className="pointer-events-auto flex items-center gap-2 bg-[#1B2A4A] text-white px-4 py-3 rounded-2xl font-bold shadow-lg shadow-[#1B2A4A]/30 active:scale-95 transition-transform"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs tracking-wide uppercase">{t("cart", lang)}</span>
              <span className="bg-[#C1440E] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {totalCartItems}
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        <div className="ml-auto">
          <AnimatePresence mode="wait">
            {waiterCalled ? (
              <motion.div key="success"
                initial={{ scale: 0.85, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.85, opacity: 0, y: 10 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="relative pointer-events-auto flex items-center gap-2 bg-green-500 text-white px-4 py-3 rounded-2xl font-bold shadow-lg shadow-green-500/30 overflow-hidden"
              >
                <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.05 }}>
                  <CheckCircle className="w-4 h-4" />
                </motion.div>
                <span className="text-xs tracking-wide uppercase">{t("waiterComing", lang)}</span>
                <motion.div
                  className="absolute bottom-0 left-0 h-0.5 bg-white/40 rounded-b-2xl"
                  initial={{ width: "100%" }} animate={{ width: "0%" }}
                  transition={{ duration: 4, ease: "linear" }}
                />
              </motion.div>
            ) : (
              <motion.button key="idle"
                initial={{ scale: 0.85, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.85, opacity: 0, y: 10 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                onClick={() => callWaiter.mutate()}
                disabled={callWaiter.isPending}
                className="pointer-events-auto flex items-center gap-2 bg-[#C1440E] text-white px-4 py-3 rounded-2xl font-bold shadow-lg shadow-[#C1440E]/40 active:scale-95 transition-transform disabled:opacity-60"
              >
                <motion.div
                  animate={callWaiter.isPending ? { rotate: [0, -15, 15, -15, 15, 0] } : {}}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.8 }}
                >
                  <Bell className="w-4 h-4" />
                </motion.div>
                <span className="text-xs tracking-wide uppercase">
                  {callWaiter.isPending ? t("calling", lang) : t("callWaiter", lang)}
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
