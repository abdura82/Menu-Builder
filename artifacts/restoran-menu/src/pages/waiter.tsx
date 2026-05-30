import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, CheckCircle, ChefHat, XCircle, LogOut,
  UtensilsCrossed, AlertCircle, Wifi, Clock, RefreshCw, Volume2, VolumeX
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useInterval } from "@/hooks/use-interval";
import { useLocation } from "wouter";

/* ─── SOUND ENGINE ───────────────────────────────────────────── */
function useNotificationSound() {
  const ctx = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctx.current || ctx.current.state === "closed") {
      ctx.current = new AudioContext();
    }
    if (ctx.current.state === "suspended") ctx.current.resume();
    return ctx.current;
  }, []);

  const vibrate = useCallback((pattern: number[]) => {
    try { if ("vibrate" in navigator) navigator.vibrate(pattern); } catch {}
  }, []);

  const playCall = useCallback(() => {
    try {
      const ac = getCtx();
      const playTone = (freq: number, startTime: number, dur: number) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.connect(gain); gain.connect(ac.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.4, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
        osc.start(startTime);
        osc.stop(startTime + dur);
      };
      const t = ac.currentTime;
      playTone(880, t, 0.25);
      playTone(1100, t + 0.28, 0.25);
      playTone(880, t + 0.56, 0.35);
    } catch {}
    vibrate([300, 100, 300, 100, 500]);
  }, [getCtx, vibrate]);

  const playOrder = useCallback(() => {
    try {
      const ac = getCtx();
      const playTone = (freq: number, startTime: number, dur: number) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.connect(gain); gain.connect(ac.destination);
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.3, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
        osc.start(startTime);
        osc.stop(startTime + dur);
      };
      const t = ac.currentTime;
      playTone(660, t, 0.2);
      playTone(880, t + 0.22, 0.3);
    } catch {}
    vibrate([150, 80, 150]);
  }, [getCtx, vibrate]);

  return { playCall, playOrder };
}

const API_BASE = "/api";

/* ─── STATUS CONFIG ──────────────────────────────────────────── */
const STATUS: Record<string, { label: string; pill: string; dot: string }> = {
  bekliyor:        { label: "Bekliyor",     pill: "bg-amber-100 text-amber-700 border-amber-200",  dot: "bg-amber-500" },
  hazirlaniyor:    { label: "Hazırlanıyor", pill: "bg-blue-100  text-blue-700  border-blue-200",   dot: "bg-blue-500" },
  "teslim edildi": { label: "Teslim",       pill: "bg-green-100 text-green-700 border-green-200",  dot: "bg-green-500" },
  iptal:           { label: "İptal",        pill: "bg-red-100   text-red-600   border-red-200",    dot: "bg-red-500" },
};

/* ─── LOGIN ──────────────────────────────────────────────────── */
export default function WaiterPage() {
  const [pin, setPin]           = useState("");
  const [isLogged, setIsLogged] = useState(false);
  const [error, setError]       = useState("");
  const [shake, setShake]       = useState(false);
  const [, navigate]            = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "1234") { setIsLogged(true); setError(""); }
    else {
      setError("Hatalı PIN. Tekrar deneyin.");
      setPin(""); setShake(true); setTimeout(() => setShake(false), 500);
    }
  };

  if (!isLogged) {
    return (
      <div
        className="min-h-[100dvh] bg-gradient-to-br from-[#F8F5F0] to-[#EDE8E2] flex items-center justify-center p-4"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[400px] h-[400px] rounded-full bg-[#C1440E]/6" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full bg-[#1B2A4A]/5" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-sm"
        >
          <div className="bg-white rounded-3xl shadow-2xl shadow-stone-200/80 overflow-hidden">
            <div className="bg-[#1B2A4A] px-8 py-8 text-center">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ChefHat className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-white font-bold text-xl tracking-wide">Garson Paneli</h1>
              <p className="text-white/40 text-xs mt-1 tracking-widest">AL-RISALA</p>
            </div>

            <div className="px-8 py-7 space-y-4">
              <p className="text-center text-stone-400 text-sm">PIN kodunuzu girin</p>
              <form onSubmit={handleLogin} className="space-y-4">
                <motion.input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  placeholder="• • • •"
                  animate={shake ? { x: [-6, 6, -5, 5, -3, 3, 0] } : {}}
                  transition={{ duration: 0.4 }}
                  className="w-full bg-stone-50 border-2 border-stone-200 focus:border-[#1B2A4A] text-center text-4xl tracking-[0.6em] text-[#1B2A4A] rounded-2xl py-5 outline-none transition-colors font-bold placeholder:text-stone-300 placeholder:text-2xl placeholder:tracking-[0.5em]"
                  autoFocus
                />
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                    </motion.div>
                  )}
                </AnimatePresence>
                <button
                  type="submit"
                  disabled={!pin}
                  className="w-full bg-[#1B2A4A] hover:bg-[#243760] active:bg-[#243760] text-white font-bold py-4 rounded-2xl transition-colors disabled:opacity-30 text-sm touch-manipulation"
                >
                  Giriş Yap →
                </button>
              </form>
              <button
                onClick={() => navigate("/")}
                className="w-full text-stone-400 hover:text-stone-600 text-sm py-3 transition-colors touch-manipulation"
              >
                ← Geri Dön
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return <WaiterDashboard onLogout={() => { setIsLogged(false); navigate("/"); }} />;
}

/* ─── DASHBOARD ─────────────────────────────────────────────── */
function WaiterDashboard({ onLogout }: { onLogout: () => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"calls" | "orders">("calls");
  const [muted, setMuted] = useState(false);
  const { playCall, playOrder } = useNotificationSound();

  const prevCallCount  = useRef<number | null>(null);
  const prevOrderCount = useRef<number | null>(null);

  const { data: calls = [], isFetching: callsFetching } = useQuery({
    queryKey: ["waiter-calls"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/waiter-calls`); return r.ok ? r.json() : []; }
  });
  const { data: orders = [], isFetching: ordersFetching } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/orders`); return r.ok ? r.json() : []; }
  });

  const callCount  = (calls as any[]).length;
  const orderCount = (orders as any[]).filter((o: any) => o.status === "bekliyor").length;

  useEffect(() => {
    if (prevCallCount.current !== null && callCount > prevCallCount.current && !muted) {
      playCall();
    }
    prevCallCount.current = callCount;
  }, [callCount, muted, playCall]);

  useEffect(() => {
    if (prevOrderCount.current !== null && orderCount > prevOrderCount.current && !muted) {
      playOrder();
    }
    prevOrderCount.current = orderCount;
  }, [orderCount, muted, playOrder]);

  useInterval(() => {
    queryClient.invalidateQueries({ queryKey: ["waiter-calls"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  }, 5000);

  const clearCall = useMutation({
    mutationFn: async (tableId: string) => fetch(`${API_BASE}/waiter-calls/${tableId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["waiter-calls"] })
  });
  const updateOrder = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      fetch(`${API_BASE}/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] })
  });

  const activeOrders = (orders as any[]).filter((o: any) => o.status !== "teslim edildi" && o.status !== "iptal");
  const pendingCount = activeOrders.filter((o: any) => o.status === "bekliyor").length;
  const groupedOrders = activeOrders.reduce((acc: Record<string, any[]>, o: any) => {
    (acc[o.tableId] ??= []).push(o); return acc;
  }, {});

  const isFetching = callsFetching || ordersFetching;

  const tabs = [
    { id: "calls" as const,  label: "Çağrılar",  icon: Bell,            badge: (calls as any[]).length,  urgent: (calls as any[]).length > 0 },
    { id: "orders" as const, label: "Siparişler", icon: UtensilsCrossed, badge: activeOrders.length,       urgent: pendingCount > 0 },
  ];

  return (
    <div className="h-[100dvh] bg-[#F4F6FA] flex flex-col overflow-hidden">

      <header className="bg-[#1B2A4A] sticky top-0 z-20 flex-shrink-0"
        style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="flex items-stretch px-3 sm:px-5">

          <div className="flex items-center gap-2.5 py-3.5 pr-4 border-r border-white/10 mr-3 flex-shrink-0">
            <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-white font-bold text-sm leading-none">Garson</p>
              <p className="text-white/40 text-[10px]">AL-RISALA</p>
            </div>
          </div>

          <div className="flex gap-0.5 flex-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 sm:px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex-shrink-0 touch-manipulation",
                    isActive ? "border-white text-white" : "border-transparent text-white/40 hover:text-white/70 active:text-white/70"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge > 0 && (
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none",
                      tab.urgent ? "bg-[#C1440E] text-white" : "bg-white/10 text-white/60"
                    )}>{tab.badge}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 ml-auto flex-shrink-0 pl-3 border-l border-white/10">
            <div className="hidden sm:flex items-center gap-1.5 text-white/30 text-xs px-2">
              <span className={cn("w-1.5 h-1.5 rounded-full", isFetching ? "bg-amber-400 animate-pulse" : "bg-green-400")} />
              <Wifi className="w-3 h-3" />
            </div>

            <button
              onClick={() => setMuted(m => !m)}
              className={cn("transition-colors p-2.5 rounded-xl touch-manipulation", muted ? "text-red-400 hover:text-red-300" : "text-white/40 hover:text-white")}
              title={muted ? "Sesi Aç" : "Sesi Kapat"}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={() => { queryClient.invalidateQueries(); }}
              className="text-white/40 hover:text-white transition-colors p-2.5 rounded-xl touch-manipulation"
            >
              <RefreshCw className={cn("w-4 h-4", isFetching && "animate-spin")} />
            </button>

            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 text-white/40 hover:text-white text-sm transition-colors py-3.5 px-2.5 touch-manipulation"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <main
        className="flex-1 overflow-y-auto overscroll-contain"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="p-3 sm:p-5 max-w-6xl mx-auto">
          <AnimatePresence mode="wait">

            {activeTab === "calls" && (
              <motion.div key="calls" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="flex items-center justify-between pt-1">
                  <h2 className="text-[#1B2A4A] font-bold text-base sm:text-lg">Garson Çağrıları</h2>
                  {(calls as any[]).length > 0 && (
                    <span className="text-sm text-stone-400">{(calls as any[]).length} aktif</span>
                  )}
                </div>

                {(calls as any[]).length === 0 ? (
                  <EmptyCard
                    icon={<Bell className="w-10 h-10 text-stone-300" />}
                    title="Bekleyen çağrı yok"
                    sub="Masa çağrıları buraya düşer"
                  />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    <AnimatePresence>
                      {(calls as any[]).map((call: any) => (
                        <motion.div
                          key={call.tableId}
                          layout
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.85, opacity: 0 }}
                          className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm shadow-amber-100/60 p-4 flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-stone-400 text-[9px] font-semibold uppercase tracking-widest">Masa</p>
                              <p className="text-[#1B2A4A] font-black text-4xl leading-none mt-0.5">{call.tableId}</p>
                            </div>
                            <span className="flex items-center gap-1 bg-amber-100 text-amber-700 text-[9px] font-bold px-2 py-1 rounded-full border border-amber-200 flex-shrink-0 mt-0.5">
                              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                              Çağırıyor
                            </span>
                          </div>
                          <button
                            onClick={() => clearCall.mutate(call.tableId)}
                            className="w-full flex items-center justify-center gap-2 bg-[#1B2A4A] hover:bg-[#243760] active:bg-[#243760] text-white font-bold py-3 rounded-xl text-sm transition-colors touch-manipulation"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Geldim
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "orders" && (
              <motion.div key="orders" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                  <h2 className="text-[#1B2A4A] font-bold text-base sm:text-lg">Aktif Siparişler</h2>
                  <div className="flex gap-2 items-center">
                    {pendingCount > 0 && (
                      <span className="flex items-center gap-1.5 bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full border border-amber-200">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                        {pendingCount} bekliyor
                      </span>
                    )}
                    {activeOrders.length > 0 && <span className="text-stone-400 text-sm">{activeOrders.length} sipariş</span>}
                  </div>
                </div>

                {Object.keys(groupedOrders).length === 0 ? (
                  <EmptyCard
                    icon={<UtensilsCrossed className="w-10 h-10 text-stone-300" />}
                    title="Bekleyen sipariş yok"
                    sub="Masa siparişleri buraya düşer"
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <AnimatePresence>
                      {Object.entries(groupedOrders).map(([tableId, tableOrders]: [string, any[]]) => (
                        <motion.div
                          key={tableId}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
                        >
                          <div className="bg-[#1B2A4A] px-4 py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                                <span className="text-white font-black text-sm">{tableId}</span>
                              </div>
                              <p className="text-white font-bold text-sm">Masa {tableId}</p>
                            </div>
                            <span className="text-white/40 text-xs">{tableOrders.length} sipariş</span>
                          </div>

                          <div className="p-3 space-y-3">
                            {tableOrders.map((order: any) => {
                              const sc = STATUS[order.status] ?? STATUS.bekliyor;
                              return (
                                <div key={order.id} className="border border-stone-100 rounded-xl overflow-hidden">
                                  <div className="flex items-center justify-between px-3 py-2.5 bg-stone-50 border-b border-stone-100">
                                    <span className={cn("flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border", sc.pill)}>
                                      <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", sc.dot)} />{sc.label}
                                    </span>
                                    <span className="text-stone-400 text-[11px] font-mono flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  </div>

                                  <div className="px-3 py-2.5 space-y-1.5">
                                    {order.items.map((item: any, i: number) => (
                                      <div key={i} className="flex items-center gap-2 text-sm">
                                        <span className="w-6 h-6 bg-stone-100 rounded-md flex items-center justify-center text-[10px] font-bold text-stone-500 flex-shrink-0">
                                          {item.quantity}
                                        </span>
                                        <span className="text-stone-700 truncate text-xs">{item.menuItemName || `Ürün ${item.menuItemId}`}</span>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="px-3 py-3 border-t border-stone-100 flex items-center justify-between gap-2">
                                    <span className="text-[#C1440E] font-bold text-sm flex-shrink-0">{order.totalPrice} Br</span>
                                    <div className="flex gap-2 flex-wrap justify-end">
                                      {order.status === "bekliyor" && (
                                        <button
                                          onClick={() => updateOrder.mutate({ id: order.id, status: "hazirlaniyor" })}
                                          className="bg-blue-50 hover:bg-blue-100 active:bg-blue-100 border border-blue-200 text-blue-700 px-3 py-2 rounded-lg text-[11px] font-bold transition-colors touch-manipulation"
                                        >
                                          Hazırlanıyor
                                        </button>
                                      )}
                                      {order.status === "hazirlaniyor" && (
                                        <button
                                          onClick={() => updateOrder.mutate({ id: order.id, status: "teslim edildi" })}
                                          className="bg-green-50 hover:bg-green-100 active:bg-green-100 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-[11px] font-bold transition-colors touch-manipulation"
                                        >
                                          Teslim Et
                                        </button>
                                      )}
                                      <button
                                        onClick={() => updateOrder.mutate({ id: order.id, status: "iptal" })}
                                        className="p-2 bg-red-50 hover:bg-red-100 active:bg-red-100 border border-red-100 text-red-500 rounded-lg transition-colors flex-shrink-0 touch-manipulation"
                                        title="İptal et"
                                      >
                                        <XCircle className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

/* ─── EMPTY CARD ─────────────────────────────────────────────── */
function EmptyCard({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-10 sm:p-16 flex flex-col items-center text-center">
      <div className="mb-4 opacity-50">{icon}</div>
      <p className="text-stone-600 font-semibold text-sm">{title}</p>
      <p className="text-stone-400 text-xs sm:text-sm mt-1">{sub}</p>
    </div>
  );
}
