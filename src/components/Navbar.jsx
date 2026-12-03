import React, { useState } from 'react';
import {
  Globe,
  Compass,
  Map as MapIcon,
  Calculator,
  Briefcase,
  Heart,
  Menu,
  X,
  User,
  ChevronDown
} from 'lucide-react';
import { CURRENCIES } from '../constants/packages';

function Navbar({
  activeTab,
  onSelectTab,
  scrolled,
  currency,
  onChangeCurrency,
  fxLive,
  bookingsCount,
  wishlistCount,
  user,
  onOpenLogin,
  onOpenSignup
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Globe },
    { id: 'explore', label: 'Packages', icon: Compass },
    { id: 'world-map', label: 'World Search', icon: MapIcon },
    { id: 'budget', label: 'Budget', icon: Calculator },
    { id: 'itinerary', label: 'My Trips', icon: Briefcase, badge: bookingsCount },
    { id: 'saved', label: 'Saved', icon: Heart, badge: wishlistCount }
  ];

  const handleNav = (id) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-[100] transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 border-b border-slate-200 py-3 backdrop-blur-xl shadow-sm'
          : 'bg-white/90 border-b border-slate-200/80 py-3.5 backdrop-blur-xl'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center gap-4">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 group text-left"
        >
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
            <Globe size={21} />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight block leading-none text-slate-900">
              GLOBAL<span className="text-blue-600">TOUR</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Worldwide Travel Studio
            </span>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-full p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                }`}
              >
                <Icon size={14} />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] rounded-full font-extrabold leading-none ${
                      active ? 'bg-white text-blue-700' : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:flex items-center">
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value)}
              title={fxLive ? 'Live exchange rates active' : 'Standard exchange rates'}
              className="appearance-none bg-white border border-slate-300 hover:border-blue-500 text-slate-800 text-xs font-bold pl-3 pr-7 py-2 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer shadow-sm"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2 text-slate-500"
            />
          </div>

          {user && !user.isGuest ? (
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className={`hidden sm:flex items-center gap-2 border px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'profile'
                  ? 'bg-blue-50 border-blue-400 text-blue-800'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                <User size={12} />
              </div>
              <span className="max-w-[110px] truncate">{user.displayName}</span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenLogin}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  activeTab === 'login'
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={onOpenSignup}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm shadow-blue-600/20"
              >
                Sign Up
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-3.5 py-3 rounded-xl text-xs font-bold flex items-center justify-between border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon size={15} />
                    {item.label}
                  </span>
                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-black/15">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
            <select
              aria-label="Select currency mobile"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold px-3 py-2.5 rounded-xl"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.label}
                </option>
              ))}
            </select>
            {user && !user.isGuest ? (
              <button
                type="button"
                onClick={() => handleNav('profile')}
                className="flex-1 bg-slate-100 border border-slate-300 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-center gap-2"
              >
                <User size={14} />
                {user.displayName}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenLogin();
                  }}
                  className="bg-white border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignup();
                  }}
                  className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
