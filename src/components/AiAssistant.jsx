import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  X,
  MessageCircle,
  Send,
  Settings,
  MapPin,
  ArrowRight
} from 'lucide-react';
import { PACKAGES } from '../constants/packages';
import { formatPrice } from '../services/travelApis';

const QUICK_PROMPTS = [
  'Best luxury escape?',
  'Budget trips under $1,500',
  'Show map of Kyoto',
  'Best season for Ladakh?'
];

function buildLocalTravelReply(queryText, currency, rates) {
  const q = queryText.toLowerCase();

  const matchedPkg = PACKAGES.find(
    (p) =>
      q.includes(p.country.toLowerCase()) ||
      q.includes(p.title.toLowerCase()) ||
      p.location
        .toLowerCase()
        .split(/[,&]/)
        .some((part) => part.trim().length > 2 && q.includes(part.trim()))
  );

  if (matchedPkg) {
    return {
      text: `${matchedPkg.title} (${matchedPkg.location}) is a ${matchedPkg.days}-day ${matchedPkg.type.toLowerCase()} tour starting at ${formatPrice(matchedPkg.price, currency, rates)} per guest.\n\nBest time to visit: ${matchedPkg.bestTime}. Highlights include ${matchedPkg.highlights[0]} and ${matchedPkg.highlights[1]}.`,
      suggestedPkg: matchedPkg,
      openMap: q.includes('map') || q.includes('location') || q.includes('where')
    };
  }

  if (q.includes('budget') || q.includes('cheap') || q.includes('under')) {
    const affordable = [...PACKAGES].sort((a, b) => a.price - b.price).slice(0, 3);
    const lines = affordable
      .map((p) => `• ${p.title} (${p.location}) — ${formatPrice(p.price, currency, rates)} / ${p.days} days`)
      .join('\n');
    return {
      text: `Top value packages right now:\n${lines}\n\nOpen the Budget tab to calculate flights, hotels, and dining in ${currency}!`,
      suggestedPkg: affordable[0]
    };
  }

  if (q.includes('luxury') || q.includes('honeymoon') || q.includes('romantic')) {
    const lux = PACKAGES.filter((p) => p.type === 'Luxury' || p.type === 'Leisure').slice(0, 3);
    const lines = lux
      .map((p) => `• ${p.title} (${p.location}) — ${formatPrice(p.price, currency, rates)}`)
      .join('\n');
    return {
      text: `Travelers love these luxury & leisure routes:\n${lines}`,
      suggestedPkg: lux[0]
    };
  }

  if (q.includes('adventure') || q.includes('trek') || q.includes('mountain')) {
    const adv = PACKAGES.filter((p) => p.type === 'Adventure').slice(0, 3);
    const lines = adv
      .map((p) => `• ${p.title} (${p.location}) — ${p.days} days from ${formatPrice(p.price, currency, rates)}`)
      .join('\n');
    return {
      text: `Top adventure itineraries:\n${lines}`,
      suggestedPkg: adv[0]
    };
  }

  if (q.includes('pack') || q.includes('checklist') || q.includes('visa')) {
    return {
      text: `Travel essentials checklist:\n• Passport (6+ months validity) & digital backup\n• Universal travel adapter & power bank\n• Weather-appropriate layers (check live 5-day forecast in any destination)\n• Offline maps & travel protection`
    };
  }

  return {
    text: `I can help compare our ${PACKAGES.length} curated tours, check prices in ${currency}, recommend trips by season or budget, or open any destination's live map. You can also search any city on Earth in the World Search tab!`
  };
}

function AiAssistant({ currency, rates, onViewDetails, onViewMap }) {
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customKey, setCustomKey] = useState(() => {
    try {
      return localStorage.getItem('gt_api_key') || '';
    } catch {
      return '';
    }
  });
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Welcome to GlobalTour! Ask me about destinations, budgets, seasons, or say "Show map of Kyoto".'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const envApiKey = import.meta.env?.VITE_GOOGLE_API_KEY;
  const effectiveKey = customKey.trim() || envApiKey;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const saveKey = (val) => {
    setCustomKey(val);
    try {
      if (val.trim()) {
        localStorage.setItem('gt_api_key', val.trim());
      } else {
        localStorage.removeItem('gt_api_key');
      }
    } catch {
    }
  };

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    const localResult = buildLocalTravelReply(text, currency, rates);
    if (localResult.openMap && localResult.suggestedPkg) {
      onViewMap(localResult.suggestedPkg);
    }

    if (!effectiveKey) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: localResult.text,
            suggestedPkg: localResult.suggestedPkg
          }
        ]);
        setLoading(false);
      }, 240);
      return;
    }

    try {
      const systemPrompt = `You are Travel Concierge for GlobalTour.
Answer clearly and concisely about travel planning, routes, visas, weather, budgets, and culture.
Display currency is ${currency}.
Curated packages:
${PACKAGES.map((p) => `- ${p.title} (${p.location}, ${p.days} days, $${p.price} USD, best time: ${p.bestTime})`).join('\n')}`;

      const res = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': effectiveKey
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
          })
        }
      );

      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      const aiText =
        data.candidates?.[0]?.content?.parts?.[0]?.text || localResult.text;

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: aiText,
          suggestedPkg: localResult.suggestedPkg
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: localResult.text,
          suggestedPkg: localResult.suggestedPkg
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[200] flex flex-col items-end gap-3">
      {open && (
        <div className="bg-white w-[calc(100vw-2.5rem)] sm:w-[390px] h-[510px] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
          <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 p-4 sm:p-5 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-2 rounded-xl">
                <Compass size={18} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold tracking-tight leading-none">
                  Travel Concierge
                </h3>
                <span className="text-[10px] text-blue-200 font-semibold">
                  {effectiveKey ? 'Live Assistant Connected' : 'Smart Travel Guide'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                title="Concierge API Settings"
                className="hover:bg-white/15 p-1.5 rounded-lg"
              >
                <Settings size={16} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close travel concierge"
                className="hover:bg-white/15 p-1.5 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {showSettings && (
            <div className="p-3.5 bg-slate-50 border-b border-slate-200 space-y-1.5">
              <label className="block text-[10px] font-bold uppercase text-slate-500">
                Optional API Key (saved locally in browser)
              </label>
              <input
                type="password"
                value={customKey}
                onChange={(e) => saveKey(e.target.value)}
                placeholder="Enter key or leave blank for built-in guide"
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-sm ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none font-semibold'
                      : 'bg-white text-slate-800 rounded-tl-none border border-slate-200'
                  }`}
                >
                  {m.text}
                </div>

                {m.suggestedPkg && (
                  <div className="mt-1.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetails(m.suggestedPkg)}
                      className="text-[11px] font-bold bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 px-3 py-1 rounded-full inline-flex items-center gap-1"
                    >
                      View {m.suggestedPkg.title} <ArrowRight size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewMap(m.suggestedPkg)}
                      className="text-[11px] font-bold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-3 py-1 rounded-full inline-flex items-center gap-1"
                    >
                      <MapPin size={11} /> Map
                    </button>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-200 flex gap-1.5">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-200 flex gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="text-[10px] font-bold whitespace-nowrap bg-slate-100 hover:bg-blue-50 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-full"
              >
                {qp}
              </button>
            ))}
          </div>

          <div className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder="Ask about destinations, budgets, maps..."
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium outline-none focus:border-blue-600 text-slate-900 placeholder:text-slate-400"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle Travel Concierge"
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-xl border transition-transform hover:scale-105 active:scale-95 ${
          open
            ? 'bg-slate-900 border-slate-700 text-white'
            : 'bg-gradient-to-br from-blue-600 to-indigo-600 border-blue-500 text-white shadow-blue-900/30'
        }`}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}

export default AiAssistant;
