import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Star,
  Clock,
  Users,
  Plane,
  CheckCircle2,
  Calendar,
  Heart,
  ExternalLink,
  Globe2,
  Compass
} from 'lucide-react';
import {
  fetchCountryInfo,
  fetchLiveWeather,
  formatCoordinates,
  formatPrice,
  getGoogleMapsUrl,
  getOsmEmbedUrl
} from '../services/travelApis';
import { LiveWeatherCard } from './WeatherBadge';

function PackageDetailModal({
  pkg,
  currency,
  rates,
  isSaved,
  onToggleSave,
  onClose,
  onBook
}) {
  const [tab, setTab] = useState('overview');
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [countryInfo, setCountryInfo] = useState(null);

  useEffect(() => {
    if (!pkg) return;
    setTab('overview');
    let active = true;
    const [lng, lat] = pkg.coordinates;

    setLoadingWeather(true);
    fetchLiveWeather(lat, lng)
      .then((data) => {
        if (active) setWeather(data);
      })
      .catch(() => {
        if (active) setWeather(null);
      })
      .finally(() => {
        if (active) setLoadingWeather(false);
      });

    fetchCountryInfo(pkg.country)
      .then((info) => {
        if (active) setCountryInfo(info);
      })
      .catch(() => {
        if (active) setCountryInfo(null);
      });

    return () => {
      active = false;
    };
  }, [pkg]);

  if (!pkg) return null;

  const [lng, lat] = pkg.coordinates;

  return (
    <div
      className="fixed inset-0 z-[210] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-72 shrink-0 bg-slate-900">
          <img
            src={pkg.image}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(pkg.id)}
              aria-label="Toggle wishlist"
              className={`p-2.5 rounded-full backdrop-blur-md border ${
                isSaved
                  ? 'bg-rose-500 border-rose-400 text-white'
                  : 'bg-white/90 border-white text-slate-800 hover:text-rose-500'
              }`}
            >
              <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close package details"
              className="p-2.5 rounded-full bg-white/90 border border-white text-slate-800 hover:bg-white"
            >
              <X size={18} />
            </button>
          </div>

          <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase">
                  {pkg.type}
                </span>
                <span className="bg-slate-900/75 border border-white/15 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">
                  {pkg.days} Days / {pkg.nights} Nights
                </span>
                <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold">
                  <Star size={11} fill="currentColor" /> {pkg.rating} ({pkg.reviewsCount})
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                {pkg.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1.5 mt-1">
                <MapPin size={14} className="text-blue-300" />
                {pkg.location} • {pkg.country}
              </p>
            </div>

            <div className="bg-white/95 backdrop-blur rounded-2xl px-4 py-2.5 text-left sm:text-right shrink-0 shadow-lg">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                Estimated Per Guest
              </div>
              <div className="flex items-baseline sm:justify-end gap-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {formatPrice(pkg.price, currency, rates)}
                </span>
                {pkg.originalPrice && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatPrice(pkg.originalPrice, currency, rates)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 sm:px-6 border-b border-slate-200 bg-slate-50 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
          {[
            { id: 'overview', label: 'Overview & Weather' },
            { id: 'itinerary', label: `Itinerary (${pkg.itinerary.length} Days)` },
            { id: 'map', label: 'Live Map & Country Guide' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
                tab === item.id
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6 bg-white">
          {tab === 'overview' && (
            <>
              <p className="text-sm text-slate-700 leading-relaxed">{pkg.summary}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 text-blue-600 text-[10px] font-extrabold uppercase mb-1">
                    <Calendar size={13} /> Best Season
                  </div>
                  <div className="text-xs font-bold text-slate-900">{pkg.bestTime}</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 text-blue-600 text-[10px] font-extrabold uppercase mb-1">
                    <Plane size={13} /> Airport
                  </div>
                  <div className="text-xs font-bold text-slate-900">{pkg.airportCode}</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 text-blue-600 text-[10px] font-extrabold uppercase mb-1">
                    <Users size={13} /> Group Size
                  </div>
                  <div className="text-xs font-bold text-slate-900">{pkg.groupSize}</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 text-blue-600 text-[10px] font-extrabold uppercase mb-1">
                    <Clock size={13} /> Duration
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {pkg.days} Days / {pkg.nights} Nights
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-2.5">
                  Live Destination Weather (Open-Meteo)
                </h4>
                <LiveWeatherCard weather={weather} loading={loadingWeather} />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <h4 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                    <Compass size={16} className="text-blue-600" />
                    Trip Highlights
                  </h4>
                  <ul className="space-y-2.5">
                    {pkg.highlights.map((item, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-start gap-2.5">
                        <CheckCircle2 size={15} className="text-blue-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <h4 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-indigo-600" />
                    What’s Included
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {pkg.included.map((item, idx) => (
                      <span
                        key={idx}
                        className="bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-xl"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'itinerary' && (
            <div className="space-y-3">
              {pkg.itinerary.map((step) => (
                <div
                  key={step.day}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex gap-4 items-start"
                >
                  <div className="bg-blue-600 text-white font-extrabold text-xs px-3 py-2 rounded-xl shrink-0">
                    Day {step.day}
                  </div>
                  <div>
                    <h5 className="text-sm font-extrabold text-slate-900">{step.title}</h5>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'map' && (
            <div className="space-y-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 h-72 bg-slate-100">
                <iframe
                  title={`Interactive map for ${pkg.title}`}
                  src={getOsmEmbedUrl(lat, lng, 0.14)}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs text-slate-700">
                  <span className="text-slate-500">Coordinates:</span>{' '}
                  <strong>{formatCoordinates(lng, lat)}</strong>
                </div>
                <a
                  href={getGoogleMapsUrl(lat, lng, pkg.location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5"
                >
                  Open Directions in Google Maps <ExternalLink size={13} />
                </a>
              </div>

              {countryInfo && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    {countryInfo.flagUrl ? (
                      <img
                        src={countryInfo.flagUrl}
                        alt={countryInfo.name}
                        className="w-10 h-7 object-cover rounded shadow-sm"
                      />
                    ) : (
                      <Globe2 size={24} className="text-blue-600" />
                    )}
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">
                        Traveler Guide: {countryInfo.name}
                      </h4>
                      <p className="text-[11px] text-slate-500">{countryInfo.region}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Capital</span>
                      <strong className="text-slate-900">{countryInfo.capital}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Local Currency</span>
                      <strong className="text-slate-900">{countryInfo.currencies}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Languages</span>
                      <strong className="text-slate-900">{countryInfo.languages}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Timezone</span>
                      <strong className="text-slate-900">{countryInfo.timezone}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Driving Side</span>
                      <strong className="text-slate-900">{countryInfo.drivingSide}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Population</span>
                      <strong className="text-slate-900">{countryInfo.population}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-600">
            Free itinerary planning • No online card charge required to reserve
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBook(pkg);
            }}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-md shadow-blue-600/25"
          >
            Reserve This Trip — {formatPrice(pkg.price, currency, rates)}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PackageDetailModal;
