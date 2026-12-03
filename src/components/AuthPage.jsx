import React, { useEffect, useState } from 'react';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Loader2,
  Globe
} from 'lucide-react';
import { signInTraveler, signUpTraveler } from '../services/storageService';

const AUTH_SLIDES = [
  {
    src: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=90',
    place: 'Paris, France'
  },
  {
    src: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1920&q=90',
    place: 'Machu Picchu, Peru'
  },
  {
    src: 'https://images.unsplash.com/photo-1476610182048-b716b8518aae?auto=format&fit=crop&w=1920&q=90',
    place: 'Reykjavik, Iceland'
  },
  {
    src: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1920&q=90',
    place: 'Rome, Italy'
  }
];

function AuthPage({
  initialMode = 'login',
  promptMessage,
  onAuthSuccess,
  onCancel
}) {
  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'login');
  const [slideIndex, setSlideIndex] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    setMode(initialMode === 'signup' ? 'signup' : 'login');
    setError('');
    setInfoMsg('');
  }, [initialMode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % AUTH_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter.');
        return;
      }
    }

    setLoading(true);
    try {
      const nextUser =
        mode === 'login'
          ? await signInTraveler({ email, password })
          : await signUpTraveler({ name: name.trim(), email, password });
      onAuthSuccess(nextUser);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-74px)] w-full overflow-hidden bg-neutral-950 flex flex-col justify-between py-8 px-4 sm:px-6">
      <div className="absolute inset-0 overflow-hidden">
        {AUTH_SLIDES.map((slide, idx) => {
          const isCurrent = slideIndex === idx;
          const isPrev = (slideIndex - 1 + AUTH_SLIDES.length) % AUTH_SLIDES.length === idx;
          return (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-all duration-[1400ms] ease-out ${
                isCurrent
                  ? 'opacity-100 translate-x-0 z-[1]'
                  : isPrev
                  ? 'opacity-0 -translate-x-10 z-0'
                  : 'opacity-0 translate-x-10 z-0'
              }`}
            >
              <img
                src={slide.src}
                alt={slide.place}
                className="w-full h-full object-cover animate-kenburns"
              />
            </div>
          );
        })}
        <div className="absolute inset-0 z-[2] bg-gradient-to-b from-black/35 via-black/20 to-black/50" />
      </div>

      <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 hover:text-blue-700 bg-white/95 hover:bg-white backdrop-blur-md px-4 py-2.5 rounded-xl shadow-lg"
        >
          <ArrowLeft size={14} />
          Back to Destinations
        </button>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto my-8">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl text-white">
              <Globe size={18} />
            </div>
            <span className="text-base font-extrabold tracking-tight text-slate-900">
              GLOBAL<span className="text-blue-600">TOUR</span>
            </span>
          </div>

          {promptMessage && (
            <div className="mb-5 bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold px-4 py-3 rounded-2xl flex items-center gap-2.5">
              <ShieldCheck size={16} className="text-blue-600 shrink-0" />
              <span>{promptMessage}</span>
            </div>
          )}

          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setInfoMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                mode === 'login'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setInfoMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                mode === 'signup'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="text-2xl font-display font-bold text-slate-900 mb-1">
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </h1>
          <p className="text-xs text-slate-500 mb-5">
            {mode === 'login'
              ? 'Access your saved trips and reservations.'
              : 'Join to reserve destinations and save your itinerary.'}
          </p>

          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold px-4 py-3 rounded-xl">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Mounika Sharma"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="traveler@example.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold uppercase text-slate-600">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMsg(
                        email.trim()
                          ? `If an account exists for ${email.trim()}, contact support or create a new account.`
                          : 'Enter your email above first, or switch to Create Account.'
                      )
                    }
                    className="text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-11 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer font-medium">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-blue-600 rounded"
                  />
                  Keep me signed in
                </label>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-blue-600 hover:underline font-bold"
                >
                  New here? Create account
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 disabled:opacity-60 mt-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <span>{mode === 'login' ? 'Sign In' : 'Create Traveler Account'}</span>
            </button>
          </form>
        </div>
      </div>

      <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between text-white">
        <div className="inline-flex items-center gap-1.5 bg-black/40 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-semibold">
          <MapPin size={13} className="text-amber-300" />
          <span>{AUTH_SLIDES[slideIndex].place}</span>
        </div>

        <div className="flex items-center gap-2">
          {AUTH_SLIDES.map((slide, idx) => (
            <button
              key={slide.place}
              type="button"
              onClick={() => setSlideIndex(idx)}
              aria-label={`Show ${slide.place}`}
              className={`h-2 rounded-full transition-all ${
                slideIndex === idx ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default AuthPage;
