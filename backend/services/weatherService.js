function normalizeOneCallDaily(daily = []) {
  return daily.slice(0, 7).map((item) => ({
    date: new Date((item.dt ?? 0) * 1000).toISOString().slice(0, 10),
    temp_high_c: Number(item?.temp?.max ?? 0),
    temp_low_c: Number(item?.temp?.min ?? 0),
    humidity_pct: Number(item?.humidity ?? 0),
    rain_probability: Number(item?.pop ?? 0),
    wind_speed_kmh: Math.round(Number(item?.wind_speed ?? 0) * 3.6),
    weather_main: item?.weather?.[0]?.main ?? 'Unknown',
    weather_description: item?.weather?.[0]?.description ?? 'Unknown',
  }));
}

function normalizeForecastList(list = []) {
  const byDate = new Map();

  for (const item of list) {
    const date = new Date((item.dt ?? 0) * 1000).toISOString().slice(0, 10);
    const current = byDate.get(date) || {
      date,
      temp_high_c: -Infinity,
      temp_low_c: Infinity,
      humidity_sum: 0,
      humidity_count: 0,
      rain_probability: 0,
      wind_speed_kmh: 0,
      weather_main: 'Unknown',
      weather_description: 'Unknown',
    };

    const tempMax = Number(item?.main?.temp_max ?? item?.main?.temp ?? 0);
    const tempMin = Number(item?.main?.temp_min ?? item?.main?.temp ?? 0);
    const humidity = Number(item?.main?.humidity ?? 0);
    const pop = Number(item?.pop ?? 0);
    const windKmh = Math.round(Number(item?.wind?.speed ?? 0) * 3.6);

    current.temp_high_c = Math.max(current.temp_high_c, tempMax);
    current.temp_low_c = Math.min(current.temp_low_c, tempMin);
    current.humidity_sum += humidity;
    current.humidity_count += 1;
    current.rain_probability = Math.max(current.rain_probability, pop);
    current.wind_speed_kmh = Math.max(current.wind_speed_kmh, windKmh);
    current.weather_main = item?.weather?.[0]?.main ?? current.weather_main;
    current.weather_description = item?.weather?.[0]?.description ?? current.weather_description;

    byDate.set(date, current);
  }

  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 7)
    .map((item) => ({
      date: item.date,
      temp_high_c: Number.isFinite(item.temp_high_c) ? item.temp_high_c : 0,
      temp_low_c: Number.isFinite(item.temp_low_c) ? item.temp_low_c : 0,
      humidity_pct: item.humidity_count ? Math.round(item.humidity_sum / item.humidity_count) : 0,
      rain_probability: item.rain_probability,
      wind_speed_kmh: item.wind_speed_kmh,
      weather_main: item.weather_main,
      weather_description: item.weather_description,
    }));
}

function mapWeatherCodeToText(code) {
  const n = Number(code);
  if (n === 0) return { main: 'Clear', description: 'clear sky' };
  if ([1, 2, 3].includes(n)) return { main: 'Clouds', description: 'partly cloudy' };
  if ([45, 48].includes(n)) return { main: 'Mist', description: 'foggy' };
  if ([51, 53, 55, 56, 57].includes(n)) return { main: 'Drizzle', description: 'drizzle' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(n)) return { main: 'Rain', description: 'rain' };
  if ([71, 73, 75, 77, 85, 86].includes(n)) return { main: 'Snow', description: 'snow' };
  if ([95, 96, 99].includes(n)) return { main: 'Storm', description: 'thunderstorm' };
  return { main: 'Unknown', description: 'unknown weather' };
}

async function fetchFromOpenMeteo(lat, lon) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lon));
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode,wind_speed_10m_max');
  url.searchParams.set('hourly', 'relative_humidity_2m');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');

  const res = await fetch(url.toString());
  if (!res.ok) {
    const details = await res.text();
    throw new Error(`Open-Meteo request failed (${res.status}): ${details}`);
  }

  const payload = await res.json();
  const daily = payload?.daily ?? {};
  const dates = Array.isArray(daily.time) ? daily.time : [];
  const maxTemps = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
  const minTemps = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min : [];
  const pops = Array.isArray(daily.precipitation_probability_max) ? daily.precipitation_probability_max : [];
  const codes = Array.isArray(daily.weathercode) ? daily.weathercode : [];
  const winds = Array.isArray(daily.wind_speed_10m_max) ? daily.wind_speed_10m_max : [];

  const humidityByDate = new Map();
  const hourly = payload?.hourly ?? {};
  const hourlyTimes = Array.isArray(hourly.time) ? hourly.time : [];
  const hourlyHumidity = Array.isArray(hourly.relative_humidity_2m) ? hourly.relative_humidity_2m : [];

  for (let i = 0; i < hourlyTimes.length; i += 1) {
    const date = String(hourlyTimes[i] ?? '').slice(0, 10);
    const value = Number(hourlyHumidity[i] ?? 0);
    if (!date || !Number.isFinite(value)) continue;

    const current = humidityByDate.get(date) || { sum: 0, count: 0 };
    current.sum += value;
    current.count += 1;
    humidityByDate.set(date, current);
  }

  return dates.slice(0, 7).map((date, i) => {
    const weather = mapWeatherCodeToText(codes[i]);
    const popPct = Number(pops[i] ?? 0);
    return {
      date: String(date),
      temp_high_c: Number(maxTemps[i] ?? 0),
      temp_low_c: Number(minTemps[i] ?? 0),
      humidity_pct: humidityByDate.get(String(date))
        ? Math.round(humidityByDate.get(String(date)).sum / humidityByDate.get(String(date)).count)
        : 60,
      rain_probability: Math.max(0, Math.min(1, popPct / 100)),
      wind_speed_kmh: Math.round(Number(winds[i] ?? 0)),
      weather_main: weather.main,
      weather_description: weather.description,
    };
  });
}

function buildLocalFallbackForecast() {
  const today = new Date();
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const wave = Math.sin((i + 1) * 0.8);
    const high = Math.round(32 + wave * 2);
    const low = Math.round(24 + wave * 1.5);
    const rain = Math.max(0, Math.min(1, 0.35 + wave * 0.15));

    return {
      date: d.toISOString().slice(0, 10),
      temp_high_c: high,
      temp_low_c: low,
      humidity_pct: 65,
      rain_probability: Number(rain.toFixed(2)),
      wind_speed_kmh: 12 + i,
      weather_main: rain > 0.5 ? 'Rain' : 'Clouds',
      weather_description: rain > 0.5 ? 'showers likely' : 'partly cloudy',
    };
  });
}

export async function fetchSevenDayForecast({ lat, lon }) {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey) {
    try {
      return await fetchFromOpenMeteo(lat, lon);
    } catch {
      return buildLocalFallbackForecast();
    }
  }

  const oneCallUrl = new URL('https://api.openweathermap.org/data/3.0/onecall');
  oneCallUrl.searchParams.set('lat', String(lat));
  oneCallUrl.searchParams.set('lon', String(lon));
  oneCallUrl.searchParams.set('exclude', 'current,minutely,hourly,alerts');
  oneCallUrl.searchParams.set('units', 'metric');
  oneCallUrl.searchParams.set('appid', apiKey);

  const oneCallRes = await fetch(oneCallUrl.toString());
  if (oneCallRes.ok) {
    const payload = await oneCallRes.json();
    return normalizeOneCallDaily(Array.isArray(payload?.daily) ? payload.daily : []);
  }

  const forecastUrl = new URL('https://api.openweathermap.org/data/2.5/forecast');
  forecastUrl.searchParams.set('lat', String(lat));
  forecastUrl.searchParams.set('lon', String(lon));
  forecastUrl.searchParams.set('units', 'metric');
  forecastUrl.searchParams.set('appid', apiKey);

  const forecastRes = await fetch(forecastUrl.toString());
  if (!forecastRes.ok) {
    try {
      return await fetchFromOpenMeteo(lat, lon);
    } catch {
      return buildLocalFallbackForecast();
    }
  }

  const forecastPayload = await forecastRes.json();
  return normalizeForecastList(Array.isArray(forecastPayload?.list) ? forecastPayload.list : []);
}
