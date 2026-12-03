import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Globe,
  Briefcase,
  Heart,
  LogOut,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Save
} from 'lucide-react';
import { CURRENCIES } from '../constants/packages';
import { signOutTraveler } from '../services/storageService';

function ProfilePage({
  user,
  bookings,
  wishlistCount,
  currency,
  onChangeCurrency,
  onUpdateProfile,
  onSignOut,
  onNavigate
}) {
  const storageKey = user?.uid ? `gt_profile_prefs_${user.uid}` : 'gt_profile_prefs';
  const [savedPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(savedPrefs.phone || '');
  const [homeCity, setHomeCity] = useState(savedPrefs.homeCity || '');
  const [travelStyle, setTravelStyle] = useState(savedPrefs.travelStyle || 'Comfort & Culture');
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ phone: phone.trim(), homeCity: homeCity.trim(), travelStyle })
      );
    } catch {
    }
    if (displayName.trim() && onUpdateProfile) {
      onUpdateProfile({ ...user, displayName: displayName.trim() });
    }
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleSignOut = async () => {
    const guest = await signOutTraveler();
    onSignOut(guest);
  };

  const latestTrip = bookings[0];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      {/* Cover Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-36 sm:h-44 relative bg-slate-900 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1600&q=85"
            alt="Traveler cover backdrop"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        </div>

        <div className="px-6 sm:px-8 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 relative z-10">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-4 border-white shadow-lg flex items-center justify-center text-3xl font-extrabold">
              {(displayName || user?.displayName || 'T').charAt(0).toUpperCase()}
            </div>
            <div className="pb-1">
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
                {displayName || user?.displayName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5">
                <Mail size={13} className="text-blue-600" />
                {user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 self-start sm:self-end"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('itinerary')}
          className="bg-white hover:border-blue-400 border border-slate-200 rounded-2xl p-5 text-left shadow-sm transition-all"
        >
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <Briefcase size={18} />
            <ArrowRight size={15} className="text-slate-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{bookings.length}</div>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Reserved Trips</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('saved')}
          className="bg-white hover:border-rose-300 border border-slate-200 rounded-2xl p-5 text-left shadow-sm transition-all"
        >
          <div className="flex items-center justify-between text-rose-500 mb-2">
            <Heart size={18} />
            <ArrowRight size={15} className="text-slate-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{wishlistCount}</div>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Saved Destinations</div>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <Globe size={18} />
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Currency</span>
          </div>
          <select
            aria-label="Preferred Currency"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value)}
            className="text-lg font-extrabold text-slate-900 bg-transparent outline-none cursor-pointer w-full"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol.trim()})
              </option>
            ))}
          </select>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Preferred Display Currency</div>
        </div>
      </div>

      {/* Main Grid: Personal Details + Upcoming Trip */}
      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Personal Preferences</h2>
            {savedBanner && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                <CheckCircle2 size={13} /> Saved
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                <User size={12} className="inline mr-1 text-blue-600" /> Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                <Phone size={12} className="inline mr-1 text-blue-600" /> Contact Phone
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                <MapPin size={12} className="inline mr-1 text-blue-600" /> Departure City
              </label>
              <input
                type="text"
                placeholder="Hyderabad, India"
                value={homeCity}
                onChange={(e) => setHomeCity(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                Travel Style
              </label>
              <select
                value={travelStyle}
                onChange={(e) => setTravelStyle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              >
                <option>Comfort &amp; Culture</option>
                <option>Adventure &amp; Nature</option>
                <option>Luxury &amp; Wellness</option>
                <option>Budget Explorer</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-sm"
          >
            <Save size={14} /> Save Profile
          </button>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 mb-3">Latest Reservation</h2>
            {latestTrip ? (
              <div className="space-y-3">
                <img
                  src={latestTrip.image}
                  alt={latestTrip.title}
                  className="w-full h-36 object-cover rounded-2xl"
                />
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-blue-600">
                    Ref: {latestTrip.bookingRef}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">{latestTrip.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {latestTrip.location} • {latestTrip.travelDate}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                You haven’t reserved any trips yet. Explore curated packages or build a custom trip to any city in World Search.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate(latestTrip ? 'itinerary' : 'explore')}
            className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <span>{latestTrip ? 'View All My Trips' : 'Explore Destinations'}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;
