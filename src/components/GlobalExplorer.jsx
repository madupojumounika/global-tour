import React, { useEffect, useState } from 'react';
import {
  Search,
  Globe2,
  MapPin,
  ExternalLink,
  Loader2,
  BookOpen,
  Landmark,
  CalendarPlus,
  Compass
} from 'lucide-react';
import {
  buildCustomDestinationPackage,
  fetchCountryInfo,
  fetchLiveWeather,
  fetchNearbyLandmarks,
  fetchPlaceSummary,
  formatCoordinates,
  formatPrice,
  getGoogleMapsUrl,
  getOsmEmbedUrl,
  searchGlobalPlaces
} from '../services/travelApis';
import { LiveWeatherCard } from './WeatherBadge';

const QUICK_PLACES = [
  'Kyoto, Japan',
  'Swiss Alps',
  'Santorini, Greece',
  'Machu Picchu, Peru',
  'Goa, India',
  'Banff, Canada'
];

const CUSTOM_TIERS = [
  { id: 'explorer', label: 'Explorer ($120/day)', rate: 120 },
  { id: 'comfort', label: 'Comfort ($220/day)', rate: 220 },
  { id: 'luxury', label: 'Luxury ($420/day)', rate: 420 }
];

function GlobalExplorer({ currency, rates, onBookCustomTrip }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [selected, setSelected] = useState({
    placeId: 'default-paris',
    name: 'Paris',
    displayName: 'Paris, Île-de-France, France',
    lat: 48.8566,
    lng: 2.3522,
    country: 'France',
    type: 'City'
  });

  const [weather, setWeather] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [countryInfo, setCountryInfo] = useState(null);
  const [wikiSummary, setWikiSummary] = useState(null);
  const [landmarks, setLandmarks] = useState([]);

  const [customDays, setCustomDays] = useState(5);
  const [customTierId, setCustomTierId] = useState('comfort');

  const inspectPlace = async (place) => {
    setSelected(place);
    setLoadingDetails(true);
    setWeather(null);
    setCountryInfo(null);
    setWikiSummary(null);
    setLandmarks([]);

    try {
      const [w, c, wiki, spots] = await Promise.allSettled([
        fetchLiveWeather(place.lat, place.lng),
        place.country ? fetchCountryInfo(place.country) : Promise.resolve(null),
        fetchPlaceSummary(place.name),
        fetchNearbyLandmarks(place.lat, place.lng)
      ]);
      if (w.status === 'fulfilled') setWeather(w.value);
      if (c.status === 'fulfilled') setCountryInfo(c.value);
      if (wiki.status === 'fulfilled') setWikiSummary(wiki.value);
      if (spots.status === 'fulfilled') setLandmarks(spots.value);
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    inspectPlace(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (textOverride) => {
    const term = (textOverride ?? query).trim();
    if (!term) return;
    if (textOverride) setQuery(textOverride);

    setSearching(true);
    setSearchError('');
    try {
      const found = await searchGlobalPlaces(term);
      setResults(found);
      if (found.length > 0) {
        inspectPlace(found[0]);
      } else {
        setSearchError(`No locations matched "${term}". Try a city, landmark, or country.`);
      }
    } catch {
      setSearchError('Could not reach OpenStreetMap search right now. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const activeTier = CUSTOM_TIERS.find((t) => t.id === customTierId) || CUSTOM_TIERS[1];
  const estimatedCustomPerGuestUsd = customDays * activeTier.rate;

  const handleLaunchCustomBooking = () => {
    const customPkg = buildCustomDestinationPackage({
      place: selected,
      days: customDays,
      dailyRateUsd: activeTier.rate,
      landmarks,
      wikiSummary
    });
    onBookCustomTrip(customPkg);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600 inline-flex items-center gap-1.5">
          <Globe2 size={14} /> OpenStreetMap • Open-Meteo • REST Countries • Wikipedia Landmarks
        </span>
        <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mt-1">
          Search &amp; Plan <span className="text-blue-600">Any Destination</span> Worldwide
        </h2>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Search any city, island, national park, or landmark on Earth to inspect live weather, nearby tourist attractions, country essentials, and create your own custom bookable itinerary.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="bg-white border border-slate-200 p-3 rounded-2xl shadow-sm flex flex-col sm:flex-row gap-3 mb-4"
      >
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anywhere in the world (e.g. Petra Jordan, Zermatt, Jaipur, Queenstown)..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60 shadow-md shadow-blue-600/20"
        >
          {searching ? <Loader2 size={15} className="animate-spin" /> : <Compass size={15} />}
          <span>Search Globe</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        <span className="text-[11px] font-extrabold uppercase text-slate-500">Popular Searches:</span>
        {QUICK_PLACES.map((place) => (
          <button
            key={place}
            type="button"
            onClick={() => handleSearch(place)}
            className="text-xs font-semibold bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 px-3 py-1.5 rounded-full shadow-sm"
          >
            {place}
          </button>
        ))}
      </div>

      {searchError && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-3 rounded-xl">
          {searchError}
        </div>
      )}

      {results.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-2">
          {results.map((r) => (
            <button
              key={r.placeId}
              type="button"
              onClick={() => inspectPlace(r)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border ${
                selected.placeId === r.placeId
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
              }`}
            >
              {r.name} {r.country ? `(${r.country})` : ''}
            </button>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <MapPin size={17} className="text-blue-600" />
                  {selected.name}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-1">{selected.displayName}</p>
              </div>
              <a
                href={getGoogleMapsUrl(selected.lat, selected.lng, selected.displayName)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                Google Maps <ExternalLink size={13} />
              </a>
            </div>

            <div className="h-[360px] sm:h-[400px] bg-slate-100">
              <iframe
                title={`Map of ${selected.name}`}
                src={getOsmEmbedUrl(selected.lat, selected.lng, 0.16)}
                className="w-full h-full border-0"
              />
            </div>

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between font-medium">
              <span>GPS: {formatCoordinates(selected.lng, selected.lat)}</span>
              <span className="capitalize">{selected.type}</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-300">
                  Custom World Itinerary Builder
                </span>
                <h3 className="text-xl sm:text-2xl font-display font-bold mt-0.5">
                  Plan &amp; Reserve a Trip to {selected.name}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Auto-generates a {customDays}-day schedule using real nearby attractions around {selected.name}.
                </p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5 text-left sm:text-right shrink-0">
                <div className="text-[10px] uppercase text-blue-200 font-bold">Est. Per Guest</div>
                <div className="text-2xl font-extrabold">
                  {formatPrice(estimatedCustomPerGuestUsd, currency, rates)}
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-5">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-300">Trip Length</span>
                  <span className="text-blue-300">{customDays} Days / {customDays - 1} Nights</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={14}
                  value={customDays}
                  onChange={(e) => setCustomDays(Number(e.target.value))}
                  className="w-full accent-blue-400"
                />
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Package Style
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {CUSTOM_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setCustomTierId(tier.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                        customTierId === tier.id
                          ? 'bg-blue-500 text-white border-blue-400'
                          : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {tier.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunchCustomBooking}
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
            >
              <CalendarPlus size={16} />
              <span>Build &amp; Reserve {customDays}-Day {selected.name} Trip</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-2">
              Real-Time Weather &amp; 5-Day Forecast
            </h4>
            <LiveWeatherCard weather={weather} loading={loadingDetails} />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 mb-3">
              <Landmark size={16} className="text-blue-600" />
              Nearby Landmarks &amp; Attractions
            </h4>
            {loadingDetails ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
              </div>
            ) : landmarks.length > 0 ? (
              <ul className="space-y-2">
                {landmarks.slice(0, 6).map((spot) => (
                  <li
                    key={spot.pageId}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <a
                      href={spot.wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-slate-800 hover:text-blue-600 truncate pr-2"
                    >
                      {spot.title}
                    </a>
                    <span className="text-[11px] font-bold text-slate-500 shrink-0">
                      {spot.distanceKm} km
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">
                No nearby Wikipedia points of interest found within 12 km.
              </p>
            )}
          </div>

          {wikiSummary && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <BookOpen size={15} className="text-blue-600" />
                  Destination Brief
                </h4>
                {wikiSummary.wikiUrl && (
                  <a
                    href={wikiSummary.wikiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    Wikipedia <ExternalLink size={11} />
                  </a>
                )}
              </div>
              {wikiSummary.thumbnail && (
                <img
                  src={wikiSummary.thumbnail}
                  alt={wikiSummary.title}
                  className="w-full h-36 object-cover rounded-xl mb-3"
                />
              )}
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-5">
                {wikiSummary.extract}
              </p>
            </div>
          )}

          {countryInfo && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                {countryInfo.flagUrl && (
                  <img
                    src={countryInfo.flagUrl}
                    alt={countryInfo.name}
                    className="w-8 h-5 object-cover rounded shadow-sm"
                  />
                )}
                <h4 className="text-sm font-extrabold text-slate-900">{countryInfo.name} Essentials</h4>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Capital</span>
                  <strong className="text-slate-900">{countryInfo.capital}</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Currency</span>
                  <strong className="text-slate-900">{countryInfo.currencies}</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Languages</span>
                  <strong className="text-slate-900">{countryInfo.languages}</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Timezone</span>
                  <strong className="text-slate-900">{countryInfo.timezone}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default GlobalExplorer;
