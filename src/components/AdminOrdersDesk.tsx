import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Key,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Volume2,
  VolumeX,
  XCircle
} from 'lucide-react';
import { Language } from '../types';
import {
  subscribeToCylinderBookings,
  subscribeToInquiries,
  updateCylinderBookingStatus
} from '../lib/firebase';
import {
  verifyAdminMasterKey,
  setCustomAdminKey
} from '../config/adminSecurity';
import { BUSINESS_INFO } from '../data/content';

interface AdminOrdersDeskProps {
  lang: Language;
}

type OrderStatus = 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';

const FIRESTORE_CONSOLE_URL =
  'https://console.firebase.google.com/project/project-13dfadf0-78c5-47ec-bca/firestore/databases/ai-studio-sandhyaenterpris-efdabc47-4fa6-4c34-8faf-05928dbba650/data';

const playChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = [587.33, 880];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio context block before user gesture
  }
};

export const AdminOrdersDesk: React.FC<AdminOrdersDeskProps> = ({ lang }) => {
  const isKn = lang === 'kn';

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('sandhya_admin_desk_unlocked') === 'true';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const [activeTab, setActiveTab] = useState<'orders' | 'inquiries' | 'settings'>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Live Alerts State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [browserNotifStatus, setBrowserNotifStatus] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [newArrivalBanner, setNewArrivalBanner] = useState<any | null>(null);
  const knownIdsRef = useRef<Set<string>>(new Set());
  const initialLoadDoneRef = useRef(false);

  // Passcode change state
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [passSaveMsg, setPassSaveMsg] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError('');
    if (verifyAdminMasterKey(passcodeInput)) {
      setIsUnlocked(true);
      setPasscodeInput('');
      try {
        sessionStorage.setItem('sandhya_admin_desk_unlocked', 'true');
      } catch {
        // ignore storage restrictions
      }
    } else {
      setPasscodeError(
        isKn ? 'ತಪ್ಪಾದ ಅಡ್ಮಿನ್ ಪಾಸ್‌ಕೋಡ್. ದಯವಿಟ್ಟು ಮರುಪ್ರಯತ್ನಿಸಿ.' : 'Invalid admin passcode. Please try again.'
      );
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    initialLoadDoneRef.current = false;
    knownIdsRef.current.clear();
    try {
      sessionStorage.removeItem('sandhya_admin_desk_unlocked');
    } catch {
      // ignore
    }
  };

  const requestDesktopNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setBrowserNotifStatus(perm);
  };

  useEffect(() => {
    if (!isUnlocked) return;

    setLoading(true);
    const unsubOrders = subscribeToCylinderBookings(
      (list) => {
        if (!initialLoadDoneRef.current) {
          list.forEach((o) => knownIdsRef.current.add(o.id));
          initialLoadDoneRef.current = true;
        } else {
          const fresh = list.filter((o) => !knownIdsRef.current.has(o.id));
          if (fresh.length > 0) {
            fresh.forEach((o) => knownIdsRef.current.add(o.id));
            const latest = fresh[0];
            setNewArrivalBanner(latest);
            if (soundEnabled) {
              playChime();
            }
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification(`New Gas Order #${latest.orderNumber || latest.id}`, {
                  body: `${latest.quantity}x ${latest.brand} - ${latest.businessName || latest.contactPerson} (${latest.phone})`
                });
              } catch {
                // ignore blocked notification constructor
              }
            }
          }
        }

        setOrders(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    const unsubInquiries = subscribeToInquiries((list) => {
      setInquiries(list);
    });

    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, [isUnlocked, soundEnabled]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    setActionMsg(null);
    try {
      await updateCylinderBookingStatus(orderId, status);
      setActionMsg(
        isKn ? `ಆರ್ಡರ್ ಸ್ಥಿತಿ "${status}" ಗೆ ನವೀಕರಿಸಲಾಗಿದೆ.` : `Order status updated to "${status}". Live tracker synced.`
      );
      setTimeout(() => setActionMsg(null), 3500);
    } catch (err: any) {
      setActionMsg(err?.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePasscodeUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyAdminMasterKey(currentPassInput)) {
      setPassSaveMsg(isKn ? 'ಪ್ರಸ್ತುತ ಪಾಸ್‌ಕೋಡ್ ತಪ್ಪಾಗಿದೆ.' : 'Current passcode is incorrect.');
      return;
    }
    const res = setCustomAdminKey(newPassInput);
    setPassSaveMsg(res.message);
    if (res.success) {
      setCurrentPassInput('');
      setNewPassInput('');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (String(o.orderNumber || '').toLowerCase().includes(q) ||
        String(o.id || '').toLowerCase().includes(q) ||
        String(o.businessName || '').toLowerCase().includes(q) ||
        String(o.contactPerson || '').toLowerCase().includes(q) ||
        String(o.phone || '').toLowerCase().includes(q) ||
        String(o.deliveryArea || '').toLowerCase().includes(q))
    );
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const activeRouteCount = orders.filter((o) => o.status === 'confirmed' || o.status === 'dispatched').length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

  if (!isUnlocked) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-7 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-orange-400 flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-orange-600">
              Sandhya Enterprises • Owner Desk
            </span>
            <h1 className="text-xl font-black text-slate-900">
              {isKn ? 'ಅಡ್ಮಿನ್ ಆರ್ಡರ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' : 'Admin Live Orders & Notifications'}
            </h1>
            <p className="text-xs text-slate-600">
              {isKn
                ? 'ಲೈವ್ ಗ್ರಾಹಕ ಆರ್ಡರ್‌ಗಳನ್ನು ವೀಕ್ಷಿಸಲು ಮತ್ತು ಸ್ಟೇಟಸ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಲು ಅಡ್ಮಿನ್ ಪಾಸ್‌ಕೋಡ್ ನಮೂದಿಸಿ.'
                : 'Enter your owner passcode to monitor incoming Firestore orders, enable instant alerts, and update dispatch status.'}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                {isKn ? 'ಅಡ್ಮಿನ್ ಪಾಸ್‌ಕೋಡ್' : 'Admin Passcode'}
              </label>
              <input
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>

            {passcodeError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {passcodeError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-md"
            >
              {isKn ? 'ಆರ್ಡರ್ ಡೆಸ್ಕ್ ತೆರೆಯಿರಿ' : 'Unlock Admin Orders Desk'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <a
              href={FIRESTORE_CONSOLE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              <span>Open Firebase Firestore Console Directly</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Owner Command Header */}
        <div className="bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Live Firestore Dispatch Monitor • {BUSINESS_INFO.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {isKn ? 'ಅಡ್ಮಿನ್ ಆರ್ಡರ್ & ನೋಟಿಫಿಕೇಶನ್ ಕೇಂದ್ರ' : 'Admin Live Orders & Notification Desk'}
            </h1>
            <p className="text-xs text-slate-400">
              {isKn
                ? 'ಹೊಸ ಆರ್ಡರ್ ಬಂದ ತಕ್ಷಣ ಅಲರ್ಟ್ ಪಡೆಯಿರಿ ಮತ್ತು ಡೆಲಿವರಿ ಸ್ಥಿತಿಯನ್ನು ತಕ್ಷಣ ನವೀಕರಿಸಿ.'
                : 'Real-time orders sync automatically from Firestore. Updating status immediately updates customer Track My Order.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSoundEnabled((prev) => !prev);
                if (!soundEnabled) playChime();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'Sound Alerts ON' : 'Sound Muted'}</span>
            </button>

            {browserNotifStatus !== 'unsupported' && (
              <button
                type="button"
                onClick={requestDesktopNotifications}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  browserNotifStatus === 'granted'
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-orange-600 hover:bg-orange-500 border-orange-500 text-white'
                }`}
              >
                {browserNotifStatus === 'granted' ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                <span>
                  {browserNotifStatus === 'granted' ? 'Desktop Alerts Active' : 'Enable Desktop Alerts'}
                </span>
              </button>
            )}

            <a
              href={FIRESTORE_CONSOLE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
            >
              <span>Firestore DB</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleLock}
              className="px-3.5 py-2 rounded-xl bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-xs font-bold text-red-300 flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {/* New Live Arrival Toast Banner */}
        {newArrivalBanner && (
          <div className="bg-amber-500 text-slate-950 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-amber-300">
            <div className="flex items-center gap-3">
              <BellRing className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase tracking-wider">New Live Order Received!</div>
                <div className="text-sm font-bold">
                  #{newArrivalBanner.orderNumber} — {newArrivalBanner.quantity}x {newArrivalBanner.brand} for{' '}
                  {newArrivalBanner.businessName} (+91 {newArrivalBanner.phone})
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNewArrivalBanner(null)}
              className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-black uppercase cursor-pointer self-start sm:self-auto"
            >
              Acknowledge
            </button>
          </div>
        )}

        {actionMsg && (
          <div className="bg-emerald-600 text-white rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionMsg}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-black uppercase text-slate-500">Total Live Orders</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{orders.length}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-amber-300 shadow-xs">
            <span className="text-[11px] font-black uppercase text-amber-700">Pending Approval</span>
            <div className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-blue-200 shadow-xs">
            <span className="text-[11px] font-black uppercase text-blue-700">Confirmed / Dispatched</span>
            <div className="text-2xl font-black text-blue-600 mt-1">{activeRouteCount}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs">
            <span className="text-[11px] font-black uppercase text-emerald-700">Delivered</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">{deliveredCount}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Package className="w-4 h-4 text-orange-400" />
            <span>Live Orders ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'inquiries'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Rate Inquiries ({inquiries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Key className="w-4 h-4 text-emerald-400" />
            <span>Alert Channels & Passcode</span>
          </button>
        </div>

        {/* TAB 1: LIVE ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Order ID, hotel name, phone, area..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                {(['all', 'pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg capitalize transition cursor-pointer ${
                      statusFilter === st ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-500 text-xs font-bold space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-orange-600" />
                <span>Syncing live orders from Firestore...</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs font-semibold bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                No orders match the current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const st = String(order.status || 'pending') as OrderStatus;
                  const cleanCustPhone = String(order.phone || '').replace(/\D/g, '').slice(-10);
                  const waReplyText = encodeURIComponent(
                    `Namaste ${order.contactPerson || order.businessName || ''}, update from Sandhya Enterprises for your Order #${order.orderNumber || order.id} (${order.quantity}x ${order.brand}): Status is now ${st.toUpperCase()}.`
                  );

                  return (
                    <div
                      key={order.id}
                      className={`p-5 rounded-2xl border transition ${
                        st === 'pending'
                          ? 'bg-amber-50/40 border-amber-300'
                          : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Order Metadata */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 font-mono text-xs font-black">
                              {order.orderNumber || order.id}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                st === 'delivered'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : st === 'dispatched'
                                  ? 'bg-purple-100 text-purple-800 border border-purple-300'
                                  : st === 'confirmed'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : st === 'cancelled'
                                  ? 'bg-red-100 text-red-800 border border-red-300'
                                  : 'bg-amber-100 text-amber-900 border border-amber-300'
                              }`}
                            >
                              {st}
                            </span>
                            <span className="text-[11px] text-slate-500 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })
                                : 'Recent'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <h3 className="text-base font-black text-slate-900">
                              {order.businessName || order.contactPerson || 'Commercial Customer'}
                            </h3>
                            <span className="text-xs font-bold text-slate-600">
                              Contact: {order.contactPerson || '-'} • +91 {order.phone || '-'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
                            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-black">
                              {order.brand} × {order.quantity}
                            </span>
                            <span className="flex items-center gap-1 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                              {order.deliveryArea}
                            </span>
                            {order.totalAmount ? (
                              <span className="font-black text-emerald-700">
                                Est: ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                              </span>
                            ) : null}
                          </div>

                          {order.notes && (
                            <p className="text-xs text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 inline-block">
                              Note: {order.notes}
                            </p>
                          )}
                        </div>

                        {/* Status Update & Customer Reach Buttons */}
                        <div className="flex flex-col gap-2 shrink-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(['confirmed', 'dispatched', 'delivered'] as OrderStatus[]).map((targetStatus) => (
                              <button
                                key={targetStatus}
                                type="button"
                                disabled={updatingId === order.id || st === targetStatus}
                                onClick={() => handleStatusChange(order.id, targetStatus)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-40 flex items-center gap-1 ${
                                  targetStatus === 'delivered'
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : targetStatus === 'dispatched'
                                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                                }`}
                              >
                                <Truck className="w-3 h-3" />
                                <span>Mark {targetStatus}</span>
                              </button>
                            ))}

                            {st !== 'cancelled' && st !== 'delivered' && (
                              <button
                                type="button"
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusChange(order.id, 'cancelled')}
                                className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>Cancel</span>
                              </button>
                            )}
                          </div>

                          {cleanCustPhone.length === 10 && (
                            <div className="flex items-center gap-2">
                              <a
                                href={`tel:+91${cleanCustPhone}`}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center gap-1.5"
                              >
                                <PhoneCall className="w-3 h-3 text-orange-400" />
                                <span>Call Customer</span>
                              </a>
                              <a
                                href={`https://wa.me/91${cleanCustPhone}?text=${waReplyText}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center justify-center gap-1.5"
                              >
                                <MessageCircle className="w-3 h-3" />
                                <span>WhatsApp Update</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: RATE INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-black text-slate-900">Firestore Rate Inquiries</h2>
            {inquiries.length === 0 ? (
              <div className="py-10 text-center text-slate-500 text-xs font-semibold bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                No inquiries recorded yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-700">{inq.id}</span>
                      <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 text-[10px] font-black uppercase">
                        {inq.status || 'new'}
                      </span>
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {inq.brand} × {inq.quantity}
                    </div>
                    <div className="text-xs text-slate-600">
                      {inq.clientName || 'Prospect'} • {inq.phone || '-'} • {inq.location}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: NOTIFICATION CHANNELS & PASSCODE */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-black text-slate-900">How Order Alerts Reach You</h2>
              <ul className="space-y-3 text-xs text-slate-700 leading-relaxed">
                <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="text-slate-900 block">1. Instant Email Alert (Automatic)</strong>
                  Every online booking automatically calls <code className="font-mono">/api/orders/notify</code> to email{' '}
                  <strong>{BUSINESS_INFO.emailEmergency}</strong> &amp; <strong>{BUSINESS_INFO.emailOfficial}</strong>.
                </li>
                <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="text-slate-900 block">2. Real-Time Browser Alert + Sound Bell</strong>
                  Keep this Admin Desk (<code className="font-mono">/#/admin</code>) open with Sound &amp; Desktop Alerts enabled to hear an instant chime and popup for every new order.
                </li>
                <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="text-slate-900 block">3. WhatsApp Direct Orders (+91 {BUSINESS_INFO.phoneWhatsApp})</strong>
                  Customers using Quick WhatsApp Order or clicking &ldquo;Send Copy to WhatsApp&rdquo; message your WhatsApp directly.
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-black text-slate-900">Update Admin Desk Passcode</h2>
              <form onSubmit={handlePasscodeUpdate} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-600 mb-1">
                    Current Passcode
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassInput}
                    onChange={(e) => setCurrentPassInput(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-600 mb-1">
                    New Custom Passcode (min 4 chars)
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassInput}
                    onChange={(e) => setNewPassInput(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                {passSaveMsg && <p className="text-xs font-bold text-orange-700">{passSaveMsg}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider cursor-pointer"
                >
                  Save New Passcode
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
