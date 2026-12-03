import React, { useState, useEffect } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Language } from './types';
import { Header } from './components/Header';
import { RateAlertBanner } from './components/RateAlertBanner';
import { Hero } from './components/Hero';
import { BrandShowcase } from './components/BrandShowcase';
import { CylinderShowcase3D } from './components/CylinderShowcase3D';
import { GoogleReviewsSpotlight } from './components/GoogleReviewsSpotlight';
import { HomeFaqAccordion } from './components/HomeFaqAccordion';
import { FaqAndRulesPage } from './components/FaqAndRulesPage';
import { ServicesSpecialties } from './components/ServicesSpecialties';
import { CustomerSegments } from './components/CustomerSegments';
import { OrderQuoteCalculator } from './components/OrderQuoteCalculator';
import { CommercialAccessories } from './components/CommercialAccessories';
import { SafetyGuide } from './components/SafetyGuide';
import { ContactAndLocation } from './components/ContactAndLocation';
import { HomeTrustStrip } from './components/HomeTrustStrip';
import { Footer } from './components/Footer';
import { RateInquiryModal } from './components/RateInquiryModal';
import { FloatingActions } from './components/FloatingActions';
import { SalesAssistantChat } from './components/SalesAssistantChat';
import { CylinderBookingPage } from './components/CylinderBookingPage';
import { TrackOrderPage } from './components/TrackOrderPage';
import { FirebaseCylinderBookingApp } from './components/FirebaseCylinderBookingApp';
import { GoGasLanding } from './components/GoGasLanding';
import { PowerGasLanding } from './components/PowerGasLanding';
import { AdminOrdersDesk } from './components/AdminOrdersDesk';

function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return null;
}

function MainAppLayout() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('sandhya_lang');
    return saved === 'en' || saved === 'kn' ? saved : 'kn';
  });

  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [selectedBrandForModal, setSelectedBrandForModal] = useState<string | undefined>();
  const [chatOpen, setChatOpen] = useState(false);

  const navigate = useNavigate();

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('sandhya_lang', newLang);
  };

  const handleOpenInquiry = (brandName?: string) => {
    setSelectedBrandForModal(brandName);
    setInquiryModalOpen(true);
  };

  const HomePageView = () => (
    <>
      <Hero lang={lang} onOpenInquiryModal={() => handleOpenInquiry()} />

      <HomeTrustStrip
        lang={lang}
        onSelectSection={(sec) => {
          navigate(`/${sec}`);
        }}
      />

      <CylinderShowcase3D lang={lang} />

      <div id="brands" className="py-2">
        <BrandShowcase
          lang={lang}
          onOpenInquiryModal={(brandId) => handleOpenInquiry(brandId)}
        />
      </div>

      <GoogleReviewsSpotlight lang={lang} />

      <HomeFaqAccordion lang={lang} />
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 antialiased selection:bg-amber-500 selection:text-white">
      <ScrollManager />

      <RateAlertBanner lang={lang} onOpenInquiryModal={() => handleOpenInquiry()} />

      <Header
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onOpenInquiryModal={() => handleOpenInquiry()}
        onSelectHomeSection={(sec) => {
          navigate(`/${sec}`);
        }}
      />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePageView />} />
          <Route path="/home" element={<HomePageView />} />

          <Route path="/faq" element={<FaqAndRulesPage lang={lang} />} />
          <Route path="/faq-rules" element={<FaqAndRulesPage lang={lang} />} />
          <Route path="/rules" element={<FaqAndRulesPage lang={lang} />} />

          <Route
            path="/go-gas"
            element={<GoGasLanding lang={lang} onOpenInquiry={() => handleOpenInquiry('Go Gas')} />}
          />
          <Route
            path="/power-gas"
            element={<PowerGasLanding lang={lang} onOpenInquiry={() => handleOpenInquiry('Power Gas')} />}
          />

          <Route
            path="/brands"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <BrandShowcase lang={lang} onOpenInquiryModal={(b) => handleOpenInquiry(b)} />
              </div>
            }
          />
          <Route
            path="/services"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ServicesSpecialties lang={lang} onOpenInquiryModal={() => handleOpenInquiry()} />
              </div>
            }
          />
          <Route
            path="/customers"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <CustomerSegments lang={lang} onOpenInquiryModal={() => handleOpenInquiry()} />
              </div>
            }
          />
          <Route
            path="/calculator"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <OrderQuoteCalculator lang={lang} />
              </div>
            }
          />
          <Route
            path="/accessories"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <CommercialAccessories lang={lang} onOpenInquiryModal={() => handleOpenInquiry()} />
              </div>
            }
          />
          <Route
            path="/safety"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <SafetyGuide lang={lang} />
              </div>
            }
          />
          <Route
            path="/contact"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ContactAndLocation lang={lang} />
              </div>
            }
          />

          <Route path="/booking" element={<CylinderBookingPage lang={lang} />} />
          <Route path="/cylinder-booking" element={<CylinderBookingPage lang={lang} />} />

          <Route
            path="/firebase-booking"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <FirebaseCylinderBookingApp lang={lang} />
              </div>
            }
          />
          <Route
            path="/firebase"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <FirebaseCylinderBookingApp lang={lang} />
              </div>
            }
          />
          <Route
            path="/firebase-app"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <FirebaseCylinderBookingApp lang={lang} />
              </div>
            }
          />

          <Route path="/track-order" element={<TrackOrderPage lang={lang} />} />
          <Route path="/tracking" element={<TrackOrderPage lang={lang} />} />

          {/* Zero-Login Open Redirects for Legacy Portal/Staff/AppSheet Paths */}
          <Route path="/customer" element={<Navigate to="/booking" replace />} />
          <Route path="/customer-login" element={<Navigate to="/booking" replace />} />
          <Route path="/login" element={<Navigate to="/booking" replace />} />
          <Route path="/distributor" element={<Navigate to="/booking" replace />} />
          <Route path="/delivery-partner" element={<Navigate to="/booking" replace />} />
          <Route path="/distributor-desk" element={<Navigate to="/booking" replace />} />
          <Route path="/admin" element={<AdminOrdersDesk lang={lang} />} />
          <Route path="/admin-orders" element={<AdminOrdersDesk lang={lang} />} />
          <Route path="/dispatch" element={<AdminOrdersDesk lang={lang} />} />
          <Route path="/admin-portal" element={<Navigate to="/admin" replace />} />
          <Route path="/gmail" element={<Navigate to="/contact" replace />} />
          <Route path="/mail" element={<Navigate to="/contact" replace />} />
          <Route path="/appsheet" element={<Navigate to="/booking" replace />} />
          <Route path="/appsheet-booking" element={<Navigate to="/booking" replace />} />
          <Route path="/appsheet-form" element={<Navigate to="/booking" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer lang={lang} onOpenInquiryModal={() => handleOpenInquiry()} />

      <FloatingActions
        lang={lang}
        onOpenInquiryModal={() => handleOpenInquiry()}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((prev) => !prev)}
      />

      <SalesAssistantChat
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        lang={lang}
        onNavigateBooking={() => navigate('/booking')}
        onNavigateCalculator={() => navigate('/calculator')}
        onOpenInquiryModal={() => handleOpenInquiry()}
      />

      <RateInquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        lang={lang}
        initialBrand={selectedBrandForModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <MainAppLayout />
      </HashRouter>
    </MotionConfig>
  );
}
