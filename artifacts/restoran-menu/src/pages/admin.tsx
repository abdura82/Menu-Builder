import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LogOut, Settings, UtensilsCrossed, Table2, Layers, Plus, Pencil, Trash2,
  Check, X, Download, LayoutDashboard, Bell, ShoppingBag,
  Package, AlertCircle,
  Camera, Save, ChevronDown, Search, Eye, EyeOff, Menu as MenuIcon,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QRCodeCanvas } from "qrcode.react";

const API_BASE = "/api";

type Tab = "dashboard" | "menu" | "categories" | "tables";
type Lang = "tr" | "en" | "or" | "am";
interface LangMap { tr: string; en: string; or: string; am: string; }
interface MenuItem { id: string; name: LangMap; description: LangMap; price: number; category: string; image: string; hidden?: boolean; }
interface Category { id: string; name: LangMap; order: number; }
interface Table { id: string; number: number; location: string; status: string; activeOrderCount: number; }

function getToken() { try { return localStorage.getItem("admin_token") || ""; } catch { return ""; } }
function storeToken(t: string) { try { localStorage.setItem("admin_token", t); } catch {} }
function clearToken() { try { localStorage.removeItem("admin_token"); } catch {} }
function authFetch(url: string, options: RequestInit = {}) {
  return fetch(url, { ...options, headers: { ...options.headers as Record<string, string>, "Authorization": `Bearer ${getToken()}`, "Content-Type": "application/json" } });
}
async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${getToken()}` },
    body: form,
  });
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json() as { url: string };
  return data.url;
}

/* ═══════════════════════ LOGIN PAGE ═══════════════════════ */
export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isLogged, setIsLogged] = useState(() => !!getToken());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin", pin })
    });
    setLoading(false);
    if (res.ok) {
      const { token } = await res.json();
      storeToken(token);
      setIsLogged(true);
      setError("");
    } else {
      setError("Hatalı PIN. Lütfen tekrar deneyin.");
      setPin("");
    }
  };

  if (!isLogged) {
    return (
      <div className="min-h-[100dvh] bg-[#F8F5F0] flex items-center justify-center p-4"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-[#C1440E]/5" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-[#1B2A4A]/5" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative w-full max-w-sm"
        >
          <div className="bg-white rounded-3xl shadow-2xl shadow-stone-200/80 overflow-hidden">
            <div className="bg-[#0f172a] px-8 py-7 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 11px)" }} />
              <div className="relative">
                <p className="text-[#D4AF37]/70 text-[10px] tracking-[0.4em] font-bold mb-1">مطعم</p>
                <h1 className="text-white text-2xl font-serif font-bold tracking-[0.12em]">AL-RISALA</h1>
                <p className="text-white/40 text-xs tracking-[0.25em] mt-1">الرسالة</p>
                <div className="flex items-center gap-3 justify-center mt-3">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/40" />
                  <span className="text-[#D4AF37]/60 text-[9px]">✦</span>
                  <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/40" />
                </div>
              </div>
            </div>
            <div className="px-6 sm:px-8 py-8">
              <div className="mb-6 text-center">
                <h2 className="text-xl font-bold text-[#1B2A4A]">Yönetici Girişi</h2>
                <p className="text-stone-400 text-sm mt-1">PIN kodunuzu giriniz</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  placeholder="• • • •"
                  className="w-full border-2 border-stone-200 focus:border-[#C1440E] bg-stone-50 text-center text-4xl tracking-[0.6em] text-[#1B2A4A] rounded-2xl py-5 outline-none transition-colors font-bold placeholder:text-stone-300 placeholder:tracking-[0.5em] placeholder:text-2xl"
                  autoFocus
                />
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl text-sm"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                    </motion.div>
                  )}
                </AnimatePresence>
                <button
                  type="submit"
                  disabled={loading || !pin}
                  className="w-full bg-[#C1440E] hover:bg-[#a83a0c] active:bg-[#a83a0c] text-white font-semibold py-4 rounded-2xl transition-colors disabled:opacity-40 flex items-center justify-center gap-2 shadow-lg shadow-[#C1440E]/20 touch-manipulation"
                >
                  {loading ? <><Circle className="w-4 h-4 animate-spin" />Doğrulanıyor...</> : "Giriş Yap →"}
                </button>
              </form>
              <button onClick={() => navigate("/")} className="w-full text-stone-400 hover:text-stone-600 text-sm py-3 mt-3 transition-colors touch-manipulation">
                ← Ana Sayfaya Dön
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => { clearToken(); setIsLogged(false); navigate("/"); }} />;
}

/* ═══════════════════════ LAYOUT ═══════════════════════ */
function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { setSidebarOpen(false); }, [activeTab]);

  const navItems: { id: Tab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: "dashboard",  label: "Dashboard",     shortLabel: "Ana",   icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
    { id: "menu",       label: "Menü",          shortLabel: "Menü",  icon: <UtensilsCrossed className="w-[18px] h-[18px]" /> },
    { id: "categories", label: "Kategoriler",   shortLabel: "Kat.",  icon: <Layers className="w-[18px] h-[18px]" /> },
    { id: "tables",     label: "Masalar",       shortLabel: "Masa",  icon: <Table2 className="w-[18px] h-[18px]" /> },
  ];

  const titles: Record<Tab, string> = {
    dashboard: "Dashboard", menu: "Menü Yönetimi", categories: "Kategoriler",
    tables: "Masa Yönetimi",
  };

  const activeItem = navItems.find(n => n.id === activeTab)!;

  return (
    <div className="h-[100dvh] bg-[#F0F2F5] flex overflow-hidden">

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed top-0 left-0 h-full w-[240px] bg-[#0f172a] flex flex-col z-50 transition-transform duration-300 ease-in-out",
        "lg:translate-x-0 lg:relative lg:flex lg:flex-shrink-0",
        sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      )}>
        <div className="px-4 py-5 flex items-center justify-between flex-shrink-0"
          style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#C1440E] rounded-lg flex items-center justify-center flex-shrink-0">
              <UtensilsCrossed className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none tracking-wide">AL-RISALA</p>
              <p className="text-white/30 text-[10px] mt-0.5 tracking-wide">Admin Panel</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/30 hover:text-white/70 transition-colors p-1.5 rounded-lg touch-manipulation">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left touch-manipulation",
                  isActive
                    ? "bg-white/10 text-white font-medium border border-white/8"
                    : "text-white/40 hover:text-white/70 hover:bg-white/5 active:bg-white/8"
                )}
              >
                <span className={cn("flex-shrink-0 w-[18px] h-[18px]", isActive ? "text-[#C1440E]" : "text-white/35")}>{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {isActive && <span className="w-1 h-4 bg-[#C1440E] rounded-full flex-shrink-0" />}
              </button>
            );
          })}
        </nav>

        <div className="mx-3 border-t border-white/8" />

        <div className="px-3 py-3 flex-shrink-0"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/35 hover:text-white/60 hover:bg-white/5 transition-all touch-manipulation"
          >
            <LogOut className="w-4 h-4" />Çıkış Yap
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden bg-[#0f172a] px-4 flex items-center gap-3 sticky top-0 z-30 flex-shrink-0"
          style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))", paddingBottom: "0.75rem" }}>
          <button onClick={() => setSidebarOpen(true)} className="text-white/50 hover:text-white transition-colors p-2 -ml-2 rounded-lg touch-manipulation">
            <MenuIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-[#C1440E] flex-shrink-0">{activeItem.icon}</span>
            <h1 className="text-white font-semibold text-base truncate">{titles[activeTab]}</h1>
          </div>
          <button onClick={onLogout} className="text-white/30 hover:text-white/60 transition-colors p-2 -mr-1 rounded-lg touch-manipulation">
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <header className="hidden lg:flex bg-white border-b border-slate-200/60 px-8 py-3.5 items-center gap-4 sticky top-0 z-10 flex-shrink-0 shadow-sm shadow-slate-100">
          <div className="flex-1 flex items-center gap-3">
            <span className="text-[#C1440E]">{activeItem.icon}</span>
            <h1 className="text-lg font-bold text-slate-800">{titles[activeTab]}</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overscroll-contain" style={{
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))"
        }}>
          <div className="p-4 sm:p-5 lg:p-7 max-w-7xl">
            <div>
              {activeTab === "dashboard"  && <DashboardTab setActiveTab={setActiveTab} />}
              {activeTab === "menu"       && <MenuTab />}
              {activeTab === "categories" && <CategoriesTab />}
              {activeTab === "tables"     && <TablesTab />}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ═══════════════════════ DASHBOARD TAB ═══════════════════════ */
function DashboardTab({ setActiveTab }: { setActiveTab: (t: Tab) => void }) {
  const { data: menu = [] }       = useQuery<MenuItem[]>({ queryKey: ["admin-menu"],       queryFn: async () => { const r = await fetch(`${API_BASE}/menu`);             return r.json(); } });
  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["admin-categories"], queryFn: async () => { const r = await fetch(`${API_BASE}/categories`);      return r.json(); } });
  const { data: tables = [] }     = useQuery<Table[]>({    queryKey: ["admin-tables"],      queryFn: async () => { const r = await authFetch(`${API_BASE}/tables`);       return r.json(); } });
  const { data: orders = [] }     = useQuery<any[]>({      queryKey: ["admin-orders"],      queryFn: async () => { const r = await authFetch(`${API_BASE}/orders`);       return r.json(); } });
  const { data: calls = [] }      = useQuery<any[]>({      queryKey: ["admin-calls"],       queryFn: async () => { const r = await authFetch(`${API_BASE}/waiter-calls`); return r.json(); } });

  const occupiedTables = tables.filter(t => t.status === "occupied").length;
  const activeOrders   = orders.filter((o: any) => o.status !== "teslim edildi" && o.status !== "iptal").length;
  const pendingOrders  = orders.filter((o: any) => o.status === "bekliyor").length;

  const stats = [
    { label: "Toplam Ürün",       value: menu.length,                        icon: <Package className="w-5 h-5" />,    color: "bg-violet-50 text-violet-600",   tab: "menu" as Tab },
    { label: "Aktif Siparişler",  value: activeOrders,                        icon: <ShoppingBag className="w-5 h-5" />, color: "bg-amber-50 text-amber-600",     tab: null as Tab | null },
    { label: "Dolu Masalar",      value: `${occupiedTables}/${tables.length}`,icon: <Table2 className="w-5 h-5" />,    color: "bg-blue-50 text-blue-600",       tab: "tables" as Tab },
    { label: "Garson Çağrıları",  value: calls.length,                        icon: <Bell className="w-5 h-5" />,       color: calls.length > 0 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-400", tab: null as Tab | null },
  ];

  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);
  const statusStyle: Record<string, string> = {
    "bekliyor":      "bg-amber-100 text-amber-700",
    "hazirlaniyor":  "bg-blue-100 text-blue-700",
    "teslim edildi": "bg-green-100 text-green-700",
    "iptal":         "bg-red-100 text-red-500",
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => s.tab && setActiveTab(s.tab)}
            className={cn(
              "bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col gap-3",
              s.tab && "cursor-pointer hover:shadow-md active:shadow-md transition-all touch-manipulation"
            )}
          >
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", s.color)}>{s.icon}</div>
            <div>
              <p className="text-2xl font-bold text-[#1B2A4A] leading-none">{s.value}</p>
              <p className="text-slate-400 text-xs mt-1 leading-tight">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-[#1B2A4A] text-sm">Son Siparişler</h3>
            {pendingOrders > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">{pendingOrders} bekliyor</span>
            )}
          </div>
          {recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <ShoppingBag className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">Henüz sipariş yok</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {recentOrders.map((order: any) => (
                <div key={order.id} className="px-5 py-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm text-slate-600">{order.tableId}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1B2A4A] truncate">Masa {order.tableId}</p>
                    <p className="text-xs text-slate-400">{order.items?.length} ürün · {order.totalPrice} Br</p>
                  </div>
                  <span className={cn("px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0", statusStyle[order.status] || "bg-slate-100 text-slate-500")}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-50 flex items-center gap-2">
              <Bell className={cn("w-4 h-4", calls.length > 0 ? "text-red-500" : "text-slate-300")} />
              <h3 className="font-bold text-[#1B2A4A] text-sm">Garson Çağrıları</h3>
              {calls.length > 0 && <span className="ml-auto bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{calls.length}</span>}
            </div>
            {calls.length === 0 ? (
              <div className="px-5 py-8 text-center"><p className="text-slate-300 text-sm">Bekleyen çağrı yok</p></div>
            ) : (
              <div className="p-3 space-y-2">
                {(calls as any[]).map((c: any) => (
                  <div key={c.tableId} className="flex items-center gap-3 bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="font-semibold text-red-700 text-sm flex-1">Masa {c.tableId}</span>
                    <span className="text-xs text-red-400">Çağırıyor</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 space-y-2">
            <h3 className="font-bold text-[#1B2A4A] text-sm mb-3">Hızlı İşlemler</h3>
            {[
              { label: "Menüye Ürün Ekle",    tab: "menu" as Tab,   icon: <UtensilsCrossed className="w-4 h-4" /> },
              { label: "Masa Ekle",            tab: "tables" as Tab, icon: <Table2 className="w-4 h-4" /> },
            ].map((a, i) => (
              <button key={i} onClick={() => setActiveTab(a.tab)}
                className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-[#1B2A4A] hover:text-white active:bg-[#1B2A4A] active:text-white rounded-xl text-sm font-medium text-slate-600 transition-colors group touch-manipulation">
                <span className="text-[#1B2A4A] group-hover:text-white group-active:text-white transition-colors">{a.icon}</span>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ MENU TAB ═══════════════════════ */
function MenuTab() {
  const queryClient = useQueryClient();
  const [editItem, setEditItem]   = useState<MenuItem | null>(null);
  const [showForm, setShowForm]   = useState(false);
  const [filterCat, setFilterCat] = useState("all");
  const [showHidden, setShowHidden] = useState(false);
  const [search, setSearch]       = useState("");

  const { data: menu = [] } = useQuery<MenuItem[]>({
    queryKey: ["admin-menu"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/menu?showHidden=1`); return r.json(); }
  });
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["admin-categories"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); return r.json(); }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/menu/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menu"] })
  });
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const isEdit = !!data.id && menu.some(m => m.id === data.id);
      await authFetch(isEdit ? `${API_BASE}/menu/${data.id}` : `${API_BASE}/menu`, { method: isEdit ? "PUT" : "POST", body: JSON.stringify(data) });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-menu"] }); setShowForm(false); setEditItem(null); }
  });
  const toggleHiddenMutation = useMutation({
    mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => {
      await authFetch(`${API_BASE}/menu/${id}`, { method: "PATCH", body: JSON.stringify({ hidden }) });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menu"] })
  });

  const visibleMenu = menu.filter(m => !m.hidden);
  const hiddenItems = menu.filter(m => m.hidden);

  const q = search.trim().toLowerCase();
  const displayItems = (showHidden ? hiddenItems : visibleMenu).filter(item => {
    if (filterCat !== "all" && item.category !== filterCat) return false;
    if (q && !item.name?.tr?.toLowerCase().includes(q) && !item.name?.en?.toLowerCase().includes(q)) return false;
    return true;
  });

  function catCount(catId: string) {
    const src = showHidden ? hiddenItems : visibleMenu;
    return catId === "all" ? src.length : src.filter(m => m.category === catId).length;
  }

  return (
    <div className="flex gap-5 min-h-[70vh]">
      <aside className="hidden lg:flex flex-col w-52 flex-shrink-0 gap-1">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1">Kategoriler</p>

        <button
          onClick={() => { setFilterCat("all"); setShowHidden(false); }}
          className={cn(
            "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left touch-manipulation",
            !showHidden && filterCat === "all"
              ? "bg-[#C1440E] text-white shadow-sm shadow-[#C1440E]/20"
              : "text-slate-600 hover:bg-white hover:shadow-sm"
          )}
        >
          <span>Tümü</span>
          <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded-md", !showHidden && filterCat === "all" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500")}>
            {visibleMenu.length}
          </span>
        </button>

        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => { setFilterCat(cat.id); setShowHidden(false); }}
            className={cn(
              "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left touch-manipulation",
              !showHidden && filterCat === cat.id
                ? "bg-[#C1440E] text-white shadow-sm shadow-[#C1440E]/20"
                : "text-slate-600 hover:bg-white hover:shadow-sm"
            )}
          >
            <span className="truncate">{cat.name?.tr}</span>
            <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded-md flex-shrink-0 ml-1", !showHidden && filterCat === cat.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500")}>
              {catCount(cat.id)}
            </span>
          </button>
        ))}

        {hiddenItems.length > 0 && (
          <>
            <div className="my-2 border-t border-slate-200" />
            <button
              onClick={() => { setShowHidden(true); setFilterCat("all"); }}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left touch-manipulation",
                showHidden
                  ? "bg-slate-700 text-white"
                  : "text-slate-500 hover:bg-white hover:shadow-sm"
              )}
            >
              <span className="flex items-center gap-1.5"><EyeOff className="w-3.5 h-3.5" />Gizli</span>
              <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded-md", showHidden ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500")}>
                {hiddenItems.length}
              </span>
            </button>
          </>
        )}
      </aside>

      <div className="flex-1 min-w-0 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Ürün ara…"
              className="w-full bg-white border border-stone-200 focus:border-[#C1440E] rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-700 outline-none transition-colors"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 touch-manipulation">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => { setEditItem(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm shadow-[#C1440E]/20 touch-manipulation flex-shrink-0"
          >
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Ürün Ekle</span><span className="sm:hidden">Ekle</span>
          </button>
        </div>

        <div className="lg:hidden -mx-1 px-1 overflow-x-auto">
          <div className="flex gap-2 pb-1" style={{ width: "max-content" }}>
            <button
              onClick={() => { setFilterCat("all"); setShowHidden(false); }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap touch-manipulation",
                !showHidden && filterCat === "all"
                  ? "bg-[#C1440E] text-white"
                  : "bg-white border border-stone-200 text-slate-600"
              )}
            >
              Tümü <span className="text-[11px] opacity-70">({visibleMenu.length})</span>
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setFilterCat(cat.id); setShowHidden(false); }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap touch-manipulation",
                  !showHidden && filterCat === cat.id
                    ? "bg-[#C1440E] text-white"
                    : "bg-white border border-stone-200 text-slate-600"
                )}
              >
                {cat.name?.tr} <span className="text-[11px] opacity-70">({visibleMenu.filter(m => m.category === cat.id).length})</span>
              </button>
            ))}
            {hiddenItems.length > 0 && (
              <button
                onClick={() => { setShowHidden(true); setFilterCat("all"); }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap touch-manipulation flex items-center gap-1.5",
                  showHidden
                    ? "bg-slate-700 text-white"
                    : "bg-white border border-dashed border-slate-300 text-slate-500"
                )}
              >
                <EyeOff className="w-3.5 h-3.5" /> Gizli <span className="text-[11px] opacity-70">({hiddenItems.length})</span>
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          {displayItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-stone-300">
              <Search className="w-10 h-10 mb-3" />
              <p className="text-stone-400 font-semibold text-sm">Ürün bulunamadı</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-50">
              <AnimatePresence initial={false}>
                {displayItems.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                    transition={{ duration: 0.15, delay: idx * 0.02 }}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 hover:bg-slate-50/80 transition-colors group",
                      showHidden && "opacity-60"
                    )}
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-stone-100">
                      {item.image
                        ? <img src={item.image} alt={item.name?.tr} className="w-full h-full object-cover" loading="lazy" />
                        : <div className="w-full h-full flex items-center justify-center"><Camera className="w-5 h-5 text-stone-300" /></div>
                      }
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate">{item.name?.tr}</p>
                      <p className="text-stone-400 text-xs truncate mt-0.5">{item.description?.tr || <span className="italic">Açıklama yok</span>}</p>
                    </div>

                    <span className="hidden sm:block text-xs text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-lg flex-shrink-0 capitalize max-w-[90px] truncate">
                      {categories.find(c => c.id === item.category)?.name?.tr || item.category}
                    </span>

                    <span className="font-bold text-[#C1440E] text-sm flex-shrink-0 w-16 text-right">
                      {item.price} Br
                    </span>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {showHidden ? (
                        <button
                          onClick={() => toggleHiddenMutation.mutate({ id: item.id, hidden: false })}
                          title="Göster"
                          className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors touch-manipulation"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleHiddenMutation.mutate({ id: item.id, hidden: true })}
                          title="Gizle"
                          className="p-2 rounded-lg bg-amber-50 text-amber-500 hover:bg-amber-100 transition-colors touch-manipulation"
                        >
                          <EyeOff className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => { setEditItem(item); setShowForm(true); }}
                        title="Düzenle"
                        className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors touch-manipulation"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) deleteMutation.mutate(item.id); }}
                        title="Sil"
                        className="p-2 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-colors touch-manipulation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <MenuItemForm
          categories={categories}
          initialData={editItem}
          onSave={d => saveMutation.mutate(d)}
          onCancel={() => { setShowForm(false); setEditItem(null); }}
          isSaving={saveMutation.isPending}
        />
      )}
    </div>
  );
}

const LANGS: { code: Lang; flag: string; label: string; placeholder: { name: string; desc: string } }[] = [
  { code: "tr", flag: "🇹🇷", label: "Türkçe",      placeholder: { name: "Ürün adı",        desc: "Kısa açıklama" } },
  { code: "en", flag: "🇬🇧", label: "English",      placeholder: { name: "Product name",    desc: "Short description" } },
  { code: "or", flag: "🇪🇹", label: "Afaan Oromoo", placeholder: { name: "Maqaa oomishaa",  desc: "Ibsa gabaabaa" } },
  { code: "am", flag: "🇪🇹", label: "አማርኛ",        placeholder: { name: "የምርት ስም",        desc: "አጭር መግለጫ" } },
];

function MenuItemForm({ categories, initialData, onSave, onCancel, isSaving }: {
  categories: Category[]; initialData: MenuItem | null;
  onSave: (d: any) => void; onCancel: () => void; isSaving: boolean;
}) {
  const [activeLang, setActiveLang] = useState<Lang>("tr");
  const [price, setPrice] = useState(initialData?.price?.toString() || "");
  const [category, setCat]= useState(initialData?.category || categories[0]?.id || "");
  const [image, setImage] = useState(initialData?.image || "");
  const [nameMap, setName]= useState<LangMap>(initialData?.name || { tr: "", en: "", or: "", am: "" });
  const [descMap, setDesc]= useState<LangMap>(initialData?.description || { tr: "", en: "", or: "", am: "" });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const activeMeta = LANGS.find(l => l.code === activeLang)!;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(""); setUploading(true);
    try { const url = await uploadImage(file); setImage(url); }
    catch { setUploadError("Yükleme başarısız. Tekrar deneyin."); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ""; }
  }

  function handleSave() {
    const id = initialData?.id || nameMap.tr.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 48) || `item-${Date.now()}`;
    onSave({ id, name: nameMap, description: descMap, price: Number(price), category, image });
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={e => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl overflow-hidden flex flex-col"
        style={{ maxHeight: "92dvh" }}
      >
        <div className="sm:hidden flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 bg-stone-300 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 flex-shrink-0">
          <h3 className="font-bold text-[#1B2A4A] text-base">{initialData ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}</h3>
          <button onClick={onCancel} className="p-2 hover:bg-stone-100 rounded-xl text-stone-400 transition-colors touch-manipulation"><X className="w-5 h-5" /></button>
        </div>

        <div className="overflow-y-auto flex-1 overscroll-contain">
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Fotoğraf</p>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                <div
                  onClick={() => !uploading && fileInputRef.current?.click()}
                  className={cn("relative w-full h-36 rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer transition-colors group touch-manipulation", image ? "border-stone-200" : "border-stone-200 hover:border-[#C1440E]/50")}
                >
                  {image ? (
                    <>
                      <img src={image} alt="" className="w-full h-full object-cover group-hover:opacity-80 transition-opacity" loading="lazy" decoding="async" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                        <span className="text-white text-xs font-semibold bg-black/50 px-3 py-1.5 rounded-full">Değiştir</span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-stone-300">
                      {uploading ? <div className="w-6 h-6 border-2 border-[#C1440E]/40 border-t-[#C1440E] rounded-full animate-spin" /> : <Camera className="w-8 h-8" />}
                      <span className="text-xs font-medium text-stone-400">{uploading ? "Yükleniyor…" : "Fotoğraf seç"}</span>
                    </div>
                  )}
                </div>
                {uploadError && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{uploadError}</p>}
                <input value={image} onChange={e => setImage(e.target.value)} className="form-input text-xs mt-2" placeholder="veya URL yapıştır…" />
              </div>

              <FormField label="Fiyat (Br)" hint="*">
                <input type="number" inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} className="form-input" placeholder="0" min="0" />
              </FormField>

              <FormField label="Kategori">
                <div className="relative">
                  <select value={category} onChange={e => setCat(e.target.value)} className="form-input appearance-none pr-9 touch-manipulation">
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </FormField>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-3">İsim ve Açıklama</p>
                <div className="flex gap-1.5 flex-wrap">
                  {LANGS.map(l => {
                    const filled = !!(nameMap[l.code] && descMap[l.code]);
                    return (
                      <button key={l.code} onClick={() => setActiveLang(l.code)}
                        className={cn("flex items-center gap-1 px-3 py-2 rounded-full text-xs font-bold transition-colors touch-manipulation",
                          activeLang === l.code ? "bg-[#C1440E] text-white" : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                        )}>
                        <span>{l.flag}</span><span>{l.code.toUpperCase()}</span>
                        {filled && activeLang !== l.code && <span className="w-1.5 h-1.5 rounded-full bg-green-400 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <FormField label="ÜRÜN ADI" hint="*">
                <input
                  value={nameMap[activeLang]}
                  onChange={e => setName({ ...nameMap, [activeLang]: e.target.value })}
                  className="form-input"
                  placeholder={activeLang === "tr" ? "Zorunlu alan..." : activeMeta.placeholder.name}
                />
              </FormField>

              <FormField label="AÇIKLAMA">
                <textarea
                  value={descMap[activeLang]}
                  onChange={e => setDesc({ ...descMap, [activeLang]: e.target.value })}
                  className="form-input resize-none"
                  rows={5}
                  placeholder={activeMeta.placeholder.desc}
                />
              </FormField>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-stone-100 flex items-center justify-end gap-3 flex-shrink-0"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          <button onClick={onCancel} className="px-5 py-3 text-stone-500 hover:bg-stone-100 rounded-xl text-sm transition-colors font-medium touch-manipulation">İptal</button>
          <button
            onClick={handleSave}
            disabled={isSaving || !nameMap.tr || !price}
            className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-6 py-3 rounded-xl font-semibold text-sm disabled:opacity-40 transition-colors shadow-sm shadow-[#C1440E]/20 touch-manipulation"
          >
            <Save className="w-4 h-4" />{isSaving ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function FormField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline gap-1.5">
        <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">{label}</label>
        {hint && <span className="text-[#C1440E] text-xs font-bold">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════ CATEGORIES TAB ═══════════════════════ */
function CategoriesTab() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editCat, setEditCat]   = useState<Category | null>(null);
  const [form, setForm]         = useState({ id: "", tr: "", en: "", or: "", am: "" });

  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["admin-categories"], queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); return r.json(); } });
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const isEdit = !!editCat;
      await authFetch(isEdit ? `${API_BASE}/categories/${editCat!.id}` : `${API_BASE}/categories`, { method: isEdit ? "PUT" : "POST", body: JSON.stringify(data) });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-categories"] }); setShowForm(false); setEditCat(null); }
  });
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/categories/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-categories"] })
  });

  function openAdd() { setEditCat(null); setForm({ id: "", tr: "", en: "", or: "", am: "" }); setShowForm(true); }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{categories.length}</span> kategori
        </p>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm shadow-[#C1440E]/20 touch-manipulation"
        >
          <Plus className="w-4 h-4" /> Kategori Ekle
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-sm">
                {editCat ? "Kategori Düzenle" : "Yeni Kategori"}
              </h3>
              <button
                onClick={() => { setShowForm(false); setEditCat(null); }}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors touch-manipulation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {LANGS.map(l => {
                const key = l.code as "tr"|"en"|"or"|"am";
                return (
                  <div key={l.code} className="flex items-center gap-3">
                    <span className="text-base flex-shrink-0 w-7 text-center">{l.flag}</span>
                    <span className="text-xs font-medium text-slate-400 w-16 flex-shrink-0 hidden sm:block">{l.label}</span>
                    <input
                      value={form[key]}
                      onChange={e => setForm({ ...form, [key]: e.target.value })}
                      className="flex-1 bg-slate-50 border border-slate-200 focus:border-[#C1440E] focus:bg-white rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors"
                      placeholder={l.code === "tr" ? "ör. Başlangıçlar" : l.code === "en" ? "e.g. Starters" : l.code === "or" ? "Calqabee" : "ቀዳሚ ምግቦች"}
                    />
                    {form[key] && <Check className="w-4 h-4 text-green-500 flex-shrink-0" />}
                  </div>
                );
              })}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    const id = editCat?.id || form.tr.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 48) || `cat-${Date.now()}`;
                    saveMutation.mutate({ id, name: { tr: form.tr, en: form.en, or: form.or, am: form.am }, order: editCat?.order || categories.length + 1 });
                  }}
                  disabled={saveMutation.isPending || !form.tr}
                  className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-5 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-40 transition-colors touch-manipulation"
                >
                  <Save className="w-4 h-4" />{saveMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
                </button>
                <button
                  onClick={() => { setShowForm(false); setEditCat(null); }}
                  className="px-4 py-2.5 text-slate-400 hover:bg-slate-100 rounded-xl text-sm transition-colors touch-manipulation"
                >
                  İptal
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-300">
            <Layers className="w-10 h-10 mb-3" />
            <p className="text-slate-400 font-semibold text-sm">Henüz kategori eklenmedi</p>
            <button onClick={openAdd} className="mt-3 text-[#C1440E] text-sm font-semibold hover:underline touch-manipulation">+ İlk kategoriyi ekle</button>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {categories.map((cat, i) => (
              <div
                key={cat.id}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 transition-colors group",
                  editCat?.id === cat.id && showForm && "bg-orange-50/40"
                )}
              >
                <span className="w-6 text-center text-xs font-bold text-slate-300 flex-shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm">{cat.name?.tr}</p>
                  <p className="text-slate-400 text-xs truncate mt-0.5">
                    {[cat.name?.en, cat.name?.or, cat.name?.am].filter(Boolean).join("  ·  ")}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => {
                      if (editCat?.id === cat.id && showForm) { setShowForm(false); setEditCat(null); return; }
                      setEditCat(cat);
                      setForm({ id: cat.id, tr: cat.name.tr, en: cat.name.en, or: cat.name.or, am: cat.name.am });
                      setShowForm(true);
                    }}
                    className={cn(
                      "p-2 rounded-lg transition-colors touch-manipulation",
                      editCat?.id === cat.id && showForm
                        ? "bg-[#C1440E] text-white"
                        : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    )}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => { if (confirm(`"${cat.name?.tr}" silinsin mi?`)) deleteMutation.mutate(cat.id); }}
                    className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors touch-manipulation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════ TABLES TAB ═══════════════════════ */
function TablesTab() {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newLoc, setNewLoc]   = useState("");

  const { data: tables = [] } = useQuery<Table[]>({ queryKey: ["admin-tables"], queryFn: async () => { const r = await authFetch(`${API_BASE}/tables`); return r.json(); } });
  const addMutation = useMutation({
    mutationFn: async () => { await authFetch(`${API_BASE}/tables`, { method: "POST", body: JSON.stringify({ name: `Masa ${(tables.length || 0) + 1}`, location: newLoc || "İç Salon" }) }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-tables"] }); setShowAdd(false); setNewLoc(""); }
  });
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/tables/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-tables"] })
  });

  const statusColor: Record<string, string> = {
    available: "bg-green-100 text-green-700 border-green-200",
    occupied:  "bg-amber-100 text-amber-700 border-amber-200",
    reserved:  "bg-blue-100 text-blue-700 border-blue-200",
  };
  const statusLabel: Record<string, string> = { available: "Boş", occupied: "Dolu", reserved: "Rezerve" };

  function getQrUrl(tableId: string) {
    return `${window.location.origin}/masa/${tableId}?qr=true`;
  }
  function downloadQr(tableId: string, tableNumber: number) {
    const qrCanvas = document.getElementById(`table-qr-dl-${tableId}`) as HTMLCanvasElement;
    if (!qrCanvas) return;
    const link = document.createElement("a");
    link.download = `al-risala-masa-${tableNumber}.png`;
    link.href = qrCanvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-[#1B2A4A] text-base sm:text-lg">Masa Yönetimi</h2>
          <p className="text-slate-400 text-xs mt-0.5">{tables.length} masa kayıtlı</p>
        </div>
        <button
          onClick={() => setShowAdd(v => !v)}
          className="flex items-center gap-2 bg-[#1B2A4A] text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#243760] active:bg-[#243760] transition-colors touch-manipulation shadow-sm"
        >
          <Plus className="w-4 h-4" /> Masa Ekle
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            key="add-form"
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/80">
                <h3 className="font-bold text-[#1B2A4A] text-sm">Yeni Masa Ekle</h3>
                <button onClick={() => { setShowAdd(false); setNewLoc(""); }} className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors touch-manipulation">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex gap-3 items-end">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-slate-500 mb-1.5 block">Konum <span className="text-slate-300 font-normal">(isteğe bağlı)</span></label>
                  <input
                    value={newLoc}
                    onChange={e => setNewLoc(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addMutation.mutate()}
                    placeholder="Örn: Bahçe, Pencere, İç Salon..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#1B2A4A] rounded-xl px-4 py-2.5 text-sm outline-none transition-colors"
                  />
                </div>
                <button
                  onClick={() => addMutation.mutate()}
                  disabled={addMutation.isPending}
                  className="flex items-center gap-2 bg-[#1B2A4A] text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#243760] transition-colors disabled:opacity-40 touch-manipulation whitespace-nowrap"
                >
                  {addMutation.isPending ? "Ekleniyor..." : <><Check className="w-4 h-4" /> Ekle</>}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {tables.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-14 text-center">
          <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
            <Table2 className="w-7 h-7 text-slate-300" />
          </div>
          <p className="font-semibold text-slate-400 text-sm">Henüz masa eklenmedi</p>
          <p className="text-slate-300 text-xs mt-1">Yukarıdaki "Masa Ekle" butonuna tıklayın</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {tables.map(table => (
            <div key={table.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#1B2A4A] rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-black text-sm">{table.number}</span>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">Masa {table.number}</p>
                    <p className="text-slate-400 text-xs">{table.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[10px] font-bold px-2 py-1 rounded-full border", statusColor[table.status] || "bg-slate-100 text-slate-500 border-slate-200")}>
                    {statusLabel[table.status] || table.status}
                  </span>
                  <button
                    onClick={() => { if (confirm(`Masa ${table.number} silinsin mi?`)) deleteMutation.mutate(table.id); }}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors touch-manipulation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 flex items-center gap-4">
                <div className="w-20 h-20 bg-white rounded-xl border border-slate-100 flex items-center justify-center flex-shrink-0 p-1.5">
                  <QRCodeCanvas
                    id={`table-qr-dl-${table.id}`}
                    value={getQrUrl(table.id)}
                    size={68}
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                    level="M"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-xs text-slate-400 font-mono truncate">/masa/{table.id}</p>
                  <button
                    onClick={() => downloadQr(table.id, table.number)}
                    className="w-full flex items-center justify-center gap-2 bg-[#1B2A4A] hover:bg-[#243760] active:bg-[#243760] text-white text-xs font-semibold py-2.5 rounded-xl transition-colors touch-manipulation"
                  >
                    <Download className="w-3.5 h-3.5" />QR İndir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
