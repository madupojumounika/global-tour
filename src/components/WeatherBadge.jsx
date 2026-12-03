import React from 'react';
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Droplets
} from 'lucide-react';

export function WeatherIcon({ icon, size = 18, className = '' }) {
  switch (icon) {
    case 'sun':
      return <Sun size={size} className={`text-amber-500 ${className}`} />;
    case 'cloud':
      return <Cloud size={size} className={`text-slate-500 ${className}`} />;
    case 'rain':
      return <CloudRain size={size} className={`text-sky-600 ${className}`} />;
    case 'snow':
      return <CloudSnow size={size} className={`text-cyan-500 ${className}`} />;
    case 'storm':
      return <CloudLightning size={size} className={`text-indigo-600 ${className}`} />;
    default:
      return <CloudSun size={size} className={`text-amber-500 ${className}`} />;
  }
}

export function LiveWeatherCard({ weather, loading, error }) {
  if (loading) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 animate-pulse">
        <div className="h-4 w-32 bg-slate-200 rounded mb-3" />
        <div className="h-8 w-24 bg-slate-200 rounded" />
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-500">
        Live weather forecast is temporarily unavailable for this coordinate.
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/80 border border-blue-200/70 rounded-2xl p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white border border-blue-100 shadow-sm">
            <WeatherIcon icon={weather.icon} size={26} />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900">
                {weather.temperature}°C
              </span>
              <span className="text-xs font-bold text-blue-700">
                {weather.label}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-600 mt-0.5 font-medium">
              <span className="inline-flex items-center gap-1">
                <Wind size={12} className="text-blue-600" /> {weather.windSpeed} km/h
              </span>
              {weather.humidity !== null && (
                <span className="inline-flex items-center gap-1">
                  <Droplets size={12} className="text-sky-600" /> {weather.humidity}%
                </span>
              )}
              {weather.timezone && <span className="text-slate-500">{weather.timezone}</span>}
            </div>
          </div>
        </div>

        {weather.forecast?.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {weather.forecast.slice(0, 5).map((day) => {
              const label = new Date(`${day.date}T00:00:00`).toLocaleDateString('en-US', {
                weekday: 'short'
              });
              return (
                <div
                  key={day.date}
                  className="bg-white border border-slate-200/90 rounded-xl px-2.5 py-1.5 text-center min-w-[56px] shadow-sm"
                >
                  <div className="text-[10px] font-bold text-slate-500 uppercase">
                    {label}
                  </div>
                  <div className="my-1 flex justify-center">
                    <WeatherIcon icon={day.icon} size={14} />
                  </div>
                  <div className="text-[11px] font-bold text-slate-900">
                    {day.max}° <span className="text-slate-400">{day.min}°</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
