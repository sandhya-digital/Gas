import React, { useState, useEffect } from 'react';
import {
  Truck,
  Search,
  CheckCircle2,
  MapPin,
  Flame,
  PhoneCall,
  MessageCircle,
  FileText,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Language, OrderRecord } from '../types';
import { portalStore, PortalState } from '../data/portalStore';
import { subscribeToOrderById } from '../lib/firebase';
import { BUSINESS_INFO } from '../data/content';
import { OfficialLogoWatermark } from './common/OfficialLogoWatermark';
import { ThermalLedgerReceipt } from './portal/ThermalLedgerReceipt';
import { formatSafeDate, formatSafeDateTime } from '../utils/date';

interface TrackOrderPageProps {
  lang: Language;
}

function mapFirestoreOrderToRecord(fsOrder: any): OrderRecord {
  const stRaw = String(fsOrder?.status || 'pending').toLowerCase();
  const mappedStatus: OrderRecord['status'] =
    stRaw === 'delivered'
      ? 'delivered'
      : stRaw === 'dispatched' || stRaw === 'out_for_delivery'
      ? 'out_for_delivery'
      : stRaw === 'confirmed'
      ? 'confirmed'
      : 'placed';

  return {
    id: fsOrder.id || fsOrder.orderNumber || 'SE-LIVE',
    orderNumber: fsOrder.orderNumber || fsOrder.id,
    customerId: fsOrder.customerId || 'direct',
    customerName: fsOrder.contactPerson || fsOrder.businessName || 'Commercial Partner',
    businessName: fsOrder.businessName || fsOrder.contactPerson || 'Commercial Client',
    phone: fsOrder.phone || BUSINESS_INFO.phoneRateEnquiry,
    area: fsOrder.deliveryArea || 'Nelamangala (562123)',
    cylinderBrand: fsOrder.brand || 'Go Gas',
    cylinderType: fsOrder.cylinderType || fsOrder.brand || '19.2 KG Commercial',
    quantity: Number(fsOrder.quantity || 1),
    totalAmount: Number(fsOrder.totalAmount || 0),
    amountPaid: 0,
    paymentMode: (fsOrder.paymentStatus as any) || 'cash',
    emptyCylindersReturned: Number(fsOrder.emptyCylindersReturned || 0),
    emptyCylindersPending: 0,
    status: mappedStatus,
    orderedAt: fsOrder.createdAt || new Date().toISOString(),
    notes: fsOrder.notes
  };
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({ lang }) => {
  const [storeState, setStoreState] = useState<PortalState>(portalStore.getState());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFsId, setActiveFsId] = useState('');
  const [firestoreOrder, setFirestoreOrder] = useState<OrderRecord | null>(null);
  const [searchedOrder, setSearchedOrder] = useState<OrderRecord | null>(null);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [showThermalReceipt, setShowThermalReceipt] = useState(false);

  useEffect(() => {
    const unsub = portalStore.subscribe(() => {
      setStoreState({ ...portalStore.getState() });
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!searchedOrder && storeState.orders.length > 0 && !searchAttempted) {
      setSearchedOrder(storeState.orders[0]);
    }
  }, [storeState.orders, searchedOrder, searchAttempted]);

  // Listen to Firestore in real time whenever a query ID is active
  useEffect(() => {
    if (!activeFsId) {
      setFirestoreOrder(null);
      return;
    }
    const unsub = subscribeToOrderById(
      activeFsId,
      (fsOrd) => {
        if (fsOrd) {
          setFirestoreOrder(mapFirestoreOrderToRecord(fsOrd));
        } else {
          setFirestoreOrder(null);
        }
      },
      () => {
        setFirestoreOrder(null);
      }
    );
    return () => unsub();
  }, [activeFsId]);

  const handleSearch = (queryToUse?: string) => {
    const raw = (queryToUse !== undefined ? queryToUse : searchQuery).trim();
    const q = raw.toLowerCase();
    setSearchAttempted(true);

    if (!q) {
      setSearchedOrder(null);
      setActiveFsId('');
      return;
    }

    setActiveFsId(raw.replace(/^#/, ''));

    const match = storeState.orders.find((o) => {
      const ordNum = (o.orderNumber || o.id).toLowerCase();
      const phone = (o.phone || '').replace(/\D/g, '');
      const cleanQ = q.replace(/\D/g, '');
      const bizName = (o.businessName || '').toLowerCase();
      const custName = (o.customerName || '').toLowerCase();

      return (
        ordNum.includes(q) ||
        (cleanQ.length >= 4 && phone.includes(cleanQ)) ||
        bizName.includes(q) ||
        custName.includes(q)
      );
    });

    setSearchedOrder(match || null);
  };

  const displayOrder = firestoreOrder || searchedOrder;

  const getStepProgress = (status: OrderRecord['status']) => {
    switch (status) {
      case 'placed':
        return 1;
      case 'confirmed':
        return 2;
      case 'out_for_delivery':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 1;
    }
  };

  const steps = [
    {
      num: 1,
      titleEn: 'Order Booked & Logged',
      titleKn: 'ಆರ್ಡರ್ ಬುಕಿಂಗ್ ನೋಂದಣಿ',
      descEn: 'Commercial LPG order received and registered for dispatch.',
      descKn: 'ವಾಣಿಜ್ಯ ಎಲ್‌ಪಿಜಿ ಬುಕಿಂಗ್ ಸ್ವೀಕರಿಸಲಾಗಿದೆ.'
    },
    {
      num: 2,
      titleEn: 'Safety & Weight Verified',
      titleKn: 'ಸುರಕ್ಷತೆ ಮತ್ತು ತೂಕ ತಪಾಸಣೆ',
      descEn: 'Calibrated net weight checked and valve sealed.',
      descKn: 'ನಿಖರ ತೂಕ ಮತ್ತು ಕವಾಟ ಸುರಕ್ಷತಾ ಸೀಲ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ.'
    },
    {
      num: 3,
      titleEn: 'Out for Delivery',
      titleKn: 'ಡೆಲಿವರಿಗೆ ಹೊರಟಿದೆ',
      descEn: 'Dispatched via Sandhya Enterprises delivery vehicle.',
      descKn: 'ಸಂಧ್ಯಾ ವಾಹನದಲ್ಲಿ ಡೆಲಿವರಿಗೆ ಹೊರಟಿದೆ.'
    },
    {
      num: 4,
      titleEn: 'Delivered & Tallied',
      titleKn: 'ಡೆಲಿವರಿ ಪೂರ್ಣ',
      descEn: 'Delivered safely with digital invoice and MT tally.',
      descKn: 'ಸಿಲಿಂಡರ್ ತಲುಪಿಸಲಾಗಿದೆ ಮತ್ತು ರಸೀದಿ ಮುಕ್ತಾಯ.'
    }
  ];

  const currentStep = displayOrder ? getStepProgress(displayOrder.status) : 1;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <OfficialLogoWatermark opacity={0.035} />

      <div className="max-w-5xl mx-auto relative z-10 space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              <Link to="/" className="hover:text-amber-400 transition-colors">
                {lang === 'kn' ? 'ಮುಖ್ಯ ಪುಟ' : 'Home'}
              </Link>
              <span>/</span>
              <span className="text-amber-400">{lang === 'kn' ? 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್' : 'Track Order'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Truck className="w-7 h-7 text-amber-500 shrink-0" />
              <span>{lang === 'kn' ? 'ಲೈವ್ ಸಿಲಿಂಡರ್ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್' : 'Live LPG Order Tracking'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {lang === 'kn'
                ? 'ಲಾಗಿನ್ ಇಲ್ಲದೆ ನಿಮ್ಮ Order ID ಬಳಸಿ ಸಿಲಿಂಡರ್ ಡೆಲಿವರಿ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.'
                : 'Check real-time dispatch & delivery status using your Order ID or registered phone number.'}
            </p>
          </div>

          <Link
            to="/booking"
            className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{lang === 'kn' ? 'ಹೊಸ ಸಿಲಿಂಡರ್ ಬುಕ್ ಮಾಡಿ' : 'Book New Cylinder'}</span>
          </Link>
        </div>

        {/* Search Card */}
        <div className="p-4 sm:p-6 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl backdrop-blur-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'kn'
                    ? 'ಆರ್ಡರ್ ಸಂಖ್ಯೆ (ಉದಾ: SE-2026-101) ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ...'
                    : 'Enter Order Number (e.g. SE-2026-101) or Phone Number...'
                }
                className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none transition font-medium"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{lang === 'kn' ? 'ಸ್ಥಿತಿ ಹುಡುಕಿ' : 'Track Status'}</span>
            </button>
          </form>

          {storeState.orders.length > 0 && (
            <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold">
                {lang === 'kn' ? 'ಉದಾಹರಣೆ ಆರ್ಡರ್‌ಗಳು:' : 'Sample Orders:'}
              </span>
              {storeState.orders.slice(0, 4).map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery(order.orderNumber || order.id);
                    handleSearch(order.orderNumber || order.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition cursor-pointer flex items-center gap-1.5 ${
                    displayOrder?.id === order.id
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span>{order.orderNumber || order.id}</span>
                  <span className="text-[10px] text-slate-400 font-sans">({order.businessName})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Display Tracking Details */}
        {displayOrder ? (
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-black tracking-wider">
                    {displayOrder.orderNumber || displayOrder.id}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      displayOrder.status === 'delivered'
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : displayOrder.status === 'out_for_delivery'
                        ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                        : 'bg-blue-500/10 border border-blue-500/30 text-blue-400'
                    }`}
                  >
                    {displayOrder.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
                  {displayOrder.businessName || displayOrder.customerName}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1 font-medium">
                  <span className="flex items-center gap-1 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    {displayOrder.area || 'Nelamangala (562123)'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {formatSafeDateTime(displayOrder.orderedAt)}
                  </span>
                  <span>•</span>
                  <span className="font-mono text-slate-300">+91 {displayOrder.phone}</span>
                </div>
              </div>

              <div className="text-right flex flex-col sm:items-end">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Estimated Value (Inc. GST)
                </span>
                <span className="text-2xl font-black text-emerald-400">
                  ₹{(displayOrder.totalAmount || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-400 mt-0.5">
                  {displayOrder.quantity}x {displayOrder.cylinderBrand} ({displayOrder.cylinderType})
                </span>
                <button
                  type="button"
                  onClick={() => setShowThermalReceipt(true)}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>View Digital Receipt</span>
                </button>
              </div>
            </div>

            {/* 4-Step Tracker */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {steps.map((step) => {
                const isCompleted = step.num < currentStep || (step.num === 4 && displayOrder.status === 'delivered');
                const isCurrent = step.num === currentStep && displayOrder.status !== 'delivered';

                return (
                  <div
                    key={step.num}
                    className={`p-4 rounded-2xl border transition-all ${
                      isCompleted
                        ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                        : isCurrent
                        ? 'bg-amber-950/40 border-amber-500/60 text-amber-200 shadow-lg'
                        : 'bg-slate-900/40 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center ${
                          isCompleted
                            ? 'bg-emerald-500 text-slate-950'
                            : isCurrent
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.num}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        {isCompleted ? 'Completed' : isCurrent ? 'Active' : 'Upcoming'}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold leading-snug text-white mb-1">
                      {lang === 'kn' ? step.titleKn : step.titleEn}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-slate-400">
                      {lang === 'kn' ? step.descKn : step.descEn}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Fleet Dispatch Contact */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
                    Sandhya Enterprises Express Fleet
                  </span>
                  <h4 className="text-sm font-black text-white">Nelamangala & Bengaluru Rural Corridor</h4>
                  <p className="text-xs text-slate-400">Direct delivery coordination & calibrated weight assurance</p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Dispatch</span>
                </a>
                <a
                  href={`https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}?text=${encodeURIComponent(
                    `Hello Sandhya Enterprises, tracking Order #${displayOrder.orderNumber || displayOrder.id} (${displayOrder.businessName}). Please share delivery update.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp ETA</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-3xl bg-slate-950/80 border border-slate-800 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-amber-400 mx-auto" />
            <div>
              <h3 className="text-lg font-black text-white">No Order Found Matching &quot;{searchQuery}&quot;</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Verify your Order ID (e.g. SE-2026-101) or place a new direct commercial order anytime without logging in.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (storeState.orders.length > 0) {
                    setSearchedOrder(storeState.orders[0]);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer"
              >
                View Latest Order
              </button>
              <Link
                to="/booking"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition"
              >
                Book Cylinders Now
              </Link>
            </div>
          </div>
        )}

        {showThermalReceipt && displayOrder && (
          <ThermalLedgerReceipt
            customer={{
              id: displayOrder.customerId || 'direct',
              businessName: displayOrder.businessName || displayOrder.customerName || 'Commercial Client',
              contactPerson: displayOrder.customerName || 'Authorized Buyer',
              phone: displayOrder.phone || BUSINESS_INFO.phoneRateEnquiry,
              businessType: 'Restaurant / Hotel',
              area: displayOrder.area || 'Nelamangala (562123)',
              pincode: '562123',
              preferredBrand: displayOrder.cylinderBrand as any,
              balanceAmount: Math.max(0, (displayOrder.totalAmount || 0) - (displayOrder.amountPaid || 0)),
              emptyCylindersDue: displayOrder.emptyCylindersPending || 0,
              createdAt: displayOrder.orderedAt
            }}
            ledgers={[
              {
                id: displayOrder.id,
                customerId: displayOrder.customerId || 'direct',
                date: formatSafeDate(displayOrder.orderedAt, new Date().toISOString().split('T')[0]),
                type: 'delivery',
                description: `${displayOrder.quantity}x ${displayOrder.cylinderBrand} (${displayOrder.cylinderType}) — #${displayOrder.orderNumber || displayOrder.id}`,
                cylindersDelivered: displayOrder.quantity || 0,
                emptyCollected: displayOrder.emptyCylindersReturned || 0,
                amountBilled: displayOrder.totalAmount || 0,
                amountPaid: displayOrder.amountPaid || 0,
                balanceAfter: Math.max(0, (displayOrder.totalAmount || 0) - (displayOrder.amountPaid || 0)),
                emptyBalanceAfter: displayOrder.emptyCylindersPending || 0,
                paymentMode: displayOrder.paymentMode === 'online' ? 'online' : 'cash',
                invoiceNo: displayOrder.orderNumber || displayOrder.id
              }
            ]}
            onClose={() => setShowThermalReceipt(false)}
            lang={lang}
          />
        )}
      </div>
    </div>
  );
};
