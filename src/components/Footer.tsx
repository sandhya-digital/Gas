import React from 'react';
import {
  Flame,
  PhoneCall,
  MessageCircle,
  MapPin,
  Mail,
  ShieldAlert,
  Globe,
  Instagram,
  Facebook,
  Youtube,
  Truck,
  Calculator,
  Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Language } from '../types';
import { BUSINESS_INFO } from '../data/content';
import { SandhyaLogo } from './SandhyaLogo';

interface FooterProps {
  lang: Language;
  onOpenInquiryModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, onOpenInquiryModal }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-800/80">
          {/* Col 1: Brand & Official Corporate Identity */}
          <div className="lg:col-span-4 space-y-3.5">
            <Link to="/" className="inline-block">
              <SandhyaLogo size="lg" inverted={true} />
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'kn'
                ? 'ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್ (ಸ್ಥಾಪನೆ 2010) - ನೆಲಮಂಗಲ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಹೋಟೆಲ್, ಕ್ಯಾಟರಿಂಗ್, ಮತ್ತು ಕೈಗಾರಿಕೆಗಳಿಗೆ ಅಧಿಕೃತ ವಾಣಿಜ್ಯ ಎಲ್‌ಪಿಜಿ ಸಿಲಿಂಡರ್ ವಿತರಕರು.'
                : 'Sandhya Enterprises (Estd. 2010) - Authorized Commercial LPG Gas Cylinders & Manifold Pipeline Solutions in Nelamangala (562123). Verified net weight & prompt fleet delivery.'}
            </p>

            {/* Official Registrations */}
            <div className="space-y-1.5 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">GSTIN:</span>
                <span className="text-white font-mono font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  {BUSINESS_INFO.gstin}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">UDYAM:</span>
                <span className="text-white font-mono font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  {BUSINESS_INFO.udyam}
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links (Zero Login) */}
          <div className="lg:col-span-3 space-y-2.5">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              {lang === 'kn' ? 'ತ್ವರಿತ ಪುಟಗಳು' : 'QUICK NAVIGATION'}
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>•</span>
                  <span>{lang === 'kn' ? 'ಮುಖ್ಯ ಪುಟ' : 'Home Page'}</span>
                </Link>
              </li>
              <li>
                <Link to="/go-gas" className="hover:text-emerald-300 text-emerald-400 font-bold transition-colors flex items-center gap-1.5">
                  <span>•</span>
                  <span>{lang === 'kn' ? 'Go Gas (ಶಿಫಾರಸು)' : 'Go Gas Commercial'}</span>
                </Link>
              </li>
              <li>
                <Link to="/power-gas" className="hover:text-blue-300 text-blue-400 font-bold transition-colors flex items-center gap-1.5">
                  <span>•</span>
                  <span>{lang === 'kn' ? 'Power Gas (ಜನಪ್ರಿಯ)' : 'Power Gas Commercial'}</span>
                </Link>
              </li>
              <li>
                <Link to="/booking" className="hover:text-amber-400 text-orange-400 font-bold transition-colors flex items-center gap-1.5">
                  <Flame className="w-3 h-3 text-orange-500" />
                  <span>{lang === 'kn' ? 'ಸಿಲಿಂಡರ್ ಬುಕಿಂಗ್ (No Login)' : 'Book Cylinder Online'}</span>
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-amber-400 text-amber-300 font-bold transition-colors flex items-center gap-1.5">
                  <Truck className="w-3 h-3 text-amber-400" />
                  <span>{lang === 'kn' ? 'ಲೈವ್ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್' : 'Track My Order'}</span>
                </Link>
              </li>
              <li>
                <Link to="/calculator" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Calculator className="w-3 h-3 text-slate-400" />
                  <span>{lang === 'kn' ? 'ದರ ಅಂದಾಜು ಕ್ಯಾಲ್ಕುಲೇಟರ್' : 'Quote Calculator'}</span>
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>•</span>
                  <span>{lang === 'kn' ? 'ಸೇವೆಗಳು & ಪೈಪ್‌ಲೈನ್' : 'Pipeline & Services'}</span>
                </Link>
              </li>
              <li>
                <Link to="/faq-rules" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>•</span>
                  <span>{lang === 'kn' ? 'ಅಧಿಕೃತ ಪ್ರಶ್ನೋತ್ತರ (FAQ)' : 'Official FAQs & Rules'}</span>
                </Link>
              </li>
              <li>
                <Link to="/safety" className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ShieldAlert className="w-3 h-3 text-red-500" />
                  <span>{lang === 'kn' ? 'ತುರ್ತು ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ' : 'Safety Protocols'}</span>
                </Link>
              </li>
              <li>
                <a
                  href={BUSINESS_INFO.socials.googleReviews}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 text-amber-400 font-bold transition-colors flex items-center gap-1.5"
                >
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{lang === 'kn' ? 'ಗೂಗಲ್ ವಿಮರ್ಶೆ ಬರೆಯಿರಿ' : 'Google Business Reviews'}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Brands & Variants */}
          <div className="lg:col-span-2 space-y-2.5">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white">
              {lang === 'kn' ? 'ಬ್ರ್ಯಾಂಡ್‌ಗಳು & ಅಳತೆಗಳು' : 'BRANDS & CAPACITIES'}
            </h4>
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                <span><strong className="text-white">Go Gas</strong>: 12kg, 15kg, 17kg, 19.2kg & 33kg LOT</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                <span><strong className="text-white">Power Gas</strong>: 12kg, 15kg, 17kg, 19.2kg & 33kg LOT</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0"></span>
                <span><strong className="text-white">Bharat Gas</strong>: 19.2kg & 33kg LOT</span>
              </div>
              <div className="pt-1.5 text-slate-400 text-[11px] leading-relaxed">
                <strong className="text-orange-400">Service Area:</strong> Nelamangala (562123), Dobbaspet, Tumkur Road, Bengaluru Rural.
              </div>
              <button
                type="button"
                onClick={onOpenInquiryModal}
                className="mt-1 inline-block text-xs font-bold text-amber-400 hover:text-amber-300 underline underline-offset-2 cursor-pointer"
              >
                {lang === 'kn' ? 'ಇಂದಿನ ದರ ವಿಚಾರಿಸಿ →' : "Request Today's Quote →"}
              </button>
            </div>
          </div>

          {/* Col 4: Contact Matrix */}
          <div className="lg:col-span-3 space-y-2.5">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white">
              {lang === 'kn' ? 'ಸಂಪರ್ಕ & ವಿಳಾಸ' : 'CONTACT DESK'}
            </h4>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-500 flex-shrink-0 mt-0.5" />
                <span className="leading-snug">{BUSINESS_INFO.address.fullAddressEn}</span>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                  <span className="text-[10px] text-slate-400 font-bold uppercase">
                    {lang === 'kn' ? 'ದರ ವಿಚಾರಣೆ:' : 'Rate Enquiry:'}
                  </span>
                  <a href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`} className="text-white hover:text-orange-400 font-bold ml-auto font-mono">
                    +91 {BUSINESS_INFO.phoneRateEnquiry}
                  </a>
                </div>
                <div className="flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span className="text-[10px] text-slate-400 font-bold uppercase">
                    WhatsApp:
                  </span>
                  <a
                    href={`https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-emerald-400 font-bold ml-auto font-mono"
                  >
                    +91 {BUSINESS_INFO.phoneWhatsApp}
                  </a>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                  <span className="text-[10px] text-slate-400 font-bold uppercase">
                    {lang === 'kn' ? 'ಸಹಾಯವಾಣಿ:' : 'Helpline:'}
                  </span>
                  <a href={`tel:${BUSINESS_INFO.phoneHelpline}`} className="text-white hover:text-red-400 font-bold ml-auto font-mono">
                    +91 {BUSINESS_INFO.phoneHelpline}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                <a href={`mailto:${BUSINESS_INFO.emailOfficial}`} className="text-slate-300 hover:text-white break-all text-[11px]">
                  {BUSINESS_INFO.emailOfficial}
                </a>
              </div>
              <div className="flex items-start gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-400 flex-shrink-0 mt-0.5" />
                <a href={`mailto:${BUSINESS_INFO.emailYahoo}`} className="text-slate-300 hover:text-white break-all text-[11px]">
                  {BUSINESS_INFO.emailYahoo}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Verified External Profiles */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-0.5 text-center sm:text-left">
            <div>
              © {new Date().getFullYear()} {BUSINESS_INFO.name}. All Rights Reserved.
            </div>
            <div className="text-[11px] text-slate-400">
              <span className="text-amber-400 font-semibold">
                {lang === 'kn' ? `ಮಾಲೀಕರು: ${BUSINESS_INFO.proprietorKn}` : `Proprietor: ${BUSINESS_INFO.proprietor}`}
              </span>
              {' • '}
              <span>GSTIN: <strong className="text-slate-300 font-mono">{BUSINESS_INFO.gstin}</strong></span>
              {' • '}
              <span>UDYAM: <strong className="text-slate-300 font-mono">{BUSINESS_INFO.udyam}</strong></span>
            </div>
          </div>

          {/* Verified External Links */}
          <div className="flex items-center gap-2.5 flex-wrap justify-center">
            <a
              href={BUSINESS_INFO.socials.googleReviews}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 hover:text-amber-300 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="Google Business Reviews"
              title="Read & Write Google Reviews"
            >
              <Star className="w-4 h-4 fill-amber-400" />
            </a>
            <a
              href={BUSINESS_INFO.socials.google}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-orange-400 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="Google Business Profile"
              title="Google Business Profile"
            >
              <MapPin className="w-4 h-4" />
            </a>
            <a
              href={BUSINESS_INFO.socials.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-red-500 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="YouTube Channel"
              title="YouTube (@sandhyaenterprisesgas)"
            >
              <Youtube className="w-4 h-4" />
            </a>
            <a
              href={BUSINESS_INFO.socials.whatsappBusiness}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-emerald-400 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="WhatsApp Business"
              title="WhatsApp Business"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              href={BUSINESS_INFO.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-pink-400 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="Instagram"
              title="Instagram (@sandhya___enterprises)"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={BUSINESS_INFO.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-blue-400 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="Facebook"
              title="Facebook"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href={BUSINESS_INFO.socials.indiamart}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-teal-400 transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800"
              aria-label="IndiaMART"
              title="IndiaMART Profile"
            >
              <Globe className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
