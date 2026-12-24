/**
 * Lightweight helpers (weather, USD/PHP, peso formatting) split out of api.ts
 * so the initial bundle (Layout renders on every page) does not drag the
 * budget-scope/procurement/hearings client code into the homepage chunk.
 * api.ts re-exports these for existing imports.
 *
 * Weather and USD/PHP are read from daily-synced local snapshots
 * (/qc-data/weather-qc.json, /qc-data/forex-usd-php.json) so we don't hit
 * external APIs per visitor. A live-fetch fallback is kept only for local dev
 * before the first sync.
 */

export interface WeatherDay {
  date: string;
  maxC: number;
  minC: number;
  label: string;
}

export interface WeatherNow {
  tempC: number;
  humidity: number;
  windKmh: number;
  label: string;
  daily: WeatherDay[];
}

export function weatherLabel(code: number): string {
  if (code === 0) return 'Clear';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Foggy';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code >= 66 && code <= 67) return 'Freezing rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return '—';
}

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
  };
}

async function fetchWeather(): Promise<WeatherNow> {
  // Prefer the daily-synced local snapshot (no per-visitor external call).
  try {
    const snap = await fetch('/qc-data/weather-qc.json', { headers: { accept: 'application/json' } });
    if (snap.ok) return (await snap.json()) as WeatherNow;
  } catch {
    /* fall through to live */
  }
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=14.6509&longitude=121.0486' +
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FManila&forecast_days=7';
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
  const j = (await res.json()) as OpenMeteoResponse;
  return {
    tempC: j.current.temperature_2m,
    humidity: j.current.relative_humidity_2m,
    windKmh: j.current.wind_speed_10m,
    label: weatherLabel(j.current.weather_code),
    daily: j.daily.time.map((date, i) => ({
      date,
      maxC: j.daily.temperature_2m_max[i],
      minC: j.daily.temperature_2m_min[i],
      label: weatherLabel(j.daily.weather_code[i]),
    })),
  };
}

export interface UsdPhp {
  rate: number;
  updated: string;
}

async function fetchUsdPhp(): Promise<UsdPhp> {
  try {
    const snap = await fetch('/qc-data/forex-usd-php.json', { headers: { accept: 'application/json' } });
    if (snap.ok) return (await snap.json()) as UsdPhp;
  } catch {
    /* fall through to live */
  }
  const res = await fetch('https://open.er-api.com/v6/latest/USD', {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Exchange-rate request failed (${res.status})`);
  const j = (await res.json()) as { rates?: { PHP?: number }; time_last_update_utc?: string };
  const rate = j.rates?.PHP;
  if (typeof rate !== 'number') throw new Error('PHP rate missing from response');
  return { rate, updated: j.time_last_update_utc ?? '' };
}

/** Shared promise cache with TTL; failures are evicted so a retry refetches. */
function memoised<T>(fn: () => Promise<T>, ttlMs: number): () => Promise<T> {
  let entry: { promise: Promise<T>; ts: number } | null = null;
  return () => {
    if (!entry || Date.now() - entry.ts > ttlMs) {
      const promise = fn();
      entry = { promise, ts: Date.now() };
      promise.catch(() => {
        if (entry?.promise === promise) entry = null;
      });
    }
    return entry.promise;
  };
}

/** Snapshot is refreshed daily; a 30-min in-memory cache is plenty per visit. */
export const getWeather = memoised(fetchWeather, 30 * 60 * 1000);
export const getUsdPhp = memoised(fetchUsdPhp, 60 * 60 * 1000);

/* ---------- Formatting ---------- */

export function formatPhp(value: number): string {
  return `₱${Math.round(value).toLocaleString('en-PH')}`;
}

export function formatCompactPhp(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1e12) return `₱${(value / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `₱${(value / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `₱${(value / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `₱${(value / 1e3).toFixed(1)}K`;
  return formatPhp(value);
}
