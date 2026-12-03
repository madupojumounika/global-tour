import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Plane,
  Hotel,
  Utensils,
  Ticket,
  Shield,
  ArrowRight,
  Compass
} from 'lucide-react';
import { PACKAGES } from '../constants/packages';
import { formatPrice } from '../services/travelApis';

const STYLES = [
  { id: 'budget', label: 'Smart Explorer', stayPerNight: 65, foodPerDay: 35, activitiesPerDay: 25, desc: 'Boutique hostels & street food' },
  { id: 'comfort', label: 'Comfort 4-Star', stayPerNight: 165, foodPerDay: 70, activitiesPerDay: 55, desc: '4-star hotels & guided tours' },
  { id: 'luxury', label: 'Luxury Collection', stayPerNight: 420, foodPerDay: 150, activitiesPerDay: 130, desc: '5-star resorts & private transfers' }
];

function BudgetPlanner({ currency, rates, onOpenPackage }) {
  const [selectedPkgId, setSelectedPkgId] = useState(PACKAGES[0].id);
  const [travelers, setTravelers] = useState(2);
  const [days, setDays] = useState(7);
  const [styleId, setStyleId] = useState('comfort');
  const [includeFlights, setIncludeFlights] = useState(true);

  const selectedPkg = useMemo(
    () => PACKAGES.find((p) => p.id === selectedPkgId) || PACKAGES[0],
    [selectedPkgId]
  );

  const style = STYLES.find((s) => s.id === styleId) || STYLES[1];

  const breakdown = useMemo(() => {
    const nights = Math.max(1, days - 1);
    const rooms = Math.ceil(travelers / 2);
    const regionalFactor = selectedPkg.category === 'Domestic' ? 0.55 : 1;

    const flightsUsd = includeFlights
      ? (selectedPkg.category === 'Domestic' ? 180 : 780) * travelers
      : 0;
    const staysUsd = Math.round(style.stayPerNight * regionalFactor * nights * rooms);
    const foodUsd = Math.round(style.foodPerDay * regionalFactor * days * travelers);
    const activitiesUsd = Math.round(style.activitiesPerDay * regionalFactor * days * travelers);
    const bufferUsd = Math.round((flightsUsd + staysUsd + foodUsd + activitiesUsd) * 0.1);
    const totalUsd = flightsUsd + staysUsd + foodUsd + activitiesUsd + bufferUsd;

    return {
      flightsUsd,
      staysUsd,
      foodUsd,
      activitiesUsd,
      bufferUsd,
      totalUsd,
      perPersonUsd: Math.round(totalUsd / travelers)
    };
  }, [selectedPkg, travelers, days, style, includeFlights]);

  const rows = [
    { label: 'Estimated Flights', value: breakdown.flightsUsd, icon: Plane, color: 'text-sky-600', bg: 'bg-sky-500' },
    { label: 'Accommodation', value: breakdown.staysUsd, icon: Hotel, color: 'text-blue-600', bg: 'bg-blue-600' },
    { label: 'Dining & Local Cafes', value: breakdown.foodUsd, icon: Utensils, color: 'text-amber-600', bg: 'bg-amber-500' },
    { label: 'Tours & Tickets', value: breakdown.activitiesUsd, icon: Ticket, color: 'text-rose-600', bg: 'bg-rose-500' },
    { label: 'Visa / Transit Buffer (10%)', value: breakdown.bufferUsd, icon: Shield, color: 'text-indigo-600', bg: 'bg-indigo-600' }
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="mb-10">
        <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600 inline-flex items-center gap-1.5">
          <Calculator size={14} /> Real-Time Currency Budget Analyzer
        </span>
        <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mt-1">
          Plan Your Trip Budget
        </h2>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Estimate your total travel cost across flights, stays, dining, and activities—converted live into {currency}.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Destination
            </label>
            <select
              value={selectedPkgId}
              onChange={(e) => {
                const next = PACKAGES.find((p) => p.id === e.target.value);
                setSelectedPkgId(e.target.value);
                if (next) setDays(next.days);
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600"
            >
              {PACKAGES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} — {p.location} ({p.category})
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-slate-500 uppercase">Trip Duration</span>
                <span className="text-blue-600">{days} Days</span>
              </div>
              <input
                type="range"
                min={3}
                max={21}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-slate-500 uppercase">Travelers</span>
                <span className="text-blue-600">{travelers} {travelers === 1 ? 'Guest' : 'Guests'}</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Travel Style
            </label>
            <div className="grid sm:grid-cols-3 gap-3">
              {STYLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStyleId(item.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    styleId === item.id
                      ? 'bg-blue-50 border-blue-600 text-slate-900 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-extrabold">{item.label}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-4 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-slate-900">Include Round-Trip Flight Estimate</div>
              <div className="text-[11px] text-slate-500">
                Toggle off if you already booked flights or points
              </div>
            </div>
            <input
              type="checkbox"
              checked={includeFlights}
              onChange={(e) => setIncludeFlights(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
          </label>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Estimated Total ({currency})
            </div>
            <div className="text-4xl font-extrabold text-slate-900 mt-1">
              {formatPrice(breakdown.totalUsd, currency, rates)}
            </div>
            <p className="text-xs text-blue-600 font-bold mt-1">
              ≈ {formatPrice(breakdown.perPersonUsd, currency, rates)} per traveler
            </p>

            <div className="mt-6 space-y-3.5">
              {rows.map((row) => {
                const Icon = row.icon;
                const pct = breakdown.totalUsd
                  ? Math.round((row.value / breakdown.totalUsd) * 100)
                  : 0;
                return (
                  <div key={row.label}>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-700 flex items-center gap-1.5 font-semibold">
                        <Icon size={13} className={row.color} />
                        {row.label}
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {formatPrice(row.value, currency, rates)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${row.bg} rounded-full transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-blue-800 uppercase mb-1">
                <Compass size={13} /> Curated Package Comparison
              </div>
              <p className="text-xs text-slate-700">
                Our <strong>{selectedPkg.title}</strong> package starts at{' '}
                <strong className="text-slate-900">
                  {formatPrice(selectedPkg.price, currency, rates)}
                </strong>{' '}
                / guest with hotels &amp; guided tours included.
              </p>
              <button
                type="button"
                onClick={() => onOpenPackage(selectedPkg)}
                className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                View {selectedPkg.title} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BudgetPlanner;
