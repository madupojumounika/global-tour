import { CURRENCIES } from '../constants/packages';

const WEATHER_CODE_MAP = {
  0: { label: 'Clear Sky', icon: 'sun' },
  1: { label: 'Mainly Clear', icon: 'sun' },
  2: { label: 'Partly Cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Foggy', icon: 'cloud' },
  48: { label: 'Rime Fog', icon: 'cloud' },
  51: { label: 'Light Drizzle', icon: 'rain' },
  53: { label: 'Moderate Drizzle', icon: 'rain' },
  55: { label: 'Dense Drizzle', icon: 'rain' },
  61: { label: 'Slight Rain', icon: 'rain' },
  63: { label: 'Moderate Rain', icon: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain' },
  71: { label: 'Light Snow', icon: 'snow' },
  73: { label: 'Moderate Snow', icon: 'snow' },
  75: { label: 'Heavy Snow', icon: 'snow' },
  80: { label: 'Rain Showers', icon: 'rain' },
  81: { label: 'Moderate Showers', icon: 'rain' },
  82: { label: 'Violent Showers', icon: 'rain' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm & Hail', icon: 'storm' },
  99: { label: 'Severe Thunderstorm', icon: 'storm' }
};

export function describeWeatherCode(code) {
  return WEATHER_CODE_MAP[code] || { label: 'Pleasant', icon: 'cloud-sun' };
}

export function formatCoordinates(lng, lat) {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

export function getOsmEmbedUrl(lat, lng, delta = 0.12) {
  const left = (lng - delta).toFixed(5);
  const bottom = (lat - delta * 0.7).toFixed(5);
  const right = (lng + delta).toFixed(5);
  const top = (lat + delta * 0.7).toFixed(5);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function getGoogleMapsUrl(lat, lng, queryText) {
  if (queryText) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryText)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function formatPrice(usdAmount, currencyCode = 'USD', rates = null) {
  const currency = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const rate = (rates && rates[currency.code]) || currency.fallbackRate;
  const converted = Math.round((Number(usdAmount) || 0) * rate);
  return `${currency.symbol}${converted.toLocaleString('en-US')}`;
}

export async function fetchExchangeRates() {
  try {
    const cached = sessionStorage.getItem('gt_fx_rates_v1');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < 3600000 && parsed.rates) {
        return { rates: parsed.rates, live: true };
      }
    }
  } catch {
  }

  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD');
    if (!res.ok) throw new Error('FX request failed');
    const data = await res.json();
    const rates = { USD: 1, ...data.rates };
    if (!rates.AED) rates.AED = CURRENCIES.AED.fallbackRate;
    try {
      sessionStorage.setItem('gt_fx_rates_v1', JSON.stringify({ timestamp: Date.now(), rates }));
    } catch {
    }
    return { rates, live: true, date: data.date };
  } catch {
    const fallback = Object.fromEntries(
      Object.entries(CURRENCIES).map(([k, v]) => [k, v.fallbackRate])
    );
    return { rates: fallback, live: false };
  }
}

export async function fetchLiveWeather(lat, lng) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather API unavailable');
  const data = await res.json();

  const current = data.current || {};
  const daily = data.daily || {};
  const forecast = (daily.time || []).map((date, idx) => ({
    date,
    max: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
    min: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
    ...describeWeatherCode(daily.weather_code?.[idx])
  }));

  return {
    temperature: Math.round(current.temperature_2m ?? 0),
    humidity: current.relative_humidity_2m ?? null,
    windSpeed: Math.round(current.wind_speed_10m ?? 0),
    timezone: data.timezone || '',
    ...describeWeatherCode(current.weather_code),
    forecast
  };
}

export async function fetchCountryInfo(countryName) {
  if (!countryName) return null;
  const queryName = countryName === 'United States' ? 'United States of America' : countryName;
  const res = await fetch(
    `https://restcountries.com/v3.1/name/${encodeURIComponent(queryName)}?fullText=true`
  );
  if (!res.ok) {
    const fallbackRes = await fetch(
      `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`
    );
    if (!fallbackRes.ok) return null;
    const fallbackData = await fallbackRes.json();
    return normalizeCountry(fallbackData?.[0]);
  }
  const data = await res.json();
  return normalizeCountry(data?.[0]);
}

function normalizeCountry(c) {
  if (!c) return null;
  const currencies = c.currencies
    ? Object.entries(c.currencies).map(
        ([code, val]) => `${val.name} (${code}${val.symbol ? ` ${val.symbol}` : ''})`
      )
    : [];
  const languages = c.languages ? Object.values(c.languages) : [];
  return {
    name: c.name?.common || '',
    officialName: c.name?.official || '',
    flagUrl: c.flags?.svg || c.flags?.png || '',
    capital: Array.isArray(c.capital) ? c.capital[0] : c.capital || 'N/A',
    region: c.subregion || c.region || '',
    population: c.population ? c.population.toLocaleString('en-US') : 'N/A',
    currencies: currencies.slice(0, 2).join(', ') || 'N/A',
    languages: languages.slice(0, 3).join(', ') || 'N/A',
    timezone: Array.isArray(c.timezones) ? c.timezones[0] : 'UTC',
    drivingSide: c.car?.side
      ? `${c.car.side.charAt(0).toUpperCase()}${c.car.side.slice(1)}`
      : 'Right'
  };
}

export async function searchGlobalPlaces(queryText) {
  if (!queryText || !queryText.trim()) return [];
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1&q=${encodeURIComponent(
    queryText.trim()
  )}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' }
  });
  if (!res.ok) throw new Error('Place search failed');
  const results = await res.json();
  return results.map((item) => ({
    placeId: item.place_id,
    name: item.name || item.display_name.split(',')[0],
    displayName: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    country: item.address?.country || '',
    type: item.type || item.class || 'Destination'
  }));
}

export async function fetchPlaceSummary(placeTitle) {
  if (!placeTitle) return null;
  const res = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(placeTitle)}`
  );
  if (!res.ok) return null;
  const data = await res.json();
  if (!data.extract) return null;
  return {
    title: data.title,
    description: data.description || '',
    extract: data.extract,
    thumbnail: data.thumbnail?.source || null,
    wikiUrl: data.content_urls?.desktop?.page || null
  };
}

export async function fetchNearbyLandmarks(lat, lng) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=12000&gslimit=8&format=json&origin=*`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.query?.geosearch || []).map((item) => ({
    pageId: item.pageid,
    title: item.title,
    distanceKm: (item.dist / 1000).toFixed(1),
    lat: item.lat,
    lng: item.lon,
    wikiUrl: `https://en.wikipedia.org/?curid=${item.pageid}`
  }));
}

export function buildCustomDestinationPackage({
  place,
  days = 5,
  dailyRateUsd = 220,
  landmarks = [],
  wikiSummary = null
}) {
  const cleanDays = Math.max(2, Math.min(21, Number(days) || 5));
  const nights = cleanDays - 1;
  const totalPerGuest = Math.round(cleanDays * dailyRateUsd);
  const landmarkNames = landmarks.map((l) => l.title);

  const itinerary = Array.from({ length: cleanDays }, (_, index) => {
    const dayNum = index + 1;
    if (dayNum === 1) {
      return {
        day: 1,
        title: `Arrival in ${place.name} & Local Orientation`,
        desc: `Arrive in ${place.name}${place.country ? `, ${place.country}` : ''}, check into your hotel, and enjoy an evening neighborhood walk.`
      };
    }
    if (dayNum === cleanDays) {
      return {
        day: cleanDays,
        title: `Morning Markets & Departure from ${place.name}`,
        desc: `Final breakfast, souvenir shopping, and transfer for your onward journey.`
      };
    }
    const spot = landmarkNames[index - 1];
    if (spot) {
      return {
        day: dayNum,
        title: `Explore ${spot} & Cultural District`,
        desc: `Guided visit around ${spot} followed by local cuisine and afternoon sightseeing in ${place.name}.`
      };
    }
    return {
      day: dayNum,
      title: `${place.name} Scenic & Culinary Discovery`,
      desc: `Full day exploring hidden gems, viewpoints, and regional specialties in ${place.name}.`
    };
  });

  return {
    id: `custom_${place.placeId || Date.now()}`,
    isCustom: true,
    title: `Custom ${place.name} Escape`,
    location: place.country ? `${place.name}, ${place.country}` : place.name,
    country: place.country || place.name,
    category: 'Custom World Trip',
    type: 'Custom',
    days: cleanDays,
    nights,
    price: totalPerGuest,
    image:
      wikiSummary?.thumbnail ||
      'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80',
    coordinates: [place.lng, place.lat],
    summary:
      wikiSummary?.extract ||
      `Tailored ${cleanDays}-day itinerary to ${place.name}, built from live coordinates and nearby landmarks.`,
    itinerary
  };
}
