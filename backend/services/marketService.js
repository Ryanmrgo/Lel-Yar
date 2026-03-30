import { getSupabaseAdmin } from './supabaseAdmin.js';

function toNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value.replace(/,/g, '').trim());
  return 0;
}

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function getHistoricalMarketData(cropName, limit = 60) {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from('market_prices')
    .select('crop_name, price_per_unit, recorded_date, unit_type, market_location, region')
    .order('recorded_date', { ascending: true })
    .limit(limit);

  if (cropName) {
    query = query.eq('crop_name', cropName);
  }

  let { data, error } = await query;

  if (error && String(error.message || '').includes("Could not find the 'region' column")) {
    let fallbackQuery = supabase
      .from('market_prices')
      .select('crop_name, price_per_unit, recorded_date, unit_type, market_location')
      .order('recorded_date', { ascending: true })
      .limit(limit);

    if (cropName) {
      fallbackQuery = fallbackQuery.eq('crop_name', cropName);
    }

    const fallback = await fallbackQuery;
    data = (fallback.data ?? []).map((row) => ({ ...row, region: null }));
    error = fallback.error;
  }

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    crop_name: row.crop_name,
    price_per_unit: toNumber(row.price_per_unit),
    recorded_date: row.recorded_date,
    unit_type: row.unit_type,
    market_location: row.market_location,
    region: row.region,
  }));
}

export async function listAvailableCrops() {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('market_prices')
    .select('crop_name')
    .order('crop_name', { ascending: true });

  if (error) throw new Error(error.message);

  const unique = Array.from(new Set((data ?? []).map((row) => String(row.crop_name || '').trim()).filter(Boolean)));
  return unique;
}

export function predictNext7Days(cropName, historicalRows = []) {
  const cleaned = historicalRows
    .map((item) => ({
      date: item.recorded_date,
      price: toNumber(item.price_per_unit),
    }))
    .filter((item) => item.date && Number.isFinite(item.price) && item.price > 0)
    .slice(-30);

  const base = cleaned.length ? cleaned[cleaned.length - 1].price : 10000;
  const diffs = cleaned.slice(1).map((item, idx) => item.price - cleaned[idx].price);
  const avgDiff = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : 0;

  const anchorDate = cleaned.length
    ? cleaned[cleaned.length - 1].date
    : new Date().toISOString().slice(0, 10);

  const seasonalSeed = Math.max(1, cropName?.length || 5);

  const predictions = Array.from({ length: 7 }).map((_, i) => {
    const day = i + 1;
    const seasonal = Math.sin((day + seasonalSeed) * 0.7) * Math.max(base * 0.003, 20);
    const trend = avgDiff * day;
    const predicted = Math.max(0, Math.round(base + trend + seasonal));

    return {
      date: addDays(anchorDate, day),
      predicted_price: predicted,
    };
  });

  return {
    crop_name: cropName,
    baseline_price: Math.round(base),
    predictions,
    model_info: {
      name: 'lelya-market-v1',
      method: 'trend+seasonal-baseline',
      horizon_days: 7,
    },
  };
}
