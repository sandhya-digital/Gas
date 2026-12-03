import React, { useState } from 'react';
import {
  PhoneCall,
  MessageCircle,
  Menu,
  X,
  MapPin,
  Flame,
  Truck,
  ShieldAlert,
  ArrowRight,
  Wrench,
  Users,
  Calculator,
  UtensilsCrossed,
  Home,
  HelpCircle,
  Zap,
  Star
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Language } from '../types';
import { SandhyaLogo } from './SandhyaLogo';
import { BUSINESS_INFO } from '../data/content';

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenInquiryModal: () => void;
  onSelectHomeSection?: (sectionId: 'brands' | 'services' | 'customers' | 'calculator' | 'accessories' | 'contact') => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onLanguageChange,
  onSelectHomeSection
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Concise Corporate Top Navigation Bar (Zero Login, Zero Clutter)
  const primaryNavLinks = [
    {
      to: '/',
      id: 'home',
      labelEn: 'Home',
      labelKn: 'ಮುಖಪುಟ',
      icon: Home,
      highlight: 'default'
    },
    {
      to: '/go-gas',
      id: 'gogas',
      labelEn: 'Go Gas',
      labelKn: 'ಗೋ ಗ್ಯಾಸ್',
      icon: Flame,
      highlight: 'emerald'
    },
    {
      to: '/power-gas',
      id: 'powergas',
      labelEn: 'Power Gas',
      labelKn: 'ಪವರ್ ಗ್ಯಾಸ್',
      icon: Zap,
      highlight: 'blue'
    },
    {
      to: '/brands',
      id: 'brands',
      labelEn: 'All Brands',
      labelKn: 'ಎಲ್ಲಾ ಬ್ರ್ಯಾಂಡ್‌ಗಳು',
      icon: Flame,
      highlight: 'default'
    },
    {
      to: '/track-order',
      id: 'track-order',
      labelEn: 'Track Order',
      labelKn: 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್',
      icon: Truck,
      highlight: 'amber'
    },
    {
      to: '/faq-rules',
      id: 'faq-rules',
      labelEn: 'FAQ & Safety',
      labelKn: 'ಮಾಹಿತಿ & ಸುರಕ್ಷತೆ',
      icon: HelpCircle,
      highlight: 'default'
    }
  ];

  // Mobile Menu Detailed Section Links
  const sectionLinks = [
    { to: '/go-gas', id: 'gogas', labelEn: 'Go Gas (Recommended)', labelKn: 'ಗೋ ಗ್ಯಾಸ್ (ಶಿಫಾರಸು)', icon: Flame },
    { to: '/power-gas', id: 'powergas', labelEn: 'Power Gas (Popular)', labelKn: 'ಪವರ್ ಗ್ಯಾಸ್ (ಜನಪ್ರಿಯ)', icon: Zap },
    { to: '/brands', id: 'brands', labelEn: 'All Gas Brands', labelKn: 'ಎಲ್ಲಾ ಗ್ಯಾಸ್ ಬ್ರ್ಯಾಂಡ್‌ಗಳು', icon: Flame },
    { to: '/services', id: 'services', labelEn: 'Pipeline & Services', labelKn: 'ಪೈಪ್‌ಲೈನ್ & ಸೇವೆಗಳು', icon: Wrench },
    { to: '/customers', id: 'customers', labelEn: 'Industries & Hotels', labelKn: 'ಯಾರಿಗೆಲ್ಲ ಲಭ್ಯ?', icon: Users },
    { to: '/calculator', id: 'calculator', labelEn: 'Quote Calculator', labelKn: 'ದರ ಅಂದಾಜು ಕ್ಯಾಲ್ಕುಲೇಟರ್', icon: Calculator },
    { to: '/accessories', id: 'accessories', labelEn: 'Burners & Fittings', labelKn: 'ಬರ್ನರ್ & ಉಪಕರಣಗಳು', icon: UtensilsCrossed },
    { to: '/safety', id: 'safety', labelEn: 'Safety Protocols', labelKn: 'ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ', icon: ShieldAlert },
    { to: '/faq-rules', id: 'faq-rules', labelEn: 'Official FAQs & Rules', labelKn: 'ಪ್ರಶ್ನೋತ್ತರ & ನಿಯಮಗಳು', icon: HelpCircle },
    { to: '/contact', id: 'contact', labelEn: 'Agency Location', labelKn: 'ಏಜೆನ್ಸಿ ವಿಳಾಸ', icon: MapPin }
  ];

  const currentPath = location.pathname;

  const isLinkActive = (path: string) => {
    if (path === '/' && (currentPath === '/' || currentPath === '/home')) return true;
    if (path !== '/' && currentPath.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Corporate Micro Bar */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="flex items-center gap-1.5 text-amber-400 font-bold tracking-wide text-[11px]">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span>{lang === 'kn' ? 'ಶರಾಪುರಪಾಳ್ಯ, ನೆಲಮಂಗಲ - 562123' : 'Sharapurapalya, Nelamangala - 562123'}</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-300 text-[11px]">
              {lang === 'kn' ? `ಮಾಲೀಕರು: ${BUSINESS_INFO.proprietorKn}` : `Proprietor: ${BUSINESS_INFO.proprietor}`}
            </span>
            <span className="text-slate-600 hidden lg:inline">|</span>
            <span className="text-slate-300 text-[10px] hidden lg:inline font-mono">
              GSTIN: <strong className="text-white font-bold">{BUSINESS_INFO.gstin}</strong>
            </span>
            <span className="text-slate-600 hidden xl:inline">|</span>
            <span className="text-slate-300 text-[10px] hidden xl:inline font-mono">
              UDYAM: <strong className="text-white font-bold">{BUSINESS_INFO.udyam}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] flex-shrink-0">
            <a
              href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
              className="text-orange-400 hover:text-white font-bold tracking-wide transition-colors"
            >
              {lang === 'kn' ? 'ದರ ವಿಚಾರಣೆ:' : 'Rate Enquiry:'} +91 {BUSINESS_INFO.phoneRateEnquiry}
            </a>
            <span className="text-slate-600">|</span>
            <a
              href={`tel:${BUSINESS_INFO.phoneHelpline}`}
              className="text-white hover:text-orange-400 font-bold tracking-wide transition-colors"
            >
              24/7: +91 {BUSINESS_INFO.phoneHelpline}
            </a>
            <span className="text-slate-600 hidden lg:inline">|</span>
            <a
              href={`mailto:${BUSINESS_INFO.emailOfficial}`}
              className="text-slate-300 hover:text-white transition-colors hidden lg:inline"
            >
              {BUSINESS_INFO.emailOfficial}
            </a>
          </div>
        </div>
      </div>

      {/* Main Single-Row Corporate Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center shrink-0 focus:outline-none">
            <SandhyaLogo size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            {primaryNavLinks.map((link) => {
              const active = isLinkActive(link.to);
              const Icon = link.icon;

              const activeStyles =
                link.highlight === 'emerald'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : link.highlight === 'blue'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : link.highlight === 'amber'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-900 text-white shadow-xs';

              const inactiveIconColor =
                link.highlight === 'emerald'
                  ? 'text-emerald-600'
                  : link.highlight === 'blue'
                  ? 'text-blue-600'
                  : link.highlight === 'amber'
                  ? 'text-amber-600'
                  : 'text-slate-500';

              return (
                <Link
                  key={link.id}
                  to={link.to}
                  className={`px-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? activeStyles
                      : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-current' : inactiveIconColor}`} />
                  <span>{lang === 'kn' ? link.labelKn : link.labelEn}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                id="lang-btn-en"
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2 py-1 text-[11px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                id="lang-btn-kn"
                type="button"
                onClick={() => onLanguageChange('kn')}
                className={`px-2 py-1 text-[11px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer ${
                  lang === 'kn'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            {/* Primary CTA: Book Now (Zero Login) */}
            <Link
              to="/booking"
              className="bg-orange-600 hover:bg-orange-700 text-white px-3.5 py-2 rounded-lg font-extrabold text-xs uppercase tracking-wider shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Flame className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'kn' ? 'ಸಿಲಿಂಡರ್ ಬುಕ್ ಮಾಡಿ' : 'Book Now'}</span>
              <span className="sm:hidden">{lang === 'kn' ? 'ಬುಕ್' : 'Book'}</span>
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg lg:hidden border border-slate-200 cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer (No Login Clutter) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 shadow-2xl max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col gap-3">
            {/* Quick Contact Bar */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
                className="flex items-center justify-center gap-1.5 p-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold shadow-xs"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{lang === 'kn' ? 'ದರ: 7676398782' : 'Rate: 7676398782'}</span>
              </a>
              <a
                href={`https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 p-2.5 bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp: 8073407706</span>
              </a>
            </div>

            {/* Primary Mobile Booking & Tracking Actions */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/booking"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-600 text-white font-black text-xs uppercase tracking-wider flex flex-col items-start gap-1 shadow-md"
              >
                <Flame className="w-5 h-5 text-amber-200" />
                <span>{lang === 'kn' ? 'ಸಿಲಿಂಡರ್ ಬುಕಿಂಗ್' : 'Book Cylinder'}</span>
                <span className="text-[10px] text-orange-100 font-normal">
                  {lang === 'kn' ? 'ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲ' : 'Instant Order • No Login'}
                </span>
              </Link>

              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-wider flex flex-col items-start gap-1 shadow-md border border-slate-700"
              >
                <Truck className="w-5 h-5 text-amber-400" />
                <span>{lang === 'kn' ? 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್' : 'Track Order'}</span>
                <span className="text-[10px] text-amber-300 font-normal">
                  {lang === 'kn' ? 'ಲೈವ್ ಸ್ಟೇಟಸ್' : 'Live Status'}
                </span>
              </Link>
            </div>

            {/* Google Business Reviews Quick Link */}
            <a
              href={BUSINESS_INFO.socials.googleReviews}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-bold text-xs"
            >
              <span className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{lang === 'kn' ? 'ಗೂಗಲ್ ವಿಮರ್ಶೆ & ರೇಟಿಂಗ್ಸ್' : 'Google Business Reviews'}</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
            </a>

            {/* Navigation Pages */}
            <div className="space-y-1 pt-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2 mb-1">
                {lang === 'kn' ? 'ಪುಟಗಳು & ವಿಭಾಗಗಳು' : 'NAVIGATION'}
              </div>
              <div className="grid grid-cols-1 gap-1">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl border bg-white border-slate-200 text-slate-800 hover:bg-orange-50 hover:text-orange-700"
                >
                  <div className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-orange-600" />
                    <span>{lang === 'kn' ? 'ಮುಖ್ಯ ಪುಟ' : 'Home Page'}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>

                {sectionLinks.map((link) => {
                  const LinkIcon = link.icon;
                  return (
                    <Link
                      key={link.id}
                      to={link.to}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (
                          onSelectHomeSection &&
                          ['brands', 'services', 'customers', 'calculator', 'accessories', 'contact'].includes(link.id)
                        ) {
                          onSelectHomeSection(link.id as any);
                        }
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl border bg-white border-slate-200 text-slate-800 hover:bg-orange-50 hover:text-orange-700"
                    >
                      <div className="flex items-center gap-2">
                        <LinkIcon className="w-4 h-4 text-orange-600" />
                        <span>{lang === 'kn' ? link.labelKn : link.labelEn}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
