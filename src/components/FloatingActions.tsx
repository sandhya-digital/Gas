import React from 'react';
import { PhoneCall, MessageCircle, Flame, MessageSquareText } from 'lucide-react';
import { Language } from '../types';
import { BUSINESS_INFO } from '../data/content';

interface FloatingActionsProps {
  lang: Language;
  onOpenInquiryModal: () => void;
  chatOpen: boolean;
  onToggleChat: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  lang,
  onOpenInquiryModal,
  chatOpen,
  onToggleChat
}) => {
  return (
    <aside
      aria-label="Quick Actions"
      className={`fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 items-end gap-2 sm:gap-2.5 pointer-events-auto ${
        chatOpen ? 'hidden' : 'flex flex-row sm:flex-col'
      }`}
    >
      {/* Quick Rate Button (Desktop) */}
      <button
        id="floating-rate-pill-btn"
        type="button"
        onClick={onOpenInquiryModal}
        className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Flame className="w-3.5 h-3.5 text-orange-400" />
        <span>{lang === 'kn' ? 'ಇಂದಿನ ಗ್ಯಾಸ್ ದರ' : "Today's Rate"}</span>
      </button>

      {/* Bilingual Sales Assistant Chat Launcher */}
      <button
        id="floating-sales-chat-btn"
        type="button"
        onClick={onToggleChat}
        aria-expanded={chatOpen}
        aria-controls="sandhya-sales-chat-drawer"
        aria-label={lang === 'kn' ? 'ಸಂಧ್ಯಾ LPG ಸೇಲ್ಸ್ ಚಾಟ್ ತೆರೆಯಿರಿ' : 'Open Sandhya LPG Sales Assistant'}
        className="h-11 px-3 sm:h-11 sm:px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 shadow-lg transition-colors border border-orange-500/60 focus-visible:outline-2 focus-visible:outline-orange-500 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <MessageSquareText className="w-5 h-5 text-orange-400 shrink-0" />
        <span className="text-xs font-bold">
          {lang === 'kn' ? 'LPG ಸಹಾಯಕ' : 'Sales Chat'}
        </span>
      </button>

      {/* WhatsApp Button */}
      <a
        id="floating-whatsapp-btn"
        href={`https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}?text=${encodeURIComponent(
          lang === 'kn'
            ? 'ನಮಸ್ಕಾರ ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್, ನನಗೆ ಕಮರ್ಷಿಯಲ್ ಗ್ಯಾಸ್ ಸಿಲಿಂಡರ್ ಇಂದಿನ ದರ ಮತ್ತು ಡೆಲಿವರಿ ಮಾಹಿತಿ ಬೇಕಾಗಿದೆ.'
            : "Hello Sandhya Enterprises, Please share today's commercial LPG cylinder rate & booking details."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center shadow-lg transition-colors border border-emerald-600 shrink-0"
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
      </a>

      {/* Call Button - Rate Enquiry */}
      <a
        id="floating-call-btn"
        href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
        aria-label="Call Sandhya Enterprises Rate Enquiry"
        title={lang === 'kn' ? 'ಇಂದಿನ ದರಕ್ಕೆ ಕರೆ ಮಾಡಿ' : "Call for Today's Rate"}
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center shadow-lg transition-colors border border-orange-500 shrink-0"
      >
        <PhoneCall className="w-5 h-5" />
      </a>
    </aside>
  );
};
