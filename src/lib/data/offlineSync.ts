import { supabase } from '../supabase';

const MARKET_CACHE_KEY = 'lelya.cache.market_prices';
const WEATHER_CACHE_KEY = 'lelya.cache.weather_cache';
const SYNC_META_KEY = 'lelya.cache.sync_meta';
const backendBaseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  'http://localhost:4000';

const defaultWeatherLat = Number(process.env.PUBLIC_DEFAULT_WEATHER_LAT || '16.8661');
const defaultWeatherLon = Number(process.env.PUBLIC_DEFAULT_WEATHER_LON || '96.1951');

export type CachedMarketPrice = {
  crop_name: string;
  price: number;
  unit_type: string;
  market_location: string;
  recorded_date: string;
  region?: string | null;
};

export type CachedWeather = {
  region: string;
  forecast_data: Array<{
    date: string;
    temp_high_c: number;
    temp_low_c: number;
    humidity_pct: number;
    rain_probability: number;
    weather_main: string;
    weather_description: string;
  }>;
  updated_at: string;
};

export type SyncResult = {
  source: 'online' | 'offline';
  marketCount: number;
  weatherCount: number;
  updatedAt: string;
  warnings: string[];
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value);
  return 0;
}

async function fetchWeatherFromBackend(): Promise<CachedWeather[]> {
  const url = `${backendBaseUrl}/api/weather?lat=${defaultWeatherLat}&lon=${defaultWeatherLon}`;
  const res = await fetch(url);
  if (!res.ok) {
    const details = await res.text();
    throw new Error(`backend weather failed (${res.status}): ${details}`);
  }

  const payload = (await res.json()) as {
    forecast?: Array<{
      date?: string;
      temp_high_c?: number;
      temp_low_c?: number;
      humidity_pct?: number;
      rain_probability?: number;
      weather_main?: string;
      weather_description?: string;
    }>;
  };

  const forecast = (payload.forecast ?? []).map((item) => ({
    date: String(item.date ?? ''),
    temp_high_c: toNumber(item.temp_high_c),
    temp_low_c: toNumber(item.temp_low_c),
    humidity_pct: toNumber(item.humidity_pct),
    rain_probability: toNumber(item.rain_probability),
    weather_main: String(item.weather_main ?? 'Unknown'),
    weather_description: String(item.weather_description ?? 'Unknown'),
  }));

  return [
    {
      region: 'Yangon',
      forecast_data: forecast,
      updated_at: new Date().toISOString(),
    },
  ];
}

export function getCachedMarketPrices(): CachedMarketPrice[] {
  return readJson<CachedMarketPrice[]>(MARKET_CACHE_KEY, []);
}

export function getCachedWeather(): CachedWeather[] {
  return readJson<CachedWeather[]>(WEATHER_CACHE_KEY, []);
}

export function getLastSyncMeta(): { updatedAt: string; source: 'online' | 'offline' } | null {
  return readJson<{ updatedAt: string; source: 'online' | 'offline' } | null>(SYNC_META_KEY, null);
}

export async function syncMarketAndWeather(region?: string): Promise<SyncResult> {
  const now = new Date().toISOString();
  const warnings: string[] = [];

  if (!navigator.onLine) {
    writeJson(SYNC_META_KEY, { updatedAt: now, source: 'offline' as const });
    return {
      source: 'offline',
      marketCount: getCachedMarketPrices().length,
      weatherCount: getCachedWeather().length,
      updatedAt: now,
      warnings,
    };
  }

  let market: CachedMarketPrice[] = getCachedMarketPrices();
  let weather: CachedWeather[] = getCachedWeather();

  const marketQuery = supabase.from('market_prices').select('*').order('recorded_date', { ascending: false }).limit(50);
  const [marketRes, weatherBackendRes] = await Promise.all([
    marketQuery,
    fetchWeatherFromBackend().then((data) => ({ data, error: null as null })).catch((error: Error) => ({
      data: null as CachedWeather[] | null,
      error,
    })),
  ]);

  if (marketRes.error) {
    warnings.push(`market_prices sync failed: ${marketRes.error.message}`);
  } else {
    market = (marketRes.data ?? []).map((row: Record<string, unknown>) => ({
      crop_name: String(row.crop_name ?? 'Unknown'),
      price: toNumber(row.price_per_unit ?? row.price ?? 0),
      unit_type: String(row.unit_type ?? 'unit'),
      market_location: String(row.market_location ?? row.region ?? 'Unknown'),
      recorded_date: String(row.recorded_date ?? row.date ?? now.slice(0, 10)),
      region: (row.region as string | null | undefined) ?? null,
    }));
    if (region) {
      market = market.filter((item) => !item.region || item.region === region || item.market_location === region);
    }
    writeJson(MARKET_CACHE_KEY, market);
  }

  if (weatherBackendRes.error) {
    warnings.push(`weather backend sync failed: ${weatherBackendRes.error.message}`);

    const weatherQuery = await supabase
      .from('weather_cache')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(10);

    if (weatherQuery.error) {
      warnings.push(`weather_cache fallback failed: ${weatherQuery.error.message}`);
    } else {
      weather = (weatherQuery.data ?? []).map((row: Record<string, unknown>) => ({
        region: String(row.region ?? 'Unknown'),
        forecast_data: Array.isArray(row.forecast_data) ? (row.forecast_data as CachedWeather[number]['forecast_data']) : [],
        updated_at: String(row.updated_at ?? now),
      }));
      if (region) {
        weather = weather.filter((item) => item.region === region);
      }
      writeJson(WEATHER_CACHE_KEY, weather);
    }
  } else {
    weather = weatherBackendRes.data ?? [];
    if (region) {
      weather = weather.filter((item) => item.region === region);
    }
    writeJson(WEATHER_CACHE_KEY, weather);
  }

  writeJson(SYNC_META_KEY, { updatedAt: now, source: 'online' as const });

  return {
    source: 'online',
    marketCount: market.length,
    weatherCount: weather.length,
    updatedAt: now,
    warnings,
  };
}
