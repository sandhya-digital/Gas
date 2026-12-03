import React, { useState, useEffect } from 'react';
import {
  Flame,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Truck,
  Zap,
  Phone,
  MapPin,
  RefreshCw,
  XCircle,
  Search,
  PackageCheck,
  Copy,
  Check,
  X,
  MessageCircle,
  Calendar,
  ShieldCheck
} from 'lucide-react';
import { Language } from '../types';
import {
  saveOrderToFirestore,
  subscribeToCylinderBookings,
  subscribeToOrderById,
  cancelCylinderBooking
} from '../lib/firebase';
import { BUSINESS_INFO } from '../data/content';

interface FirebaseCylinderBookingAppProps {
  lang: Language;
}

type AgencyBrand = 'Go Gas' | 'Power Gas' | 'Bharat Gas';
type CapacityOption = '12 KG' | '15 KG' | '17 KG' | '19.2 KG' | '33 KG LOT';

const BRAND_CAPACITIES: Record<AgencyBrand, CapacityOption[]> = {
  'Go Gas': ['12 KG', '15 KG', '17 KG', '19.2 KG', '33 KG LOT'],
  'Power Gas': ['12 KG', '15 KG', '17 KG', '19.2 KG', '33 KG LOT'],
  'Bharat Gas': ['19.2 KG', '33 KG LOT']
};

const REFERENCE_RATES: Record<CapacityOption, number> = {
  '12 KG': 1220,
  '15 KG': 1480,
  '17 KG': 1660,
  '19.2 KG': 1810,
  '33 KG LOT': 3160
};

export const FirebaseCylinderBookingApp: React.FC<FirebaseCylinderBookingAppProps> = ({ lang }) => {
  const isKn = lang === 'kn';

  // Booking Form State (100% Open - Zero Login)
  const [selectedBrand, setSelectedBrand] = useState<AgencyBrand>('Go Gas');
  const [selectedCapacity, setSelectedCapacity] = useState<CapacityOption>('19.2 KG');
  const [quantity, setQuantity] = useState(2);
  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('Nelamangala Town (562123)');
  const [customAddress, setCustomAddress] = useState('');
  const [priority, setPriority] = useState<'standard' | 'express'>('standard');
  const [emptyCylinders, setEmptyCylinders] = useState(2);
  const [paymentMode, setPaymentMode] = useState<'cod' | 'upi' | 'credit'>('cod');
  const [orderNotes, setOrderNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderNotice, setOrderNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Recent Orders & Inline Cancel Confirm State
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'dispatched' | 'delivered'>('all');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Track My Order State
  const [trackOrderInput, setTrackOrderInput] = useState('');
  const [activeTrackOrderId, setActiveTrackOrderId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<any | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const [lastCreatedOrderNumber, setLastCreatedOrderNumber] = useState<string | null>(null);

  const unitPrice = REFERENCE_RATES[selectedCapacity] || 1810;
  const estimatedTotal = unitPrice * quantity;

  const handleSelectBrand = (brand: AgencyBrand) => {
    setSelectedBrand(brand);
    if (!BRAND_CAPACITIES[brand].includes(selectedCapacity)) {
      setSelectedCapacity('19.2 KG');
    }
  };

  // Subscribe to recent bookings
  useEffect(() => {
    setBookingsLoading(true);
    const unsubBookings = subscribeToCylinderBookings(
      (list) => {
        setBookings(list);
        setBookingsLoading(false);
      },
      () => {
        setBookingsLoading(false);
      }
    );
    return () => unsubBookings();
  }, []);

  // Subscribe to tracked order
  useEffect(() => {
    if (!activeTrackOrderId) {
      setTrackedOrder(null);
      setTrackLoading(false);
      setTrackError('');
      return;
    }

    setTrackLoading(true);
    setTrackError('');

    const unsubTrack = subscribeToOrderById(
      activeTrackOrderId,
      (order) => {
        setTrackedOrder(order);
        setTrackLoading(false);
      },
      () => {
        setTrackError(
          isKn
            ? 'ಆರ್ಡರ್ ಸ್ಥಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Unable to retrieve order status right now. Please try again.'
        );
        setTrackLoading(false);
      }
    );

    return () => unsubTrack();
  }, [activeTrackOrderId, isKn]);

  const startTrackingOrder = (orderId: string, scrollToTracker = false) => {
    const clean = orderId.trim().replace(/^#/, '');
    if (!clean) return;
    setTrackOrderInput(clean);
    setActiveTrackOrderId(clean);
    if (scrollToTracker) {
      setTimeout(() => {
        document.getElementById('firebase-track-order')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleTrackOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = trackOrderInput.trim().replace(/^#/, '');
    if (!clean) {
      setActiveTrackOrderId('');
      setTrackedOrder(null);
      setTrackError('');
      return;
    }
    setActiveTrackOrderId(clean);
  };

  const handleClearTracking = () => {
    setTrackOrderInput('');
    setActiveTrackOrderId('');
    setTrackedOrder(null);
    setTrackError('');
  };

  const handleCopyTrackedId = (val: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => {});
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 1800);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setOrderNotice({
        type: 'error',
        message: isKn
          ? 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.'
          : 'Please enter a valid 10-digit contact phone number.'
      });
      return;
    }

    if (!deliveryArea) {
      setOrderNotice({
        type: 'error',
        message: isKn ? 'ದಯವಿಟ್ಟು ಡೆಲಿವರಿ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Please select delivery area.'
      });
      return;
    }

    setSubmittingOrder(true);
    setOrderNotice(null);

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderId = `SE-ORD-${Date.now()}-${randomSuffix}`;
    const orderNumber = `SE-${new Date().getFullYear()}-${randomSuffix}`;
    const fullAddress = `${customAddress ? `${customAddress.trim()}, ` : ''}${deliveryArea}`;

    const orderPayload = {
      id: orderId,
      orderNumber,
      customerId: 'direct-commercial',
      businessName: businessName.trim() || 'Commercial Establishment',
      contactPerson: contactPerson.trim() || 'Authorized Buyer',
      phone: cleanPhone,
      brand: `${selectedBrand} (${selectedCapacity})`,
      cylinderType: selectedCapacity,
      quantity: Number(quantity),
      deliveryArea: fullAddress,
      pincode: '562123',
      status: 'pending' as const,
      totalAmount: estimatedTotal,
      paymentStatus: (paymentMode === 'credit' ? 'credit' : 'pending') as 'pending' | 'credit' | 'paid' | 'cod',
      emptyCylindersReturned: Number(emptyCylinders),
      notes: `${priority === 'express' ? '[EXPRESS PRIORITY] ' : ''}${orderNotes ? orderNotes.trim() : 'Commercial LPG delivery order'}`,
      createdAt: new Date().toISOString()
    };

    try {
      await saveOrderToFirestore(orderPayload);

      // Trigger non-blocking server email alert for owner
      fetch('/api/orders/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      }).catch(() => {});

      setLastCreatedOrderNumber(orderNumber);
      setOrderNotice({
        type: 'success',
        message: isKn
          ? `ಬುಕಿಂಗ್ ಯಶಸ್ವಿಯಾಗಿದೆ! ನಿಮ್ಮ ಆರ್ಡರ್ ಸಂಖ್ಯೆ: ${orderNumber}. ನಮ್ಮ ತಂಡವು ಶೀಘ್ರದಲ್ಲೇ ಡೆಲಿವರಿ ಮಾಡುತ್ತದೆ.`
          : `Booking confirmed! Your Order ID is ${orderNumber}. Our dispatch team will process delivery promptly.`
      });
      setOrderNotes('');
      setCustomAddress('');
    } catch (err: any) {
      setOrderNotice({
        type: 'error',
        message: err?.message || 'Unable to confirm booking right now. Please call +91 7676398782.'
      });
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleConfirmCancelOrder = async (orderId: string) => {
    try {
      await cancelCylinderBooking(orderId);
      setConfirmCancelId(null);
    } catch {
      setConfirmCancelId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === 'all') return b.status !== 'cancelled';
    return b.status === statusFilter;
  });

  return (
    <div className="space-y-8 py-4">
      {/* Corporate Header Banner (Zero Login) */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-orange-600 text-white">
                <Flame className="w-3.5 h-3.5 text-amber-200" />
                <span>Sandhya Enterprises Online Desk</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isKn ? 'ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲ • ನೇರ ಬುಕಿಂಗ್' : 'No Login Required • Instant Dispatch'}</span>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isKn
                ? 'ವಾಣಿಜ್ಯ ಸಿಲಿಂಡರ್ ಆನ್‌ಲೈನ್ ಬುಕಿಂಗ್ ಮತ್ತು ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್'
                : 'Commercial LPG Booking & Live Order Tracking'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isKn
                ? 'Go Gas, Power Gas ಮತ್ತು Bharat Gas ಸಿಲಿಂಡರ್‌ಗಳನ್ನು (12 KG ರಿಂದ 33 KG LOT) ಯಾವುದೇ ಖಾತೆ ಲಾಗಿನ್ ಇಲ್ಲದೆ ತಕ್ಷಣ ಬುಕ್ ಮಾಡಿ.'
                : 'Order Go Gas, Power Gas & Bharat Gas commercial cylinders (12 KG to 33 KG LOT) directly without sign-in barriers.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
              <span className="flex items-center gap-1 text-amber-400 font-bold">
                <MapPin className="w-3.5 h-3.5" />
                Sharapurapalya, Nelamangala (562123)
              </span>
              <span>•</span>
              <span className="font-mono text-slate-300">GSTIN: {BUSINESS_INFO.gstin}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full lg:w-auto shrink-0">
            <button
              type="button"
              id="track-my-order-jump-btn"
              onClick={() =>
                document.getElementById('firebase-track-order')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="w-full py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{isKn ? 'ನನ್ನ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ' : 'Track Existing Order'}</span>
            </button>
            <a
              href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
              className="w-full py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs text-center border border-slate-700 transition"
            >
              {isKn ? 'ದರ ವಿಚಾರಣೆ:' : 'Rate Desk:'} +91 {BUSINESS_INFO.phoneRateEnquiry}
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 1: COMMERCIAL CYLINDER BOOKING FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                {isKn ? '1. ಹೊಸ ಸಿಲಿಂಡರ್ ಬುಕಿಂಗ್ ನಮೂನೆ' : '1. Place Commercial Cylinder Order'}
              </h3>
              <p className="text-xs text-slate-500">
                {isKn
                  ? 'ಬ್ರ್ಯಾಂಡ್, ಸಿಲಿಂಡರ್ ಗಾತ್ರ ಮತ್ತು ಡೆಲಿವರಿ ವಿವರಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
                  : 'Select agency, capacity (12 KG – 33 KG LOT), and delivery location.'}
              </p>
            </div>
          </div>

          {orderNotice && (
            <div
              className={`p-4 rounded-2xl text-xs font-bold flex items-start gap-2.5 ${
                orderNotice.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                  : 'bg-red-50 border border-red-300 text-red-800'
              }`}
            >
              {orderNotice.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>{orderNotice.message}</span>
                {orderNotice.type === 'success' && lastCreatedOrderNumber && (
                  <button
                    type="button"
                    onClick={() => startTrackingOrder(lastCreatedOrderNumber, true)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] uppercase tracking-wider shadow-sm transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{isKn ? 'ಟ್ರ್ಯಾಕ್ ಮಾಡಿ' : `Track ${lastCreatedOrderNumber}`}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleBookingSubmit} className="space-y-5">
            {/* Agency Selection */}
            <div>
              <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-2">
                {isKn ? 'ಅಧಿಕೃತ ಗ್ಯಾಸ್ ಏಜೆನ್ಸಿ ಆಯ್ಕೆ ಮಾಡಿ' : 'Select Commercial Agency Brand'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'Go Gas' as AgencyBrand,
                    sub: '⭐ Recommended • All 5 Sizes',
                    activeCls: 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20'
                  },
                  {
                    id: 'Power Gas' as AgencyBrand,
                    sub: '🔥 Popular • High Pressure',
                    activeCls: 'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-500/20'
                  },
                  {
                    id: 'Bharat Gas' as AgencyBrand,
                    sub: 'Standard • 19.2 KG & 33 KG LOT',
                    activeCls: 'border-orange-600 bg-orange-50 text-orange-950 ring-2 ring-orange-500/20'
                  }
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectBrand(b.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedBrand === b.id
                        ? b.activeCls
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                    }`}
                  >
                    <span className="font-black text-sm block">{b.id}</span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">{b.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Official 5 Cylinder Sizes Selection */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider">
                  {isKn ? 'ಸಿಲಿಂಡರ್ ಸಾಮರ್ಥ್ಯ ಆಯ್ಕೆ (45 KG / 47.5 KG ಲಭ್ಯವಿಲ್ಲ)' : 'Select Cylinder Capacity (No 45 KG / 47.5 KG)'}
                </label>
                {selectedBrand === 'Bharat Gas' && (
                  <span className="text-[11px] font-bold text-orange-700">
                    Bharat Gas: 19.2 KG & 33 KG LOT Only
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(['12 KG', '15 KG', '17 KG', '19.2 KG', '33 KG LOT'] as CapacityOption[]).map((cap) => {
                  const available = BRAND_CAPACITIES[selectedBrand].includes(cap);
                  const active = selectedCapacity === cap;
                  return (
                    <button
                      key={cap}
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedCapacity(cap)}
                      className={`py-2.5 px-2 rounded-xl border text-center transition-all ${
                        !available
                          ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-50 cursor-not-allowed'
                          : active
                          ? 'bg-slate-900 border-slate-900 text-white font-black shadow-md cursor-pointer'
                          : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800 font-bold cursor-pointer'
                      }`}
                    >
                      <span className="text-xs font-black block">{cap}</span>
                      <span className={`text-[10px] block ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                        ~₹{REFERENCE_RATES[cap]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & MT Cylinders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1.5">
                  {isKn ? 'ಸಿಲಿಂಡರ್ ಪ್ರಮಾಣ' : 'Cylinder Quantity'}
                </label>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-10 flex items-center justify-center font-black text-base text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-black text-sm text-slate-900">{quantity} Cylinders</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(100, quantity + 1))}
                    className="w-12 h-10 flex items-center justify-center font-black text-base text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1.5">
                  {isKn ? 'ವಾಪಸಾತಿ ಖಾಲಿ (MT) ಸಿಲಿಂಡರ್' : 'Empty (MT) Cylinders Return'}
                </label>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setEmptyCylinders(Math.max(0, emptyCylinders - 1))}
                    className="w-12 h-10 flex items-center justify-center font-black text-base text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-black text-sm text-amber-700">{emptyCylinders} MT</span>
                  <button
                    type="button"
                    onClick={() => setEmptyCylinders(Math.min(100, emptyCylinders + 1))}
                    className="w-12 h-10 flex items-center justify-center font-black text-base text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ಸಂಸ್ಥೆ / ಹೋಟೆಲ್ ಹೆಸರು' : 'Business / Hotel Name'}
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sri Balaji Grand Hotel"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ' : 'Contact Person'}
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Manager Name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *' : 'Mobile Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Delivery Area & Landmark */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ಡೆಲಿವರಿ ಪ್ರದೇಶ' : 'Delivery Zone'}
                </label>
                <select
                  value={deliveryArea}
                  onChange={(e) => setDeliveryArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                >
                  <option value="Nelamangala Town (562123)">Nelamangala Town (562123)</option>
                  <option value="Sharapurapalya, Nelamangala">Sharapurapalya, Nelamangala</option>
                  <option value="Sondekoppa Road, Nelamangala">Sondekoppa Road, Nelamangala</option>
                  <option value="Binnamangala Industrial Area">Binnamangala Industrial Area</option>
                  <option value="Dobbaspet Industrial Area">Dobbaspet Industrial Area</option>
                  <option value="Tumkur Road Corridor">Tumkur Road Corridor (10+ Bulk)</option>
                  <option value="Sira Town & Rural">Sira Town & Rural (10+ Bulk)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ವಿಳಾಸ / ಲ್ಯಾಂಡ್‌ಮಾರ್ಕ್' : 'Address / Landmark'}
                </label>
                <input
                  type="text"
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                  placeholder="Near BGS Circle / Main Road"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Delivery Priority & Payment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ಡೆಲಿವರಿ ಆದ್ಯತೆ' : 'Delivery Priority'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPriority('standard')}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition text-center cursor-pointer ${
                      priority === 'standard'
                        ? 'border-orange-600 bg-orange-50 text-orange-700 font-black'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {isKn ? 'ಸಾಮಾನ್ಯ (Same-Day)' : 'Standard (Same Day)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriority('express')}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition text-center cursor-pointer ${
                      priority === 'express'
                        ? 'border-red-600 bg-red-50 text-red-700 font-black'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Zap className="w-3 h-3 inline mr-1 text-red-600" />
                    {isKn ? 'ತುರ್ತು (Express)' : 'Express Priority'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                  {isKn ? 'ಪಾವತಿ ವಿಧಾನ' : 'Payment Method'}
                </label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                >
                  <option value="cod">Cash on Delivery (COD)</option>
                  <option value="upi">UPI on Delivery (GPay / PhonePe)</option>
                  <option value="credit">Approved Business Credit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 tracking-wider mb-1">
                {isKn ? 'ವಿಶೇಷ ಸೂಚನೆಗಳು (ಐಚ್ಛಿಕ)' : 'Delivery Instructions (Optional)'}
              </label>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. Call manager upon arrival"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400 block">
                  {isKn ? 'ಅಂದಾಜು ಮೊತ್ತ (ಮಾರ್ಕೆಟ್ ದರ)' : 'Estimated Reference Value'}
                </span>
                <span className="text-2xl font-black text-slate-900">₹{estimatedTotal.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-slate-500 block">
                  {isKn ? 'ದೈನಂದಿನ ದರದಂತೆ ಅಂತಿಮ GST ಬಿಲ್ ನೀಡಲಾಗುತ್ತದೆ' : 'Final invoice billed at official daily commercial rate'}
                </span>
              </div>

              <button
                type="submit"
                disabled={submittingOrder}
                className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submittingOrder ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
                <span>
                  {isKn ? 'ಸಿಲಿಂಡರ್ ಬುಕಿಂಗ್ ದೃಢೀಕರಿಸಿ' : 'Confirm Cylinder Order'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Support Panel */}
        <div className="lg:col-span-4 space-y-5">
          <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 space-y-4 shadow-xl">
            <h4 className="text-sm font-black uppercase tracking-wider text-amber-400">
              {isKn ? 'ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್ ಭರವಸೆ' : 'Official Supply Standards'}
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>100% calibrated net gas weight verified on delivery</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Tamper-proof valve seals & official GST tax invoices</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Strictly supplied: 12kg, 15kg, 17kg, 19.2kg & 33kg LOT</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>No 45 KG or 47.5 KG cylinders</span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-3xl bg-amber-50 border border-amber-200 text-slate-900 space-y-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-orange-600 text-white">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-orange-800 block">
                  {isKn ? 'ದರ ವಿಚಾರಣೆ (ಪ್ರಾಥಮಿಕ)' : 'Rate Enquiry Desk'}
                </span>
                <span className="text-base font-black text-slate-900">+91 {BUSINESS_INFO.phoneRateEnquiry}</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isKn
                ? 'ಬಲ್ಕ್ ಆರ್ಡರ್ ರಿಯಾಯಿತಿ ದರ ಅಥವಾ ತುರ್ತು 24/7 ನೆರವಿಗಾಗಿ ಕರೆ ಮಾಡಿ: +91 8152889500'
                : 'For commercial bulk discounts or 24/7 emergency support, dial Helpline: +91 8152889500.'}
            </p>
            <a
              href={`https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp (+91 {BUSINESS_INFO.phoneWhatsApp})</span>
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 2: TRACK MY ORDER (REAL-TIME STATUS) */}
      <div id="firebase-track-order" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0 border border-amber-500/30">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                {isKn ? '2. ನನ್ನ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ (Track My Order)' : '2. Track My Order (Live Status)'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isKn
                  ? 'ನಿಮ್ಮ ಆರ್ಡರ್ ಐಡಿ (ಉದಾ: SE-2026-1234) ನಮೂದಿಸಿ ಲೈವ್ ಡೆಲಿವರಿ ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ.'
                  : 'Enter your Order ID (e.g., SE-2026-1234) to check real-time dispatch & delivery progress.'}
              </p>
            </div>
          </div>

          {activeTrackOrderId && (
            <button
              type="button"
              onClick={handleClearTracking}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{isKn ? 'ತೆರವುಗೊಳಿಸಿ' : 'Clear'}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleTrackOrderSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="track-order-id-input"
              type="text"
              value={trackOrderInput}
              onChange={(e) => setTrackOrderInput(e.target.value)}
              placeholder={isKn ? 'ಆರ್ಡರ್ ಐಡಿ ನಮೂದಿಸಿ (SE-2026-...)' : 'Enter Order ID (e.g. SE-2026-1234)'}
              className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition font-mono"
            />
          </div>
          <button
            id="track-order-submit-btn"
            type="submit"
            disabled={!trackOrderInput.trim() || trackLoading}
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
          >
            {trackLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 text-amber-400" />}
            <span>{isKn ? 'ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ' : 'Track Order'}</span>
          </button>
        </form>

        {bookings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-bold">
              {isKn ? 'ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು:' : 'Recent Orders:'}
            </span>
            {bookings.slice(0, 4).map((b) => {
              const ordKey = b.orderNumber || b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => startTrackingOrder(ordKey)}
                  className="px-2.5 py-1 rounded-lg border bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400 font-mono text-[11px] transition cursor-pointer"
                >
                  {ordKey} ({b.status})
                </button>
              );
            })}
          </div>
        )}

        {trackError && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {trackLoading && activeTrackOrderId && (
          <div className="p-10 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-amber-600" />
            <span className="text-xs font-bold text-slate-600 block">
              {isKn ? `ಆರ್ಡರ್ #${activeTrackOrderId} ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...` : `Checking live status for #${activeTrackOrderId}...`}
            </span>
          </div>
        )}

        {!trackLoading && !trackError && activeTrackOrderId && !trackedOrder && (
          <div className="p-8 rounded-2xl bg-amber-50/60 border border-dashed border-amber-300 text-center space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
            <h4 className="text-sm font-black text-slate-900">
              {isKn ? `"${activeTrackOrderId}" ಆರ್ಡರ್ ಕಂಡುಬಂದಿಲ್ಲ` : `No Order Found for "${activeTrackOrderId}"`}
            </h4>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              {isKn
                ? 'ದಯವಿಟ್ಟು ಆರ್ಡರ್ ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ +91 7676398782 ಗೆ ಕರೆ ಮಾಡಿ.'
                : 'Verify your Order ID or call dispatch at +91 7676398782.'}
            </p>
          </div>
        )}

        {!trackLoading && trackedOrder && (() => {
          const st = String(trackedOrder.status || 'pending').toLowerCase();
          const isCancelled = st === 'cancelled';
          const statusIndex = st === 'delivered' ? 4 : st === 'dispatched' ? 3 : st === 'confirmed' ? 2 : 1;

          const trackerSteps = [
            { num: 1, titleEn: 'Order Received', titleKn: 'ಆರ್ಡರ್ ಸ್ವೀಕರಿಸಲಾಗಿದೆ', descEn: 'Booking registered at agency desk', descKn: 'ಬುಕಿಂಗ್ ದಾಖಲಾಗಿದೆ' },
            { num: 2, titleEn: 'Confirmed', titleKn: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ', descEn: 'Net weight checked & sealed', descKn: 'ತೂಕ ತಪಾಸಣೆ ಪೂರ್ಣ' },
            { num: 3, titleEn: 'Dispatched', titleKn: 'ಡೆಲಿವರಿಗೆ ಹೊರಟಿದೆ', descEn: 'Loaded on Sandhya Fleet', descKn: 'ವಾಹನದಲ್ಲಿ ಹೊರಟಿದೆ' },
            { num: 4, titleEn: 'Delivered', titleKn: 'ತಲುಪಿಸಲಾಗಿದೆ', descEn: 'Delivered & MT cylinders collected', descKn: 'ಸಿಲಿಂಡರ್ ತಲುಪಿಸಲಾಗಿದೆ' }
          ];

          return (
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-6 shadow-lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs font-black">
                      {trackedOrder.orderNumber || trackedOrder.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTrackedId(trackedOrder.orderNumber || trackedOrder.id)}
                      className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      {copiedOrderId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedOrderId ? 'Copied' : 'Copy'}</span>
                    </button>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-800 text-amber-300 border border-slate-700">
                      {st}
                    </span>
                  </div>

                  <h4 className="text-lg sm:text-xl font-black text-white">
                    {trackedOrder.businessName || trackedOrder.contactPerson || 'Commercial Partner'}
                  </h4>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1 text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      {trackedOrder.deliveryArea}
                    </span>
                    {trackedOrder.createdAt && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        {new Date(trackedOrder.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-left md:text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    {isKn ? 'ಅಂದಾಜು ಮೊತ್ತ' : 'Order Reference Value'}
                  </span>
                  <span className="text-2xl font-black text-emerald-400">
                    ₹{(trackedOrder.totalAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {isCancelled ? (
                <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                    <span className="text-sm font-bold text-red-200">
                      {isKn ? 'ಈ ಆರ್ಡರ್ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ' : 'This Order Has Been Cancelled'}
                    </span>
                  </div>
                  <a
                    href={`tel:+91${BUSINESS_INFO.phoneRateEnquiry}`}
                    className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                  >
                    +91 {BUSINESS_INFO.phoneRateEnquiry}
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {trackerSteps.map((step) => {
                    const isCompleted = step.num < statusIndex || (step.num === 4 && st === 'delivered');
                    const isCurrent = step.num === statusIndex && st !== 'delivered';
                    return (
                      <div
                        key={step.num}
                        className={`p-3.5 rounded-xl border ${
                          isCompleted
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                            : isCurrent
                            ? 'bg-amber-950/50 border-amber-400 text-amber-100'
                            : 'bg-slate-900/60 border-slate-800 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                              isCompleted
                                ? 'bg-emerald-500 text-slate-950'
                                : isCurrent
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.num}
                          </span>
                          <span className="text-[10px] font-black uppercase">
                            {isCompleted ? 'Done' : isCurrent ? 'Active' : 'Pending'}
                          </span>
                        </div>
                        <h5 className="text-xs font-black text-white">{isKn ? step.titleKn : step.titleEn}</h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">{isKn ? step.descKn : step.descEn}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {trackedOrder.notes && (
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                  <PackageCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{trackedOrder.notes}</span>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* SECTION 3: RECENT COMMERCIAL BOOKINGS OVERVIEW */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              {isKn ? '3. ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳ ಸ್ಥಿತಿ' : '3. Recent Commercial Dispatch Queue'}
            </h3>
            <p className="text-xs text-slate-500">
              {isKn ? 'ನಿಮ್ಮ ಆರ್ಡರ್ ಸಂಖ್ಯೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ ನೇರವಾಗಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.' : 'Click Track on any active reference ID to monitor live delivery status.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            {(['all', 'pending', 'confirmed', 'dispatched', 'delivered'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg capitalize transition cursor-pointer ${
                  statusFilter === st ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {bookingsLoading ? (
          <div className="p-10 text-center text-slate-500 space-y-2">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-orange-600" />
            <span className="text-xs font-bold block">Loading live queue...</span>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
            {isKn ? 'ಯಾವುದೇ ಸಕ್ರಿಯ ಬುಕಿಂಗ್‌ಗಳು ಕಂಡುಬಂದಿಲ್ಲ.' : 'No orders found for this status filter.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBookings.slice(0, 9).map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-orange-300 transition shadow-xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-mono text-xs font-black text-slate-900">{order.orderNumber || order.id}</span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-slate-100 text-slate-700">
                      {order.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-sm text-slate-900 truncate">{order.businessName || order.contactPerson}</h4>
                    <p className="text-xs text-slate-500 truncate">{order.deliveryArea}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{order.brand}</span>
                    <span>x{order.quantity}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startTrackingOrder(order.orderNumber || order.id, true)}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-[11px] transition cursor-pointer"
                    >
                      Track
                    </button>

                    {order.status === 'pending' &&
                      (confirmCancelId === order.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleConfirmCancelOrder(order.id)}
                            className="px-2 py-1 rounded-lg bg-red-600 text-white font-bold text-[10px] cursor-pointer"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-1.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-[10px] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(order.id)}
                          className="px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
