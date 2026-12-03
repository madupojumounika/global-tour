import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Compass,
  Globe,
  CheckCircle2,
  ShieldCheck,
  Clock,
  ArrowUpDown,
  Search,
  Map as MapIcon
} from 'lucide-react';
import { CONTINENTS, PACKAGES, TRIP_TYPES } from './constants/packages';
import { fetchExchangeRates } from './services/travelApis';
import {
  createBooking,
  removeBooking,
  saveWishlistIds,
  subscribeAuth,
  subscribeBookings,
  subscribeWishlist
} from './services/storageService';
import Navbar from './components/Navbar';
import PackageCard from './components/PackageCard';
import PackageDetailModal from './components/PackageDetailModal';
import BookingModal from './components/BookingModal';
import MapModal from './components/MapModal';
import TripsView from './components/TripsView';
import BudgetPlanner from './components/BudgetPlanner';
import GlobalExplorer from './components/GlobalExplorer';
import AiAssistant from './components/AiAssistant';
import AuthPage from './components/AuthPage';
import ProfilePage from './components/ProfilePage';

const HERO_SCENES = [
  {
    src: 'https://images.unsplash.com/photo-1503221043305-f7498f8b7888?auto=format&fit=crop&w=1920&q=90',
    alt: 'Scenic ocean coastline and mountain peaks'
  },
  {
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1920&q=90',
    alt: 'Swiss alpine peaks in golden daylight'
  },
  {
    src: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1920&q=90',
    alt: 'Santorini Aegean coastline panorama'
  },
  {
    src: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1920&q=90',
    alt: 'Lush tropical Bali terraces'
  }
];

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [returnTab, setReturnTab] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [continent, setContinent] = useState('All');
  const [tripType, setTripType] = useState('All');
  const [sortBy, setSortBy] = useState('rating');

  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem('gt_currency') || 'USD';
    } catch {
      return 'USD';
    }
  });
  const [rates, setRates] = useState(null);
  const [fxLive, setFxLive] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);

  const [detailPkg, setDetailPkg] = useState(null);
  const [bookingPkg, setBookingPkg] = useState(null);
  const [pendingBookingPkg, setPendingBookingPkg] = useState(null);
  const [mapPkg, setMapPkg] = useState(null);
  const [authPrompt, setAuthPrompt] = useState('');
  const [toast, setToast] = useState(null);

  const exploreRef = useRef(null);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__gtToastTimer);
    window.__gtToastTimer = window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchExchangeRates().then((res) => {
      setRates(res.rates);
      setFxLive(res.live);
    });
  }, []);

  useEffect(() => {
    const unsub = subscribeAuth(setUser);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubBookings = subscribeBookings(user, setBookings);
    const unsubWishlist = subscribeWishlist(user.uid, setWishlistIds);
    return () => {
      unsubBookings();
      unsubWishlist();
    };
  }, [user]);

  const handleChangeCurrency = (code) => {
    setCurrency(code);
    try {
      localStorage.setItem('gt_currency', code);
    } catch {
    }
  };

  const navigateTo = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuthPage = (mode = 'login', prompt = '') => {
    if (activeTab !== 'login' && activeTab !== 'signup') {
      setReturnTab(activeTab);
    }
    setAuthPrompt(prompt);
    navigateTo(mode === 'signup' ? 'signup' : 'login');
  };

  const handleToggleSave = async (pkgId) => {
    const exists = wishlistIds.includes(pkgId);
    const next = exists
      ? wishlistIds.filter((id) => id !== pkgId)
      : [...wishlistIds, pkgId];
    setWishlistIds(next);
    if (user?.uid) {
      await saveWishlistIds(user.uid, next);
    }
    showToast(exists ? 'Removed from Saved Destinations' : 'Saved to your Bucket List');
  };

  const handleRequestBook = (pkg) => {
    if (!user || user.isGuest) {
      setPendingBookingPkg(pkg);
      openAuthPage('login', `Sign in or create an account to reserve "${pkg.title}".`);
      return;
    }
    setBookingPkg(pkg);
  };

  const handleConfirmBooking = async (payload) => {
    if (!user || user.isGuest) {
      throw new Error('Please sign in or create an account before confirming a booking.');
    }
    const created = await createBooking(user, payload);
    setBookings((prev) => {
      const filtered = prev.filter((item) => item.id !== created.id);
      return [created, ...filtered];
    });
    setBookingPkg(null);
    navigateTo('itinerary');
    showToast(`Itinerary reserved! Reference: ${created.bookingRef}`);
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!user || user.isGuest) return;
    await removeBooking(user, bookingId);
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    showToast('Reservation removed');
  };

  const handleHeroSearch = () => {
    setActiveTab('explore');
    setTimeout(() => {
      exploreRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const filteredPackages = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = PACKAGES.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchCont = continent === 'All' || p.continent === continent;
      const matchType = tripType === 'All' || p.type === tripType;
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.continent.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);
      return matchCat && matchCont && matchType && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'days-asc') return a.days - b.days;
      return b.rating - a.rating;
    });
  }, [search, category, continent, tripType, sortBy]);

  const savedPackages = useMemo(
    () => PACKAGES.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setContinent('All');
    setTripType('All');
    setSortBy('rating');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setAuthPrompt('');
          navigateTo(tab);
        }}
        scrolled={scrolled}
        currency={currency}
        onChangeCurrency={handleChangeCurrency}
        fxLive={fxLive}
        bookingsCount={bookings.length}
        wishlistCount={wishlistIds.length}
        user={user}
        onOpenLogin={() => openAuthPage('login')}
        onOpenSignup={() => openAuthPage('signup')}
      />

      {toast && (
        <div className="no-print fixed top-20 right-4 sm:right-6 z-[250] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-bold animate-fade-in-up">
          <CheckCircle2 size={16} className="text-blue-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1">
        {(activeTab === 'login' || activeTab === 'signup') && (
          <AuthPage
            initialMode={activeTab}
            promptMessage={authPrompt}
            onAuthSuccess={(nextUser) => {
              setUser(nextUser);
              setAuthPrompt('');
              if (nextUser && !nextUser.isGuest) {
                showToast(`Welcome, ${nextUser.displayName}!`);
                const targetPkg = pendingBookingPkg;
                setPendingBookingPkg(null);
                setActiveTab(returnTab || 'home');
                if (targetPkg) {
                  setBookingPkg(targetPkg);
                }
              }
            }}
            onCancel={() => {
              setAuthPrompt('');
              setPendingBookingPkg(null);
              navigateTo(returnTab === 'login' || returnTab === 'signup' ? 'home' : returnTab);
            }}
          />
        )}

        {activeTab === 'profile' && user && !user.isGuest && (
          <ProfilePage
            user={user}
            bookings={bookings}
            wishlistCount={wishlistIds.length}
            currency={currency}
            onChangeCurrency={handleChangeCurrency}
            onUpdateProfile={(updated) => {
              setUser(updated);
              showToast('Profile updated');
            }}
            onSignOut={(guest) => {
              setUser(guest);
              setBookings([]);
              setBookingPkg(null);
              setPendingBookingPkg(null);
              navigateTo('home');
              showToast('Signed out');
            }}
            onNavigate={navigateTo}
          />
        )}

        {activeTab === 'home' && (
          <section className="relative min-h-[620px] lg:min-h-[690px] flex items-center justify-center overflow-hidden bg-neutral-950">
            <div className="absolute inset-0 overflow-hidden">
              {HERO_SCENES.map((scene, idx) => (
                <img
                  key={scene.src}
                  src={scene.src}
                  alt={scene.alt}
                  className={`absolute inset-0 w-full h-full object-cover animate-kenburns transition-opacity duration-[1600ms] ease-in-out ${
                    heroIndex === idx ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/45" />
            </div>

            <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl py-16">
              <div className="inline-flex items-center gap-2 bg-black/35 backdrop-blur-md border border-white/25 px-4 py-1.5 rounded-full mb-7 shadow-lg">
                <Compass size={14} className="text-amber-300" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-white">
                  Live Weather • Interactive Maps • {fxLive ? 'Live FX Rates' : 'Multi-Currency'}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold mb-5 tracking-tight leading-[1.06] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
                Explore Every Corner{' '}
                <span className="text-amber-300">of the World</span>
              </h1>

              <p className="max-w-2xl mx-auto text-sm sm:text-base text-white/95 font-medium mb-8 leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                Browse curated global tours or search any destination on Earth to check real-time 5-day weather, nearby attractions, live currency pricing, and custom day-by-day itineraries.
              </p>

              <div className="bg-white p-2.5 rounded-3xl shadow-2xl flex flex-col sm:flex-row gap-2.5 max-w-3xl mx-auto">
                <div className="flex-1 relative">
                  <MapPin
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600"
                    size={19}
                  />
                  <input
                    type="text"
                    placeholder="Where to? (e.g. Japan, Switzerland, Bali, Ladakh)"
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-semibold outline-none focus:border-blue-600 placeholder:text-slate-400"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleHeroSearch()}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleHeroSearch}
                  className="bg-blue-600 hover:bg-blue-700 px-7 py-3.5 rounded-2xl font-extrabold uppercase text-xs tracking-wider text-white shadow-md"
                >
                  Find Packages
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('world-map')}
                  className="bg-amber-400 hover:bg-amber-300 px-5 py-3.5 rounded-2xl font-extrabold uppercase text-xs tracking-wider text-slate-950 flex items-center justify-center gap-1.5"
                >
                  <MapIcon size={15} /> World Search
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-slate-200 font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Globe size={15} className="text-blue-300" /> {PACKAGES.length} Curated Tours + Any World City
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-sky-300" /> Custom Itinerary Builder
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} className="text-amber-300" /> Live 5-Day Destination Forecasts
                </span>
              </div>
            </div>
          </section>
        )}

        {(activeTab === 'home' || activeTab === 'explore') && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14" ref={exploreRef}>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-5">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
                  Handpicked 2026 Routes
                </span>
                <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 mt-1">
                  Discover Global Destinations
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                <div className="relative flex-1 sm:flex-initial sm:w-56">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter packages..."
                    className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600 shadow-sm"
                  />
                </div>

                <div className="flex bg-slate-200/70 p-1 rounded-xl border border-slate-300/80">
                  {['All', 'International', 'Domestic'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        category === c
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className="relative flex items-center">
                  <ArrowUpDown size={13} className="absolute left-3 text-slate-500 pointer-events-none" />
                  <select
                    aria-label="Sort packages"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border border-slate-300 text-slate-800 text-xs font-bold pl-8 pr-3 py-2 rounded-xl outline-none focus:border-blue-600 shadow-sm"
                  >
                    <option value="rating">Top Rated</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="days-asc">Duration: Shortest</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {CONTINENTS.map((cont) => (
                  <button
                    key={cont}
                    type="button"
                    onClick={() => setContinent(cont)}
                    className={`px-4 py-1.5 rounded-xl whitespace-nowrap text-xs font-bold border transition-all ${
                      continent === cont
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {cont === 'All' ? 'All Regions' : cont}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {TRIP_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTripType(t)}
                    className={`px-4 py-2 rounded-full whitespace-nowrap text-[11px] font-bold uppercase tracking-wider border transition-all ${
                      tripType === t
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-blue-500 hover:text-slate-900'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {filteredPackages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    currency={currency}
                    rates={rates}
                    isSaved={wishlistIds.includes(pkg.id)}
                    onToggleSave={handleToggleSave}
                    onViewDetails={setDetailPkg}
                    onBook={handleRequestBook}
                    onViewMap={setMapPkg}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-300 px-4">
                <Compass size={52} className="mx-auto text-slate-400 mb-4" />
                <h3 className="text-2xl font-display font-bold text-slate-900">
                  No curated packages match "{search}"
                </h3>
                <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                  Want to visit somewhere unique? Use World Search to plan and reserve a custom trip to any city or landmark on Earth.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="bg-slate-200 text-slate-900 px-6 py-2.5 rounded-xl font-bold text-xs uppercase hover:bg-slate-300"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('world-map')}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-xs uppercase hover:bg-blue-700"
                  >
                    Search &amp; Plan Anywhere
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === 'world-map' && (
          <GlobalExplorer
            currency={currency}
            rates={rates}
            onBookCustomTrip={handleRequestBook}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetPlanner
            currency={currency}
            rates={rates}
            onOpenPackage={setDetailPkg}
          />
        )}

        {(activeTab === 'itinerary' || activeTab === 'saved') && (
          <TripsView
            mode={activeTab}
            user={user}
            bookings={bookings}
            savedPackages={savedPackages}
            currency={currency}
            rates={rates}
            wishlistIds={wishlistIds}
            onToggleSave={handleToggleSave}
            onViewDetails={setDetailPkg}
            onBook={handleRequestBook}
            onViewMap={setMapPkg}
            onDeleteBooking={handleDeleteBooking}
            onBrowseExplore={() => navigateTo('explore')}
            onOpenLogin={() => openAuthPage('login')}
            onOpenSignup={() => openAuthPage('signup')}
          />
        )}
      </main>

      <AiAssistant
        currency={currency}
        rates={rates}
        onViewDetails={setDetailPkg}
        onViewMap={setMapPkg}
      />

      <PackageDetailModal
        pkg={detailPkg}
        currency={currency}
        rates={rates}
        isSaved={detailPkg ? wishlistIds.includes(detailPkg.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setDetailPkg(null)}
        onBook={handleRequestBook}
      />

      {bookingPkg && (
        <BookingModal
          pkg={bookingPkg}
          user={user}
          currency={currency}
          rates={rates}
          onClose={() => setBookingPkg(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}

      <MapModal
        pkg={mapPkg}
        onClose={() => setMapPkg(null)}
        onBook={handleRequestBook}
      />

      <footer className="bg-slate-950 text-slate-300 py-12 px-4 sm:px-6 mt-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <Globe size={24} />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight uppercase text-white block leading-none">
                GLOBAL<span className="text-blue-400">TOUR</span>
              </span>
              <span className="text-[11px] text-slate-400">
                Real-time weather, interactive maps, currency &amp; custom itineraries
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-5 text-xs font-bold text-slate-300">
            <button type="button" onClick={() => navigateTo('explore')} className="hover:text-blue-400">
              Packages
            </button>
            <button type="button" onClick={() => navigateTo('world-map')} className="hover:text-blue-400">
              World Search
            </button>
            <button type="button" onClick={() => navigateTo('budget')} className="hover:text-blue-400">
              Budget Analyzer
            </button>
            <button type="button" onClick={() => navigateTo('itinerary')} className="hover:text-blue-400">
              My Trips
            </button>
            <button type="button" onClick={() => openAuthPage('login')} className="hover:text-blue-400">
              Sign In
            </button>
          </div>

          <p className="text-slate-400 font-semibold text-xs">
            © {new Date().getFullYear()} GlobalTour • Worldwide Travel Studio
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
