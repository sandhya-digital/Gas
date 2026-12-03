import React, { useState } from 'react';
import {
  Flame,
  Truck,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Language, OrderRecord } from '../types';
import { portalStore } from '../data/portalStore';
import { BUSINESS_INFO } from '../data/content';
import { OfficialLogoWatermark } from './common/OfficialLogoWatermark';
import { FirebaseCylinderBookingApp } from './FirebaseCylinderBookingApp';

interface CylinderBookingPageProps {
  lang: Language;
}

type BookingBrand = 'Go Gas' | 'Power Gas' | 'Bharat Gas';
type WhatsAppCapacity =
  | '12 KG Commercial'
  | '15 KG Commercial'
  | '17 KG Commercial'
  | '19.2 KG Commercial'
  | '33 KG LOT Commercial';

export const CylinderBookingPage: React.FC<CylinderBookingPageProps> = ({ lang }) => {
  const navigate = useNavigate();

  // Zero-Login Booking Modes: Instant Online Desk (Default) or Quick WhatsApp Order Builder
  const [bookingMode, setBookingMode] = useState<'online' | 'whatsapp'>('online');

  // Quick WhatsApp Order Builder State
  const [selectedBrand, setSelectedBrand] = useState<BookingBrand>('Go Gas');
  const [selectedCylinder, setSelectedCylinder] = useState<WhatsAppCapacity>('19.2 KG Commercial');
  const [quantity, setQuantity] = useState(2);
  const [deliveryArea, setDeliveryArea] = useState('Nelamangala Town (562123)');
  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [emptyCylindersReturn, setEmptyCylindersReturn] = useState(2);

  const [bookedOrder, setBookedOrder] = useState<OrderRecord | null>(null);

  const handleSelectBrand = (brand: BookingBrand) => {
    setSelectedBrand(brand);
    if (
      brand === 'Bharat Gas' &&
      selectedCylinder !== '19.2 KG Commercial' &&
      selectedCylinder !== '33 KG LOT Commercial'
    ) {
      setSelectedCylinder('19.2 KG Commercial');
    }
  };

  // Dynamically encoded WhatsApp message with every customer selection
  const dynamicWhatsAppMessage = encodeURIComponent(
    `Hello Sandhya Enterprises,\n` +
      `Commercial LPG Cylinder Order Request:\n` +
      `• Brand: ${selectedBrand}\n` +
      `• Size: ${selectedCylinder}\n` +
      `• Quantity: ${quantity} Cylinders (Empty Return: ${emptyCylindersReturn} MT)\n` +
      `• Business: ${businessName || 'Not Specified'}\n` +
      `• Contact: ${contactPerson || 'Manager'} (${phone || 'Not Specified'})\n` +
      `• Delivery Zone: ${deliveryArea}${address ? ` — ${address}` : ''}`
  );

  const dynamicWhatsAppUrl = `https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}?text=${dynamicWhatsAppMessage}`;

  const handleLogWhatsAppBooking = () => {
    try {
      const newOrderNum = `SE-2026-${Math.floor(100 + Math.random() * 900)}`;
      const newOrder: OrderRecord = {
        id: `ord-${Date.now()}`,
        orderNumber: newOrderNum,
        customerId: 'cust-whatsapp',
        customerName: contactPerson || 'Commercial Client',
        businessName: businessName || 'Commercial Establishment',
        phone: phone || BUSINESS_INFO.phoneWhatsApp,
        area: deliveryArea,
        cylinderBrand: selectedBrand,
        cylinderType: selectedCylinder,
        quantity,
        totalAmount: 0,
        amountPaid: 0,
        paymentMode: 'cash',
        emptyCylindersReturned: emptyCylindersReturn,
        emptyCylindersPending: Math.max(0, quantity - emptyCylindersReturn),
        status: 'placed',
        orderedAt: new Date().toISOString(),
        notes: `WhatsApp Order: ${address || deliveryArea}`,
        isOneClick: false
      };

      portalStore.addOrder(newOrder);
      setBookedOrder(newOrder);
    } catch {
      // Handled safely
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <OfficialLogoWatermark opacity={0.035} />

      <div className="max-w-5xl mx-auto relative z-10 space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              <Link to="/" className="hover:text-amber-400 transition-colors">
                {lang === 'kn' ? 'ಮುಖ್ಯ ಪುಟ' : 'Home'}
              </Link>
              <span>/</span>
              <span className="text-amber-400">
                {lang === 'kn' ? 'ಸಿಲಿಂಡರ್ ಬುಕಿಂಗ್' : 'Cylinder Booking'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Flame className="w-7 h-7 text-orange-500 shrink-0" />
              <span>
                {lang === 'kn' ? 'ವಾಣಿಜ್ಯ ಸಿಲಿಂಡರ್ ಬುಕಿಂಗ್' : 'Commercial LPG Cylinder Booking'}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {lang === 'kn'
                ? 'ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲದೆ Go Gas, Power Gas ಮತ್ತು Bharat Gas ಸಿಲಿಂಡರ್‌ಗಳನ್ನು ನೇರವಾಗಿ ಬುಕ್ ಮಾಡಿ.'
                : 'Zero sign-in required. Direct Go Gas, Power Gas & Bharat Gas dispatch across Nelamangala (562123).'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/track-order"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition border border-slate-700 flex items-center gap-1.5"
            >
              <Truck className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === 'kn' ? 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ' : 'Track Order'}</span>
            </Link>
            <a
              href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{BUSINESS_INFO.phoneRateEnquiry}</span>
            </a>
          </div>
        </div>

        {/* WhatsApp Confirmation Banner if Logged */}
        {bookedOrder && (
          <div className="p-6 rounded-3xl bg-emerald-950/80 border-2 border-emerald-500/50 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-400 block">
                    {lang === 'kn' ? 'ಆರ್ಡರ್ ದಾಖಲಾಗಿದೆ' : 'ORDER LOGGED'} • {bookedOrder.orderNumber}
                  </span>
                  <h3 className="text-lg font-black text-white">
                    {bookedOrder.quantity}x {bookedOrder.cylinderBrand} ({bookedOrder.cylinderType})
                  </h3>
                  <p className="text-xs text-emerald-300">Delivery Zone: {bookedOrder.area}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/track-order')}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition flex items-center gap-2 cursor-pointer"
              >
                <Truck className="w-4 h-4" />
                <span>{lang === 'kn' ? 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ' : 'Track Order Now'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Booking Method Toggle (Zero Login) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-slate-950/80 border border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 w-full sm:w-auto">
            <button
              type="button"
              id="booking-mode-online-btn"
              onClick={() => setBookingMode('online')}
              className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                bookingMode === 'online'
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{lang === 'kn' ? 'ಆನ್‌ಲೈನ್ ಬುಕಿಂಗ್ & ಟ್ರ್ಯಾಕಿಂಗ್' : 'Instant Online Order & Track'}</span>
            </button>

            <button
              type="button"
              id="booking-mode-whatsapp-btn"
              onClick={() => setBookingMode('whatsapp')}
              className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                bookingMode === 'whatsapp'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{lang === 'kn' ? 'WhatsApp ತ್ವರಿತ ಬುಕಿಂಗ್' : 'Quick WhatsApp Order'}</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-400 px-3 hidden sm:inline">
            {lang === 'kn'
              ? '✓ ಯಾವುದೇ ಲಾಗಿನ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಅಗತ್ಯವಿಲ್ಲ'
              : '✓ 100% Open Access • No Account Login Required'}
          </span>
        </div>

        {/* Mode 1: Instant Online Booking Desk */}
        {bookingMode === 'online' && <FirebaseCylinderBookingApp lang={lang} />}

        {/* Mode 2: Dynamic WhatsApp Order Builder */}
        {bookingMode === 'whatsapp' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-5 sm:p-7 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl space-y-6">
              {/* Brand */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-amber-400 mb-2">
                  1. {lang === 'kn' ? 'ಅಧಿಕೃತ ಎಲ್‌ಪಿಜಿ ಬ್ರ್ಯಾಂಡ್ ಆಯ್ಕೆ' : 'Select Official LPG Brand'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'Go Gas' as BookingBrand, label: 'Go Gas', desc: '⭐ Recommended • 12kg–33kg LOT' },
                    { id: 'Power Gas' as BookingBrand, label: 'Power Gas', desc: '🔥 Popular • High Pressure' },
                    { id: 'Bharat Gas' as BookingBrand, label: 'Bharat Gas', desc: 'Standard • 19.2kg & 33kg LOT' }
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectBrand(b.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedBrand === b.id
                          ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="text-sm font-black block text-white">{b.label}</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">{b.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Capacity */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-amber-400 mb-2">
                  2. {lang === 'kn' ? 'ಸಿಲಿಂಡರ್ ಸಾಮರ್ಥ್ಯ (45 KG / 47.5 KG ಲಭ್ಯವಿಲ್ಲ)' : 'Cylinder Capacity (No 45/47.5 KG)'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(
                    [
                      { id: '12 KG Commercial', label: '12 KG' },
                      { id: '15 KG Commercial', label: '15 KG' },
                      { id: '17 KG Commercial', label: '17 KG' },
                      { id: '19.2 KG Commercial', label: '19.2 KG' },
                      { id: '33 KG LOT Commercial', label: '33 KG LOT' }
                    ] as { id: WhatsAppCapacity; label: string }[]
                  ).map((cyl) => {
                    const restricted =
                      selectedBrand === 'Bharat Gas' &&
                      cyl.id !== '19.2 KG Commercial' &&
                      cyl.id !== '33 KG LOT Commercial';
                    return (
                      <button
                        key={cyl.id}
                        type="button"
                        disabled={restricted}
                        onClick={() => setSelectedCylinder(cyl.id)}
                        className={`p-3 rounded-xl border text-center transition-all ${
                          restricted
                            ? 'bg-slate-900/40 border-slate-800 text-slate-600 opacity-50 cursor-not-allowed'
                            : selectedCylinder === cyl.id
                            ? 'bg-orange-600 border-orange-500 text-white font-black cursor-pointer'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <span className="text-xs font-black block">{cyl.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-amber-400 mb-2">
                  3. {lang === 'kn' ? 'ಸಿಲಿಂಡರ್ ಸಂಖ್ಯೆ' : 'Quantity Required'}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg border border-slate-700 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="text-xl font-black font-mono text-white w-12 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg border border-slate-700 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[2, 4, 6, 10].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuantity(q)}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                          quantity === q
                            ? 'bg-amber-500 text-slate-950 border-amber-500 font-black'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {q}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Client Details */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-amber-400 block">
                  4. {lang === 'kn' ? 'ವಾಣಿಜ್ಯ ಸಂಸ್ಥೆ ಮತ್ತು ವಿಳಾಸ' : 'Business & Delivery Details'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Business / Hotel Name"
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Contact Name"
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Nelamangala Town (562123)">Nelamangala Town (562123)</option>
                    <option value="Sharapurapalya (562123)">Sharapurapalya (562123)</option>
                    <option value="Dobbaspet Industrial Belt">Dobbaspet Industrial Belt</option>
                    <option value="Tumkur Highway Corridor">Tumkur Highway Corridor</option>
                    <option value="Sira Region (10+ Bulk Orders)">Sira Region (10+ Bulk Orders)</option>
                  </select>

                  <input
                    type="number"
                    min={0}
                    value={emptyCylindersReturn}
                    onChange={(e) => setEmptyCylindersReturn(parseInt(e.target.value, 10) || 0)}
                    placeholder="Empty MT Cylinders"
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street Address / Landmark (Optional)"
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <a
                  id="confirm-cylinder-order-whatsapp-btn"
                  href={dynamicWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLogWhatsAppBooking}
                  className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl transition flex items-center justify-center gap-2.5"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>
                    {lang === 'kn' ? 'WhatsApp ಮೂಲಕ ಆರ್ಡರ್ ಕಳುಹಿಸಿ' : 'Send Pre-Filled Order on WhatsApp'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-6 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center gap-2 text-white font-black border-b border-slate-800 pb-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm uppercase tracking-wide">Sandhya Enterprises Assurance</span>
                </div>
                <ul className="space-y-2.5 text-slate-300 text-xs">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>100% Calibrated Net Weight Verified</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Official GST Tax Invoices (GSTIN: {BUSINESS_INFO.gstin})</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>24/7 Emergency Helpline: +91 {BUSINESS_INFO.phoneHelpline}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
