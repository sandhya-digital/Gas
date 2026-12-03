import React from 'react';
import { Flame, PhoneCall, MessageCircle, Headphones, Sparkles, ShieldAlert } from 'lucide-react';
import { Language } from '../types';
import { RATE_NOTICE, BUSINESS_INFO } from '../data/content';

interface RateAlertBannerProps {
  lang: Language;
  onOpenInquiryModal?: () => void;
}

export const RateAlertBanner: React.FC<RateAlertBannerProps> = ({
  lang,
  onOpenInquiryModal
}) => {
  const content = RATE_NOTICE[lang];

  return (
    <aside
      aria-label="Commercial LPG Pricing Notice"
      className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-zinc-950 text-white border-b border-orange-500/30 shadow-md"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 relative">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 sm:gap-4">
          {/* Notice Brief */}
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-sm ring-1 ring-orange-400/30 flex-shrink-0 mt-0.5">
              <Flame className="w-4 h-4 text-amber-100" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2 py-0.5 rounded-md">
                  <ShieldAlert className="w-3 h-3 text-orange-400" />
                  {content.badge}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold tracking-wide uppercase">
                  {lang === 'kn' ? 'ದೈನಂದಿನ ಪರಿಷ್ಕರಣೆ' : 'Daily Commercial Revision'}
                </span>
              </div>

              <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-tight">
                {content.title}
              </h2>

              <p className="text-[11px] sm:text-xs text-slate-300 font-medium leading-snug mt-0.5">
                {content.subtitle} —{' '}
                <span className="text-orange-300 font-semibold">
                  {lang === 'kn'
                    ? 'ಇಂದಿನ ರಿಯಾಯಿತಿ ದರ ಮತ್ತು ಡೆಲಿವರಿಗಾಗಿ ಸಂಪರ್ಕಿಸಿ'
                    : 'Tap below for instant rate confirmation & doorstep dispatch'}
                </span>
              </p>
            </div>
          </div>

          {/* Direct Action Buttons */}
          <div className="flex items-center gap-2 w-full lg:w-auto flex-wrap sm:flex-nowrap flex-shrink-0 pt-1 lg:pt-0">
            <a
              id="smart-rate-call-btn"
              href={`tel:${BUSINESS_INFO.phoneRateEnquiry}`}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all whitespace-nowrap min-h-[40px]"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{content.actionCall}</span>
            </a>

            <a
              id="smart-rate-whatsapp-btn"
              href={`https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}?text=${encodeURIComponent(
                lang === 'kn'
                  ? 'ನಮಸ್ಕಾರ ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್, ಇಂದಿನ ಕಮರ್ಷಿಯಲ್ ಎಲ್‌ಪಿಜಿ ಸಿಲಿಂಡರ್ ರಿಯಾಯಿತಿ ದರ ಮತ್ತು ಡೆಲಿವರಿ ಮಾಹಿತಿ ತಿಳಿಸಿ.'
                  : "Hello Sandhya Enterprises, Please share today's discounted commercial LPG cylinder rate and delivery schedule."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all whitespace-nowrap min-h-[40px]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{content.actionWhatsApp}</span>
            </a>

            <a
              id="smart-rate-helpline-btn"
              href={`tel:${BUSINESS_INFO.phoneHelpline}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all whitespace-nowrap min-h-[40px]"
            >
              <Headphones className="w-3.5 h-3.5 text-orange-400" />
              <span>{content.actionHelpline}</span>
            </a>

            {onOpenInquiryModal && (
              <button
                id="smart-rate-modal-btn"
                type="button"
                onClick={onOpenInquiryModal}
                className="hidden xl:inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white font-bold text-xs uppercase tracking-wider border border-white/15 transition-all whitespace-nowrap min-h-[40px] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{lang === 'kn' ? 'ದರ ಕೇಳಿ' : 'Ask Rate'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
