import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  Users,
  ChevronDown,
  ChevronUp,
  Trash2,
  Printer,
  CheckCircle2,
  Compass,
  Heart,
  Map as MapIcon,
  Lock
} from 'lucide-react';
import { formatPrice } from '../services/travelApis';
import PackageCard from './PackageCard';

function TripsView({
  mode,
  user,
  bookings,
  savedPackages,
  currency,
  rates,
  wishlistIds,
  onToggleSave,
  onViewDetails,
  onBook,
  onViewMap,
  onDeleteBooking,
  onBrowseExplore,
  onOpenLogin,
  onOpenSignup
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [confirmCancelId, setConfirmCancelId] = useState(null);

  if (mode === 'saved') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-rose-600">
              Personal Bucket List
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mt-1">
              Saved Destinations
            </h2>
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {savedPackages.length} destination{savedPackages.length === 1 ? '' : 's'} saved
          </p>
        </div>

        {savedPackages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                currency={currency}
                rates={rates}
                isSaved={wishlistIds.includes(pkg.id)}
                onToggleSave={onToggleSave}
                onViewDetails={onViewDetails}
                onBook={onBook}
                onViewMap={onViewMap}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border-2 border-dashed border-slate-300 rounded-3xl bg-white">
            <Heart size={44} className="mx-auto text-slate-400 mb-4" />
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">No saved destinations yet</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
              Tap the heart icon on any tour package to build your personal travel bucket list.
            </p>
            <button
              type="button"
              onClick={onBrowseExplore}
              className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl font-bold text-xs uppercase tracking-wider"
            >
              Explore Packages
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
            Traveler Dashboard
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mt-1">
            My Trips &amp; Itineraries
          </h2>
        </div>
        {bookings.length > 0 && (
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 self-start sm:self-auto shadow-sm"
          >
            <Printer size={14} /> Print All Itineraries
          </button>
        )}
      </div>

      {!user || user.isGuest ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-300 rounded-3xl bg-white px-4">
          <Lock size={44} className="mx-auto text-blue-600 mb-4" />
          <h3 className="text-xl font-extrabold text-slate-900 mb-2">
            Sign in to view &amp; book your trips
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
            Create an account or sign in to reserve curated or custom destinations and access your personal trip itineraries anytime.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenLogin}
              className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 px-7 py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onOpenSignup}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-md"
            >
              Create Account
            </button>
          </div>
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-5">
          {bookings.map((b) => {
            const isExpanded = expandedId === b.id;
            const totalGuests = (b.adults || 1) + (b.children || 0);
            return (
              <div
                key={b.id}
                className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:border-blue-400 transition-colors"
              >
                <div className="p-5 sm:p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
                  <img
                    src={b.image}
                    alt={b.title}
                    className="w-full md:w-48 h-36 object-cover rounded-2xl shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-800 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase">
                        <CheckCircle2 size={11} /> {b.status || 'Confirmed'}
                      </span>
                      {b.bookingRef && (
                        <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                          Ref: {b.bookingRef}
                        </span>
                      )}
                      <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider">
                        {b.type}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 truncate">
                      {b.title}
                    </h3>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-2 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="text-blue-600" /> {b.location}
                      </span>
                      {b.travelDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-blue-600" /> {b.travelDate}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Users size={13} className="text-blue-600" /> {totalGuests}{' '}
                        {totalGuests === 1 ? 'Traveler' : 'Travelers'}
                      </span>
                    </div>

                    {b.roomTier && (
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Tier: <strong className="text-slate-800">{b.roomTier}</strong>
                        {b.travelerName ? ` • Lead: ${b.travelerName}` : ''}
                      </p>
                    )}
                  </div>

                  <div className="w-full md:w-auto flex md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 border-slate-200 pt-4 md:pt-0">
                    <div className="text-left md:text-right">
                      <div className="text-[10px] uppercase text-slate-500 font-bold">
                        Estimated Total
                      </div>
                      <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        {formatPrice(b.price || 0, currency, rates)}
                      </div>
                    </div>

                    <div className="no-print flex flex-wrap items-center gap-2">
                      {b.coordinates && (
                        <button
                          type="button"
                          onClick={() => onViewMap(b)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                        >
                          <MapIcon size={13} /> Map
                        </button>
                      )}
                      {b.itinerary?.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : b.id)}
                          className="bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          Schedule
                        </button>
                      )}
                      {confirmCancelId === b.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBooking(b.id);
                              setConfirmCancelId(null);
                            }}
                            className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-2 rounded-xl text-xs font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="bg-slate-200 text-slate-800 px-2.5 py-2 rounded-xl text-xs font-bold"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(b.id)}
                          className="text-rose-600 hover:text-rose-700 p-2 rounded-xl hover:bg-rose-50"
                          title="Cancel booking"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isExpanded && b.itinerary?.length > 0 && (
                  <div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
                    <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-3">
                      Day-by-Day Itinerary
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {b.itinerary.map((step) => (
                        <div
                          key={step.day}
                          className="bg-white border border-slate-200 rounded-xl p-3 flex gap-3"
                        >
                          <span className="text-[11px] font-extrabold text-blue-600 shrink-0">
                            Day {step.day}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-slate-900">{step.title}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">{step.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-slate-300 rounded-3xl bg-white">
          <Compass size={48} className="mx-auto text-slate-400 mb-4" />
          <h3 className="text-xl font-extrabold text-slate-900 mb-2">Your bags aren’t packed yet!</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
            Browse curated tours or search any destination worldwide in World Search to build and reserve your itinerary.
          </p>
          <button
            type="button"
            onClick={onBrowseExplore}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-md"
          >
            Start Browsing Trips
          </button>
        </div>
      )}
    </section>
  );
}

export default TripsView;
