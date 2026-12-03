import React from 'react';
import { Star, ExternalLink, MapPin, ShieldCheck, MessageSquarePlus, Youtube, MessageCircle, Globe } from 'lucide-react';
import { BUSINESS_INFO } from '../data/content';

interface GoogleReviewsSpotlightProps {
  lang: 'en' | 'kn';
}

export const GoogleReviewsSpotlight: React.FC<GoogleReviewsSpotlightProps> = ({ lang }) => {
  const isKn = lang === 'kn';

  return (
    <section
      id="google-business"
      className="py-14 md:py-20 bg-slate-50 border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Corporate Google Business Growth Card */}
            <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-amber-600 mb-3">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>
                    {isKn
                      ? 'ಪರಿಶೀಲಿಸಿದ ಗೂಗಲ್ ಬಿಸಿನೆಸ್ ಪ್ರೊಫೈಲ್'
                      : 'Verified Google Business & Customer Feedback'}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
                  {isKn
                    ? 'ನೆಲಮಂಗಲದ ವಾಣಿಜ್ಯ ಗ್ರಾಹಕರಿಂದ ನಂಬಿಕಸ್ಥ ಗ್ಯಾಸ್ ಪೂರೈಕೆದಾರರು'
                    : 'Trusted Commercial LPG Partner on Google Business'}
                </h2>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  {isKn
                    ? 'ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್ (ಸ್ಥಾಪನೆ 2010) ನೆಲಮಂಗಲ, ಪೀಣ್ಯ, ದಾಬಸ್‌ಪೇಟೆ ಮತ್ತು ತುಮಕೂರು ರಸ್ತೆಯಾದ್ಯಂತ ವ್ಯಾಪಾರಗಳಿಗೆ Go Gas, Power Gas ಮತ್ತು Bharat Gas ಸಿಲಿಂಡರ್‌ಗಳನ್ನು ಪೂರೈಸುತ್ತಿದೆ. ನಮ್ಮ ಗ್ರಾಹಕರ ನೈಜ ಅನುಭವಗಳನ್ನು ಗೂಗಲ್‌ನಲ್ಲಿ ಓದಿ ಅಥವಾ ನಿಮ್ಮ ವಿಮರ್ಶೆಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.'
                    : 'Serving hotels, bakeries, hostels, and factories across Nelamangala, Peenya, Dobbaspet, and Tumkur Road since 2010. Read genuine customer reviews on our official Google Business listing or share your feedback with us.'}
                </p>

                {/* Primary Google Business & Reviews CTAs */}
                <div className="flex flex-col sm:flex-row gap-3.5 mb-8">
                  <a
                    href={BUSINESS_INFO.socials.googleReviews}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition-colors shadow-sm"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    <span>
                      {isKn
                        ? 'ಗೂಗಲ್ ವಿಮರ್ಶೆ ಓದಿ / ಬರೆಯಿರಿ'
                        : 'Read & Write Google Reviews'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={BUSINESS_INFO.socials.google}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span>
                      {isKn
                        ? 'ಗೂಗಲ್ ಬಿಸಿನೆಸ್ ಪ್ರೊಫೈಲ್ ನೋಡಿ'
                        : 'View Google Business Profile'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                </div>
              </div>

              {/* Verified Official Business Channels Row */}
              <div className="pt-6 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  {isKn ? 'ಅಧಿಕೃತ ವ್ಯಾಪಾರ ಸಂಪರ್ಕ ಚಾನಲ್‌ಗಳು' : 'Official Verified Channels'}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={BUSINESS_INFO.socials.whatsappBusiness}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Business</span>
                  </a>
                  <a
                    href={BUSINESS_INFO.socials.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                    <span>YouTube</span>
                  </a>
                  <a
                    href={BUSINESS_INFO.socials.linktree}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Official Link Hub</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Truthful Corporate Registry Details */}
            <div className="lg:col-span-5 bg-slate-900 text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800">
              <div>
                <div className="flex items-center gap-2.5 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isKn ? 'ಅಧಿಕೃತ ವ್ಯವಹಾರ ದಾಖಲೆಗಳು' : 'Verified Corporate Identity'}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-white mb-6">
                  {BUSINESS_INFO.name}
                </h3>

                <dl className="space-y-4 text-sm">
                  <div className="flex justify-between gap-4 pb-3 border-b border-slate-800">
                    <dt className="text-slate-400">{isKn ? 'ಮಾಲೀಕರು' : 'Proprietor'}</dt>
                    <dd className="font-bold text-white text-right">
                      {isKn ? `${BUSINESS_INFO.proprietorKn} (${BUSINESS_INFO.proprietor})` : BUSINESS_INFO.proprietor}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 pb-3 border-b border-slate-800">
                    <dt className="text-slate-400">{isKn ? 'ಸ್ಥಾಪನೆ' : 'Established'}</dt>
                    <dd className="font-bold text-amber-400 text-right">{BUSINESS_INFO.established}</dd>
                  </div>
                  <div className="flex justify-between gap-4 pb-3 border-b border-slate-800">
                    <dt className="text-slate-400">GSTIN</dt>
                    <dd className="font-mono font-bold text-slate-200 text-right">{BUSINESS_INFO.gstin}</dd>
                  </div>
                  <div className="flex justify-between gap-4 pb-3 border-b border-slate-800">
                    <dt className="text-slate-400">UDYAM MSME</dt>
                    <dd className="font-mono font-bold text-slate-200 text-right">{BUSINESS_INFO.udyam}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-400">{isKn ? 'ವಿಳಾಸ' : 'Base Location'}</dt>
                    <dd className="font-semibold text-slate-200 text-right">
                      Sharapurapalya, Nelamangala - 562123
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-800 text-xs text-slate-400 leading-relaxed">
                {isKn
                  ? 'ನಿಮ್ಮ ಪ್ರತಿಯೊಂದು ವ್ಯಾಪಾರ ಬುಕಿಂಗ್‌ಗೆ 100% GST ಇನ್‌ವಾಯ್ಸ್ ಮತ್ತು ಪಾರದರ್ಶಕ ತೂಕದ ಖಾತರಿ ನೀಡಲಾಗುತ್ತದೆ.'
                  : '100% GST compliant tax invoices, transparent commercial pricing, and verified cylinder weights on every delivery.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
