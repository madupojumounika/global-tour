import React from 'react';
import {
  MapPin,
  Star,
  Map as MapIcon,
  Heart,
  Clock,
  ArrowRight,
  Eye
} from 'lucide-react';
import { formatPrice } from '../services/travelApis';

function PackageCard({
  pkg,
  currency,
  rates,
  isSaved,
  onToggleSave,
  onViewDetails,
  onBook,
  onViewMap
}) {
  const discountPct = pkg.originalPrice
    ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)
    : 0;

  return (
    <article className="group bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-blue-500/60 shadow-sm hover:shadow-xl hover:shadow-blue-900/10 transition-all duration-300 flex flex-col h-full">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
        <img
          src={pkg.image}
          alt={pkg.title}
          loading="lazy"
          onClick={() => onViewDetails(pkg)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 cursor-pointer"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-slate-900 shadow-sm">
            {pkg.type}
          </span>
          <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Clock size={10} />
            {pkg.days} Days
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(pkg.id)}
          aria-label={isSaved ? 'Remove from saved destinations' : 'Save destination'}
          className={`absolute top-3.5 right-3.5 p-2.5 rounded-full backdrop-blur-md border transition-all active:scale-90 ${
            isSaved
              ? 'bg-rose-500 border-rose-400 text-white shadow-md'
              : 'bg-white/90 border-white text-slate-700 hover:text-rose-500'
          }`}
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
          <div>
            {discountPct > 0 && (
              <span className="inline-block bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-md mb-1">
                SAVE {discountPct}%
              </span>
            )}
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-white drop-shadow">
                {formatPrice(pkg.price, currency, rates)}
              </span>
              {pkg.originalPrice && (
                <span className="text-xs text-slate-200/85 line-through">
                  {formatPrice(pkg.originalPrice, currency, rates)}
                </span>
              )}
              <span className="text-[10px] text-slate-200 font-medium">/ guest</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewMap(pkg)}
            title="View interactive map & live weather"
            className="bg-white/95 hover:bg-blue-600 text-slate-800 hover:text-white p-2.5 rounded-xl shadow-md transition-colors"
          >
            <MapIcon size={16} />
          </button>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-amber-500">
            <Star size={14} fill="currentColor" />
            <span className="text-xs font-extrabold text-slate-900">{pkg.rating}</span>
            <span className="text-[11px] text-slate-500">({pkg.reviewsCount})</span>
          </div>
          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full uppercase">
            {pkg.category}
          </span>
        </div>

        <h3
          onClick={() => onViewDetails(pkg)}
          className="text-lg font-extrabold text-slate-900 mb-1 leading-snug group-hover:text-blue-600 transition-colors cursor-pointer"
        >
          {pkg.title}
        </h3>
        <p className="text-slate-500 font-semibold text-xs mb-3 flex items-center gap-1">
          <MapPin size={12} className="text-blue-600 shrink-0" />
          <span className="truncate">{pkg.location}</span>
        </p>

        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-5">
          {pkg.summary}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onViewDetails(pkg)}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Eye size={14} />
            Details
          </button>
          <button
            type="button"
            onClick={() => onBook(pkg)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 active:scale-95"
          >
            <span>Reserve</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default PackageCard;
