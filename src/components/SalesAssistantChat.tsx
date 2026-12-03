import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  RotateCcw,
  CalendarCheck,
  Calculator,
  MessageCircle,
  Sparkles,
  AlertCircle,
  Flame
} from 'lucide-react';
import { Language } from '../types';
import { BUSINESS_INFO } from '../data/content';

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

interface SalesAssistantChatProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onNavigateBooking: () => void;
  onNavigateCalculator: () => void;
  onOpenInquiryModal: () => void;
}

const STARTER_PROMPTS: Record<Language, { label: string; prompt: string }[]> = {
  en: [
    {
      label: 'Go Gas vs Power Gas',
      prompt: 'Which is better for our commercial kitchen: Go Gas or Power Gas, and what sizes are available?'
    },
    {
      label: 'Hotel & Bakery Setup',
      prompt: 'We run a hotel and bakery. What cylinder capacity and manifold setup do you recommend?'
    },
    {
      label: 'Delivery & Bulk Areas',
      prompt: 'Which areas do you deliver to daily, and how do bulk orders for Tumkur or Sira work?'
    },
    {
      label: "Today's Rate & GST",
      prompt: "How do I get today's discounted commercial LPG price and GST billing details?"
    }
  ],
  kn: [
    {
      label: 'ಗೋ ಗ್ಯಾಸ್ vs ಪವರ್ ಗ್ಯಾಸ್',
      prompt: 'ನಮ್ಮ ಕಮರ್ಷಿಯಲ್ ಕಿಚನ್‌ಗೆ ಗೋ ಗ್ಯಾಸ್ ಅಥವಾ ಪವರ್ ಗ್ಯಾಸ್‌ನಲ್ಲಿ ಯಾವುದು ಉತ್ತಮ ಮತ್ತು ಯಾವ ಅಳತೆಗಳು ಲಭ್ಯವಿವೆ?'
    },
    {
      label: 'ಹೋಟೆಲ್ & ಬೇಕರಿ ಆಯ್ಕೆ',
      prompt: 'ನಮ್ಮ ಹೋಟೆಲ್ ಮತ್ತು ಬೇಕರಿಗೆ ಯಾವ ಸಿಲಿಂಡರ್ ಸಾಮರ್ಥ್ಯ ಮತ್ತು ಪೈಪ್‌ಲೈನ್ ವ್ಯವಸ್ಥೆ ಸೂಕ್ತವಾಗಿದೆ?'
    },
    {
      label: 'ಡೆಲಿವರಿ ಪ್ರದೇಶ & ಬಲ್ಕ್',
      prompt: 'ನೀವು ಪ್ರತಿದಿನ ಯಾವ ಪ್ರದೇಶಗಳಿಗೆ ಡೆಲಿವರಿ ಮಾಡುತ್ತೀರಿ ಮತ್ತು ತುಮಕೂರು / ಶಿರಾ ಬಲ್ಕ್ ಆರ್ಡರ್ ಹೇಗೆ?'
    },
    {
      label: 'ಇಂದಿನ ದರ & GST ಬಿಲ್',
      prompt: 'ಇಂದಿನ ವಾಣಿಜ್ಯ ಗ್ಯಾಸ್ ರಿಯಾಯಿತಿ ದರ ಮತ್ತು ಅಧಿಕೃತ ಜಿಎಸ್‌ಟಿ ಬಿಲ್ ವಿವರ ಹೇಗೆ ಪಡೆಯುವುದು?'
    }
  ]
};

function createWelcomeMessage(lang: Language): ChatTurn {
  return {
    id: `welcome-${lang}`,
    role: 'model',
    text:
      lang === 'kn'
        ? 'ನಮಸ್ಕಾರ! ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್ ವಾಣಿಜ್ಯ LPG ಮಾರಾಟ ಸಲಹೆಗಾರರಿಗೆ ಸ್ವಾಗತ. ಗೋ ಗ್ಯಾಸ್ (ಬೆಸ್ಟ್ ಸೆಲ್ಲರ್), ಪವರ್ ಗ್ಯಾಸ್ (ಹೈ-ಪ್ರೆಶರ್) ಹಾಗೂ ಭಾರತ್ ಗ್ಯಾಸ್ ಸಿಲಿಂಡರ್‌ಗಳು (12 KG - 33 KG LOT), ಪೈಪ್‌ಲೈನ್ ಅಥವಾ ಇಂದಿನ ರಿಯಾಯಿತಿ ದರದ ಬಗ್ಗೆ ಕೇಳಿ.'
        : 'Welcome to Sandhya Enterprises Commercial LPG Sales Advisory. Ask me about Go Gas (Recommended Best Seller), Power Gas (Popular High Pressure), or Bharat Gas cylinders (12 KG to 33 KG LOT), manifold pipelines, delivery routes, or today’s bulk commercial rates.',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 break-words">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={lineIdx} className="h-1" aria-hidden="true" />;
        }

        const isBullet = /^[-*•]\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;

        // Parse simple **bold** segments safely as React spans without raw HTML
        const parts = content.split(/(\*\*[^*]+\*\*)/g);
        const renderedParts = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={pIdx} className="font-bold text-slate-950">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        });

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1">
              <span className="text-orange-600 font-bold leading-5 shrink-0" aria-hidden="true">
                •
              </span>
              <span className="leading-relaxed">{renderedParts}</span>
            </div>
          );
        }

        return (
          <p key={lineIdx} className="leading-relaxed">
            {renderedParts}
          </p>
        );
      })}
    </div>
  );
}

export const SalesAssistantChat: React.FC<SalesAssistantChatProps> = ({
  isOpen,
  onClose,
  lang,
  onNavigateBooking,
  onNavigateCalculator,
  onOpenInquiryModal
}) => {
  const [messages, setMessages] = useState<ChatTurn[]>(() => [createWelcomeMessage(lang)]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const threadRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync greeting when user switches site language before starting conversation
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome-')) {
        return [createWelcomeMessage(lang)];
      }
      return prev;
    });
  }, [lang]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen && threadRef.current) {
      threadRef.current.scrollTo({
        top: threadRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading, isOpen]);

  // Focus composer when opening and close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const sendMessage = async (rawText: string, isRetry = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    let nextHistory = messages;
    if (!isRetry) {
      const userTurn: ChatTurn = {
        id: `usr-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      nextHistory = [...messages, userTurn];
      setMessages(nextHistory);
      setInput('');
    }

    setIsLoading(true);
    try {
      const chatUrl = `${import.meta.env.BASE_URL}api/chat`;
      const response = await fetch(chatUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: nextHistory.map((m) => ({
            role: m.role,
            text: m.text
          }))
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : lang === 'kn'
            ? 'ಸಹಾಯಕರನ್ನು ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Unable to get a response right now. Please try again.'
        );
      }

      const replyText = typeof data?.reply === 'string' ? data.reply.trim() : '';
      if (!replyText) {
        throw new Error(
          lang === 'kn'
            ? 'ಸಲಹೆಗಾರರಿಂದ ಉತ್ತರ ಲಭ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Received an empty response. Please try asking again.'
        );
      }

      const modelTurn: ChatTurn = {
        id: `mdl-${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, modelTurn]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage(lang)]);
    setInput('');
    setErrorMsg(null);
    setLastFailedPrompt(null);
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  // Build contextual WhatsApp message using latest customer query if present
  const latestUserQuestion = [...messages].reverse().find((m) => m.role === 'user')?.text;
  const whatsappText = latestUserQuestion
    ? lang === 'kn'
      ? `ನಮಸ್ಕಾರ ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್, ನನ್ನ ವಾಣಿಜ್ಯ LPG ವಿಚಾರಣೆ: "${latestUserQuestion}". ದಯವಿಟ್ಟು ಇಂದಿನ ದರ ಮತ್ತು ಡೆಲಿವರಿ ವಿವರ ತಿಳಿಸಿ.`
      : `Hello Sandhya Enterprises, following up on my commercial LPG inquiry: "${latestUserQuestion}". Please share today's rate and delivery details.`
    : lang === 'kn'
    ? 'ನಮಸ್ಕಾರ ಸಂಧ್ಯಾ ಎಂಟರ್‌ಪ್ರೈಸಸ್, ನನಗೆ ಗೋ ಗ್ಯಾಸ್ / ಪವರ್ ಗ್ಯಾಸ್ ವಾಣಿಜ್ಯ ಸಿಲಿಂಡರ್ ದರ ಮತ್ತು ಬುಕಿಂಗ್ ವಿವರ ಬೇಕಾಗಿದೆ.'
    : 'Hello Sandhya Enterprises, please share commercial LPG pricing and booking details for Go Gas / Power Gas.';
  const whatsappHref = `https://wa.me/91${BUSINESS_INFO.phoneWhatsApp}?text=${encodeURIComponent(whatsappText)}`;

  const showStarterPrompts = messages.length <= 1 && !isLoading;

  return (
    <section
      id="sandhya-sales-chat-drawer"
      role="dialog"
      aria-label={lang === 'kn' ? 'ಸಂಧ್ಯಾ ವಾಣಿಜ್ಯ LPG ಮಾರಾಟ ಸಹಾಯಕ' : 'Sandhya Commercial LPG Sales Assistant'}
      aria-hidden={!isOpen}
      className={`fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-4 sm:bottom-4 z-50 w-auto sm:w-[400px] max-h-[82vh] sm:max-h-[600px] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden transition-all duration-200 ease-out origin-bottom-right ${
        isOpen
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-3 scale-95 pointer-events-none'
      }`}
    >
      {/* Header */}
      <header className="px-4 py-3.5 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-orange-600 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white truncate">
              {lang === 'kn' ? 'ಸಂಧ್ಯಾ LPG ಸೇಲ್ಸ್ ಅಸಿಸ್ಟೆಂಟ್' : 'Sandhya LPG Sales Advisor'}
            </h2>
            <p className="text-xs text-slate-300 truncate">
              {lang === 'kn'
                ? 'Go Gas · Power Gas · Bharat Gas'
                : 'Commercial Leads · English / ಕನ್ನಡ'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            title={lang === 'kn' ? 'ಹೊಸ ಚಾಟ್' : 'New Chat'}
            aria-label={lang === 'kn' ? 'ಹೊಸ ಚಾಟ್ ಆರಂಭಿಸಿ' : 'Reset conversation'}
            className="w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-orange-500 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title={lang === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close'}
            aria-label={lang === 'kn' ? 'ಚಾಟ್ ಮುಚ್ಚಿ' : 'Close chat'}
            className="w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-orange-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Multi-Turn Message Thread */}
      <div
        ref={threadRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50 min-h-[260px]"
      >
        {messages.map((turn) => {
          const isUser = turn.role === 'user';
          return (
            <div
              key={turn.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm ${
                  isUser
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-800 border border-slate-200'
                }`}
              >
                {isUser ? (
                  <p className="leading-relaxed whitespace-pre-wrap break-words">{turn.text}</p>
                ) : (
                  renderFormattedText(turn.text)
                )}
              </div>
              <span className="mt-1 px-1 text-[11px] text-slate-500 tabular-nums">
                {isUser ? (lang === 'kn' ? 'ನೀವು' : 'You') : 'Sandhya Advisor'} · {turn.timestamp}
              </span>
            </div>
          );
        })}

        {/* One-Tap Commercial Starter Prompts */}
        {showStarterPrompts && (
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span>{lang === 'kn' ? 'ತ್ವರಿತ ವಾಣಿಜ್ಯ ಪ್ರಶ್ನೆಗಳು' : 'Quick Commercial Questions'}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STARTER_PROMPTS[lang].map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(item.prompt)}
                  className="text-left px-3 py-2.5 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-xs font-semibold text-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-orange-600 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex items-start">
            <div className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-600">
              {lang === 'kn' ? 'ಸಲಹೆ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...' : 'Preparing commercial recommendation...'}
            </div>
          </div>
        )}

        {/* Recoverable Error Banner */}
        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">{errorMsg}</p>
            </div>
            {lastFailedPrompt && (
              <button
                type="button"
                onClick={() => sendMessage(lastFailedPrompt, true)}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {lang === 'kn' ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Retry'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Conversion Actions Bar */}
      <div className="px-3 py-2 bg-white border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigateBooking();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-orange-600 cursor-pointer"
        >
          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{lang === 'kn' ? 'ಬುಕ್ ಮಾಡಿ' : 'Book Cylinder'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenInquiryModal();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-slate-700 cursor-pointer"
        >
          <Calculator className="w-3.5 h-3.5 shrink-0 text-blue-600" />
          <span>{lang === 'kn' ? 'ದರ ಪಡೆಯಿರಿ' : 'Get Quote'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onNavigateCalculator();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-slate-700 cursor-pointer"
        >
          <span>{lang === 'kn' ? 'ಕ್ಯಾಲ್ಕುಲೇಟರ್' : 'Calculator'}</span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-700"
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{lang === 'kn' ? 'ವಾಟ್ಸಾಪ್' : 'WhatsApp'}</span>
        </a>
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 bg-white border-t border-slate-200 flex items-end gap-2 shrink-0"
      >
        <textarea
          ref={inputRef}
          rows={1}
          value={input}
          maxLength={1000}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder={
            lang === 'kn'
              ? 'ಗ್ಯಾಸ್ ಸಿಲಿಂಡರ್, ದರ ಅಥವಾ ಡೆಲಿವರಿ ಬಗ್ಗೆ ಕೇಳಿ...'
              : 'Ask about Go Gas, Power Gas, sizes, or rates...'
          }
          aria-label={lang === 'kn' ? 'ಸಂದೇಶ ಬರೆಯಿರಿ' : 'Ask a commercial LPG question'}
          className="flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-orange-500 focus:outline-none min-h-[44px] max-h-28"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          aria-label={lang === 'kn' ? 'ಕಳುಹಿಸಿ' : 'Send message'}
          className="w-11 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-orange-600 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
};
