import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Calendar,
  Users,
  ShieldCheck,
  Car,
  Info,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { formatPrice } from '../services/travelApis';

const ROOM_TIERS = [
  { id: 'standard', label: 'Comfort 4-Star', multiplier: 1, desc: 'Curated boutique hotels' },
  { id: 'deluxe', label: 'Deluxe Panorama', multiplier: 1.25, desc: 'Upgraded view rooms + late checkout' },
  { id: 'luxury', label: 'Signature Luxury', multiplier: 1.55, desc: '5-Star suites & VIP concierge' }
];

function BookingModal({ pkg, user, currency, rates, onClose, onConfirmBooking }) {
  const defaultDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  }, []);

  const [travelDate, setTravelDate] = useState(defaultDate);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomTier, setRoomTier] = useState('standard');
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [includeTransfers, setIncludeTransfers] = useState(true);
  const [fullName, setFullName] = useState(
    user && !user.isGuest ? user.displayName || '' : ''
  );
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && !user.isGuest) {
      setFullName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
    setError('');
  }, [user, pkg]);

  if (!pkg) return null;

  const selectedTier = ROOM_TIERS.find((t) => t.id === roomTier) || ROOM_TIERS[0];
  const adultTotal = pkg.price * selectedTier.multiplier * adults;
  const childTotal = pkg.price * selectedTier.multiplier * 0.65 * children;
  const insuranceFee = includeInsurance ? 49 * (adults + children) : 0;
  const transferFee = includeTransfers ? 65 : 0;
  const grandTotalUsd = Math.round(adultTotal + childTotal + insuranceFee + transferFee);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setError('Please enter your full name and email address to save your trip itinerary.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onConfirmBooking({
        packageId: pkg.id,
        isCustom: Boolean(pkg.isCustom),
        title: pkg.title,
        location: pkg.location,
        country: pkg.country,
        category: pkg.category,
        type: pkg.type,
        days: pkg.days,
        nights: pkg.nights,
        image: pkg.image,
        coordinates: pkg.coordinates,
        itinerary: pkg.itinerary,
        price: grandTotalUsd,
        basePricePerGuest: pkg.price,
        travelDate,
        adults,
        children,
        roomTier: selectedTier.label,
        includeInsurance,
        includeTransfers,
        travelerName: fullName.trim(),
        travelerEmail: email.trim(),
        travelerPhone: phone.trim(),
        specialRequests: specialRequests.trim()
      });
    } catch (err) {
      setError(err.message || 'Could not save reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[230] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600">
              {pkg.isCustom ? 'Custom World Trip Reservation' : 'Trip Itinerary Reservation'}
            </span>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-0.5">
              {pkg.title}
            </h3>
            <p className="text-xs text-slate-500">
              {pkg.location} • {pkg.days} Days / {pkg.nights} Nights
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking form"
            className="p-2.5 bg-white rounded-full border border-slate-300 text-slate-600 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-white">
          <div className="bg-blue-50 border border-blue-200 text-blue-900 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5">
            <Info size={16} className="text-blue-600 shrink-0 mt-0.5" />
            <span>
              <strong>No online payment charged:</strong> Confirming saves your trip itinerary and reference ID to MongoDB (when the Express server is running) or locally in your browser so you can review, print, or manage it in <strong>My Trips</strong>.
            </span>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                <Calendar size={12} className="inline mr-1 text-blue-600" /> Departure Date
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                <Users size={12} className="inline mr-1 text-blue-600" /> Adults (12+)
              </label>
              <select
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              >
                {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Adult' : 'Adults'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                Children (35% off)
              </label>
              <select
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Child' : 'Children'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-2">
              Accommodation Tier
            </label>
            <div className="grid sm:grid-cols-3 gap-3">
              {ROOM_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setRoomTier(tier.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    roomTier === tier.id
                      ? 'bg-blue-50 border-blue-600 text-slate-900 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">{tier.label}</span>
                    {roomTier === tier.id && <CheckCircle2 size={15} className="text-blue-600" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{tier.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 cursor-pointer hover:border-slate-300">
              <input
                type="checkbox"
                checked={includeInsurance}
                onChange={(e) => setIncludeInsurance(e.target.checked)}
                className="mt-1 accent-blue-600"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-indigo-600" />
                  Global Travel Protection
                </span>
                <span className="text-slate-500 block mt-0.5">
                  Medical, delay &amp; cancellation cover (+{formatPrice(49 * (adults + children), currency, rates)})
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 cursor-pointer hover:border-slate-300">
              <input
                type="checkbox"
                checked={includeTransfers}
                onChange={(e) => setIncludeTransfers(e.target.checked)}
                className="mt-1 accent-blue-600"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Car size={14} className="text-blue-600" />
                  Private Airport Transfers
                </span>
                <span className="text-slate-500 block mt-0.5">
                  Meet &amp; greet pickup on arrival (+{formatPrice(65, currency, rates)})
                </span>
              </div>
            </label>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="Alex Morgan"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                placeholder="+1 555 234 5678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
              Special Requests (Dietary, Accessibility, Celebrations)
            </label>
            <input
              type="text"
              placeholder="Optional notes for your trip plan..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-600 font-medium">
                Estimated total for {adults + children} traveler{adults + children > 1 ? 's' : ''} • {selectedTier.label}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
                {formatPrice(grandTotalUsd, currency, rates)}
              </div>
              <div className="text-[11px] text-blue-700 font-semibold mt-0.5">
                Pay on confirmation / Demo reservation • Zero card charge
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 disabled:opacity-60"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              <span>{submitting ? 'Saving...' : 'Confirm Reservation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookingModal;
