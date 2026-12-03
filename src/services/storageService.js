const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

const TOKEN_KEY = 'gt_auth_token_v1';
const LOCAL_USER_KEY = 'gt_local_user_v1';
const LOCAL_GUEST_ID_KEY = 'gt_guest_id_v1';
const LOCAL_BOOKINGS_KEY = 'gt_local_bookings_v1';
const LOCAL_WISHLIST_KEY = 'gt_local_wishlist_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
  }
}

function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
  }
}

export function getOrCreateGuestId() {
  try {
    let id = localStorage.getItem(LOCAL_GUEST_ID_KEY);
    if (!id) {
      id = `guest_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(LOCAL_GUEST_ID_KEY, id);
    }
    return id;
  } catch {
    return 'guest_default';
  }
}

export function getOrCreateGuestUser() {
  const existing = readJson(LOCAL_USER_KEY, null);
  if (existing) return existing;
  const guest = {
    uid: getOrCreateGuestId(),
    displayName: 'Global Explorer',
    email: '',
    isGuest: true,
    provider: 'local'
  };
  writeJson(LOCAL_USER_KEY, guest);
  return guest;
}

async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    'x-guest-id': getOrCreateGuestId(),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function checkBackendStatus() {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) return { serverOnline: false, databaseConnected: false };
    const data = await res.json();
    return {
      serverOnline: Boolean(data.ok),
      databaseConnected: data.database === 'connected'
    };
  } catch {
    return { serverOnline: false, databaseConnected: false };
  }
}

export function subscribeAuth(callback) {
  let cancelled = false;
  const token = getAuthToken();

  if (token) {
    apiFetch('/api/auth/me')
      .then((data) => {
        if (!cancelled && data.user) {
          writeJson(LOCAL_USER_KEY, data.user);
          callback(data.user);
        }
      })
      .catch((err) => {
        if (err.status === 401) {
          setAuthToken('');
        }
        if (!cancelled) {
          callback(getOrCreateGuestUser());
        }
      });
  } else {
    callback(getOrCreateGuestUser());
  }

  return () => {
    cancelled = true;
  };
}

export async function signInTraveler({ email, password }) {
  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    setAuthToken(data.token);
    writeJson(LOCAL_USER_KEY, data.user);
    return data.user;
  } catch (err) {
    // Only fall back to local profile if backend/DB is unreachable (503 or network error)
    if (err.status && err.status !== 503) {
      throw err;
    }
    const localUser = {
      uid: `local_${btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`,
      displayName: email.split('@')[0],
      email,
      isGuest: false,
      provider: 'local'
    };
    writeJson(LOCAL_USER_KEY, localUser);
    return localUser;
  }
}

export async function signUpTraveler({ name, email, password }) {
  try {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    setAuthToken(data.token);
    writeJson(LOCAL_USER_KEY, data.user);
    return data.user;
  } catch (err) {
    if (err.status && err.status !== 503) {
      throw err;
    }
    const localUser = {
      uid: `local_${btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`,
      displayName: name || email.split('@')[0],
      email,
      isGuest: false,
      provider: 'local'
    };
    writeJson(LOCAL_USER_KEY, localUser);
    return localUser;
  }
}

export async function signOutTraveler() {
  setAuthToken('');
  try {
    localStorage.removeItem(LOCAL_USER_KEY);
  } catch {
  }
  return getOrCreateGuestUser();
}

function getUserBookingsKey(uid) {
  return `${LOCAL_BOOKINGS_KEY}_${uid}`;
}

export function subscribeBookings(user, callback) {
  if (!user || user.isGuest || !user.uid) {
    callback([]);
    return () => {};
  }

  let cancelled = false;
  const storageKey = getUserBookingsKey(user.uid);

  apiFetch('/api/bookings')
    .then((data) => {
      if (!cancelled && Array.isArray(data.bookings)) {
        writeJson(storageKey, data.bookings);
        callback(data.bookings);
      }
    })
    .catch(() => {
      if (!cancelled) {
        callback(readJson(storageKey, []));
      }
    });

  return () => {
    cancelled = true;
  };
}

export async function createBooking(user, bookingPayload) {
  if (!user || user.isGuest || !user.uid) {
    throw new Error('Please sign in or create an account to confirm your reservation.');
  }

  const storageKey = getUserBookingsKey(user.uid);

  try {
    const data = await apiFetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingPayload)
    });
    const created = data.booking;
    const current = readJson(storageKey, []);
    writeJson(storageKey, [created, ...current.filter((b) => b.id !== created.id)]);
    return created;
  } catch (err) {
    if (err.status && err.status !== 503) {
      throw err;
    }
    const refCode = `GT-${new Date().getFullYear()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;
    const localRecord = {
      id: `bk_${Date.now()}`,
      ...bookingPayload,
      bookingRef: refCode,
      userId: user.uid,
      bookedAt: Date.now(),
      status: 'Confirmed'
    };
    const current = readJson(storageKey, []);
    writeJson(storageKey, [localRecord, ...current]);
    return localRecord;
  }
}

export async function removeBooking(user, bookingId) {
  if (!user || user.isGuest || !user.uid) return;
  const storageKey = getUserBookingsKey(user.uid);
  const current = readJson(storageKey, []);
  writeJson(
    storageKey,
    current.filter((b) => b.id !== bookingId)
  );

  try {
    await apiFetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
      method: 'DELETE'
    });
  } catch {
  }
}

export function subscribeWishlist(uid, callback) {
  let cancelled = false;

  apiFetch('/api/wishlist')
    .then((data) => {
      if (!cancelled && Array.isArray(data.ids)) {
        writeJson(LOCAL_WISHLIST_KEY, data.ids);
        callback(data.ids);
      }
    })
    .catch(() => {
      if (!cancelled) {
        callback(readJson(LOCAL_WISHLIST_KEY, []));
      }
    });

  return () => {
    cancelled = true;
  };
}

export async function saveWishlistIds(uid, ids) {
  writeJson(LOCAL_WISHLIST_KEY, ids);
  try {
    await apiFetch('/api/wishlist', {
      method: 'PUT',
      body: JSON.stringify({ ids })
    });
  } catch {
  }
}
