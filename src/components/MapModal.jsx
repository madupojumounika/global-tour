import React, { useEffect, useState } from 'react';
import { X, MapPin, ExternalLink, Navigation } from 'lucide-react';
import {
  fetchLiveWeather,
  formatCoordinates,
  getGoogleMapsUrl,
  getOsmEmbedUrl
} from '../services/travelApis';
import { LiveWeatherCard } from './WeatherBadge';

function MapModal({ pkg, onClose, onBook }) {
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState(false);

  useEffect(() => {
    if (!pkg) return;
    let active = true;
    setLoadingWeather(true);
    setWeatherError(false);

    const [lng, lat] = pkg.coordinates;
    fetchLiveWeather(lat, lng)
      .then((data) => {
        if (active) setWeather(data);
      })
      .catch(() => {
        if (active) setWeatherError(true);
      })
      .finally(() => {
        if (active) setLoadingWeather(false);
      });

    return () => {
      active = false;
    };
  }, [pkg]);

  if (!pkg) return null;

  const [lng, lat] = pkg.coordinates;
  const osmUrl = getOsmEmbedUrl(lat, lng, 0.14);
  const gmapsUrl = getGoogleMapsUrl(lat, lng, pkg.location);

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div>
            <div className="flex items-center gap-1.5 text-blue-600 text-[11px] font-extrabold uppercase tracking-widest mb-1">
              <Navigation size={12} />
              Interactive OpenStreetMap Preview
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {pkg.location}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              GPS: {formatCoordinates(lng, lat)}
              {pkg.airportCode ? ` • Airport: ${pkg.airportCode}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="p-2.5 bg-white rounded-full border border-slate-300 text-slate-600 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </div>

        <div className="relative h-[340px] sm:h-[380px] bg-slate-100">
          <iframe
            title={`Map of ${pkg.location}`}
            src={osmUrl}
            className="w-full h-full border-0"
            loading="lazy"
          />
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto bg-white">
          <LiveWeatherCard
            weather={weather}
            loading={loadingWeather}
            error={weatherError}
          />

          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <MapPin size={15} className="text-blue-600 shrink-0" />
              <span>
                {pkg.bestTime
                  ? <>Best season: <strong className="text-slate-900">{pkg.bestTime}</strong></>
                  : 'Explore live coordinates & directions'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={gmapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2"
              >
                Open Google Maps <ExternalLink size={14} />
              </a>
              {onBook && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBook(pkg);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-blue-600/20"
                >
                  Reserve This Trip
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MapModal;
