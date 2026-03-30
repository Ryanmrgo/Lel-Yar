import { Cloud, TrendingUp, AlertTriangle, Users, Shield, Info, UserCircle, Sun, CloudRain, CloudLightning, Wind, Droplets } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitch } from './LanguageSwitch';
import { MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCachedMarketPrices, getLastSyncMeta, syncMarketAndWeather, type CachedMarketPrice } from '../../lib/data/offlineSync';
import sitePhyoLyy from '../../../site_pyo_lyy_cropped.png';

type WeatherDay = {
  date: string;
  temp_high_c: number;
  temp_low_c: number;
  humidity_pct: number;
  wind_speed_kmh: number;
  rain_probability: number;
  weather_main: string;
};

const backendBaseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  'http://localhost:4000';

const fallbackWeatherLocation = {
  name: 'Mandalay Region',
  lat: 21.9588,
  lon: 96.0891,
};

function weatherIcon(main: string, className: string) {
  const key = String(main || '').toLowerCase();
  if (key.includes('thunder') || key.includes('storm')) return <CloudLightning className={className} />;
  if (key.includes('rain') || key.includes('drizzle')) return <CloudRain className={className} />;
  if (key.includes('cloud')) return <Cloud className={className} />;
  return <Sun className={className} />;
}

export function Dashboard() {
  const { t } = useLanguage();
  const [marketRows, setMarketRows] = useState<CachedMarketPrice[]>([]);
  const [syncInfo, setSyncInfo] = useState<string>('');
  const [forecast, setForecast] = useState<WeatherDay[]>([]);
  const [locationName, setLocationName] = useState(fallbackWeatherLocation.name);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const fetchWeather = async (lat: number, lon: number, label: string) => {
    setWeatherLoading(true);
    setWeatherError(null);

    try {
      const res = await fetch(`${backendBaseUrl}/api/weather?lat=${lat}&lon=${lon}`);
      if (!res.ok) {
        const details = await res.text();
        throw new Error(`Unable to fetch weather (${res.status}): ${details}`);
      }

      const payload = (await res.json()) as { forecast?: WeatherDay[] };
      const rows = (payload.forecast ?? []).slice(0, 7);

      if (!rows.length) {
        throw new Error('Weather forecast returned no data.');
      }

      setForecast(rows);
      setLocationName(label);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch weather. Please check your internet connection.';
      setWeatherError(message);
      setForecast([]);
    } finally {
      setWeatherLoading(false);
    }
  };

  const loadFallbackWeather = () => {
    void fetchWeather(fallbackWeatherLocation.lat, fallbackWeatherLocation.lon, fallbackWeatherLocation.name);
  };

  const allowLocationAndFetch = () => {
    if (!navigator.geolocation) {
      setWeatherError('Location is not supported in this browser. Using Mandalay fallback.');
      void fetchWeather(fallbackWeatherLocation.lat, fallbackWeatherLocation.lon, fallbackWeatherLocation.name);
      return;
    }

    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void fetchWeather(position.coords.latitude, position.coords.longitude, 'Your Farm Location');
      },
      () => {
        setWeatherError('Location permission denied. Using Mandalay fallback weather.');
        void fetchWeather(fallbackWeatherLocation.lat, fallbackWeatherLocation.lon, fallbackWeatherLocation.name);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 },
    );
  };

  useEffect(() => {
    setMarketRows(getCachedMarketPrices().slice(0, 3));
    const meta = getLastSyncMeta();
    if (meta) {
      setSyncInfo(`Last sync: ${new Date(meta.updatedAt).toLocaleString()} (${meta.source})`);
    }

    void syncMarketAndWeather()
      .then((result) => {
        setMarketRows(getCachedMarketPrices().slice(0, 3));
        const warningText = result.warnings.length ? ` | ${result.warnings[0]}` : '';
        setSyncInfo(`Last sync: ${new Date(result.updatedAt).toLocaleString()} (${result.source})${warningText}`);
      })
      .catch(() => {
        setSyncInfo('Sync failed. Showing cached data.');
      });

    // Do not auto-request location permission on dashboard open.
    // Start with a default agricultural region weather instead.
    loadFallbackWeather();
  }, []);

  const today = forecast[0];
  const rainChance = today ? Number(today.rain_probability ?? 0) : 0;
  const weatherAlertTitle = today
    ? rainChance >= 0.6
      ? t({ en: 'Heavy Rain Alert', mm: 'မိုးသည်းထန်စွာရွာသွန်းမည့် သတိပေးချက်' })
      : rainChance >= 0.3
        ? t({ en: 'Rain Watch', mm: 'မိုးရွာနိုင်ချေ စောင့်ကြည့်ရန်' })
        : t({ en: 'Weather Update', mm: 'ရာသီဥတု အခြေအနေ အပ်ဒိတ်' })
    : t({ en: 'Weather Update', mm: 'ရာသီဥတု အခြေအနေ အပ်ဒိတ်' });

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-24 md:pb-28">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-4 py-5 pb-7 sm:px-6 md:px-8 lg:px-10 md:py-6 md:pb-8 rounded-b-[2rem] shadow-lg">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h1 className="text-[24px] sm:text-[28px] md:text-[30px] mb-1">{t({ en: 'Lel-Yar', mm: 'Lel-Yar' })}</h1>
            <p className="text-[15px] sm:text-[18px] md:text-[19px] opacity-90">
              {t({ en: 'Manage Your Farm', mm: 'မင်္ဂလာပါ၊ သင့်စိုက်ခင်းကို စီမံခန့်ခွဲပါ' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/app/account" className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors">
              <UserCircle className="w-5 h-5" />
            </Link>
            <Link to="/account-guide" className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors">
              <Info className="w-5 h-5" />
            </Link>
            <LanguageSwitch />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-5 sm:px-6 md:px-8 lg:px-10 md:py-6 space-y-5 md:space-y-6 w-full max-w-5xl mx-auto">
        {/* Weather Resilience Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 overflow-hidden"
        >
          <div className="bg-gradient-to-br from-primary to-accent p-4 sm:p-6 md:p-7 text-white">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <Cloud className="w-8 h-8 sm:w-10 sm:h-10" />
              <h2 className="text-[20px] sm:text-[24px] md:text-[26px]">{t({ en: 'Weather Resilience', mm: 'ရာသီဥတုခံနိုင်ရည်' })}</h2>
              <button
                onClick={allowLocationAndFetch}
                className="sm:ml-auto rounded-xl bg-white/20 hover:bg-white/30 px-3 py-2 text-[12px] sm:text-[13px]"
              >
                {t({ en: 'Use My Location', mm: 'ကျွန်ုပ်တည်နေရာ သုံးမည်' })}
              </button>
            </div>
            <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
              {weatherLoading && (
                <div className="py-8 text-center">
                  <div className="w-8 h-8 rounded-full border-4 border-white/30 border-t-white mx-auto animate-spin" />
                  <p className="mt-3 text-[16px]">{t({ en: 'Loading weather...', mm: 'ရာသီဥတုဒေတာ ရယူနေသည်...' })}</p>
                </div>
              )}

              {!weatherLoading && weatherError && (
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-7 h-7 flex-shrink-0 mt-1" />
                  <p className="text-[16px] opacity-95">{weatherError}</p>
                </div>
              )}

              {!weatherLoading && !weatherError && today && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[18px] sm:text-[20px] md:text-[22px] mb-1">{weatherAlertTitle}</p>
                      <p className="text-[14px] sm:text-[16px] opacity-90">{locationName}</p>
                      <p className="text-[34px] sm:text-[44px] md:text-[48px] leading-none mt-2">
                        {Math.round((today.temp_high_c + today.temp_low_c) / 2)}C
                      </p>
                    </div>
                    <div className="text-right">
                      {weatherIcon(today.weather_main, 'w-12 h-12 sm:w-16 sm:h-16')}
                      <p className="mt-1 text-[12px] sm:text-[14px] opacity-90">{today.weather_main}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] sm:text-[13px]">
                    <div className="bg-white/20 rounded-xl p-3 text-center">
                      <Droplets className="w-4 h-4 mx-auto mb-1" />
                      <p>Humidity</p>
                      <p className="text-[15px] sm:text-[17px]">{Math.round(today.humidity_pct)}%</p>
                    </div>
                    <div className="bg-white/20 rounded-xl p-3 text-center">
                      <Wind className="w-4 h-4 mx-auto mb-1" />
                      <p>Wind</p>
                      <p className="text-[15px] sm:text-[17px]">{Math.round(today.wind_speed_kmh || 0)} km/h</p>
                    </div>
                    <div className="bg-white/20 rounded-xl p-3 text-center">
                      <CloudRain className="w-4 h-4 mx-auto mb-1" />
                      <p>Rain</p>
                      <p className="text-[15px] sm:text-[17px]">{Math.round(today.rain_probability * 100)}%</p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 text-[14px]">
                    <span className="bg-white/30 px-3 py-1 rounded-full">
                      {navigator.onLine ? t({ en: 'Online Sync', mm: 'အွန်လိုင်း Sync' }) : t({ en: 'Offline Cache', mm: 'အော့ဖ်လိုင်း Cache' })}
                    </span>
                    <span className="bg-white/30 px-3 py-1 rounded-full truncate">
                      {syncInfo || t({ en: 'No sync yet', mm: 'Sync မလုပ်ရသေးပါ' })}
                    </span>
                  </div>
                </>
              )}
            </div>

            {!weatherLoading && !weatherError && forecast.length > 0 && (
              <div className="mt-5">
                <p className="text-[18px] mb-3">{t({ en: '7-Day Forecast (၇ ရက်စာ ခန့်မှန်းချက်)', mm: '7-Day Forecast (၇ ရက်စာ ခန့်မှန်းချက်)' })}</p>
                <div className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory">
                  {forecast.map((item) => (
                    <div
                      key={item.date}
                      className="snap-center shrink-0 w-32 sm:w-36 md:w-40 rounded-2xl bg-white text-[#2E7D32] p-3 shadow-md"
                    >
                      <p className="text-[14px] mb-2">
                        {new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </p>
                      <div className="mb-2">{weatherIcon(item.weather_main, 'w-8 h-8')}</div>
                      <p className="text-[16px]">{Math.round(item.temp_high_c)}C / {Math.round(item.temp_low_c)}C</p>
                      <p className="text-[12px] mt-1">Humidity {Math.round(item.humidity_pct)}%</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Market Price Ticker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-8 h-8 text-primary" />
            <h2 className="text-[24px]">{t({ en: 'Market Prices', mm: 'စျေးကွက်ဈေးနှုန်း' })}</h2>
          </div>
          <div className="space-y-4">
            {(marketRows.length ? marketRows : []).map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl"
              >
                <div>
                  <p className="text-[20px] text-foreground">{item.crop_name}</p>
                  <p className="text-[16px] text-muted-foreground">
                    {t({ en: 'Market Rate', mm: 'စျေးကွက်နှုန်း' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[22px] text-foreground">
                    {`${item.price.toLocaleString()} ${item.unit_type}`}
                  </p>
                  <p className="text-[16px] text-muted-foreground">{item.market_location}</p>
                </div>
              </div>
            ))}
            {!marketRows.length && (
              <div className="p-4 bg-secondary/30 rounded-2xl text-[16px] text-muted-foreground">
                {t({ en: 'No market data yet. Connect and sync once.', mm: 'ဈေးကွက်ဒေတာမရှိသေးပါ။ တစ်ကြိမ်အွန်လိုင်း Sync လုပ်ပါ။' })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Community Quick Access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <Link to="/app/community" className="block">
            <div className="bg-gradient-to-br from-accent/20 to-primary/20 rounded-3xl shadow-lg border-2 border-accent/30 p-5 h-full">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 bg-accent rounded-full flex items-center justify-center mb-3">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-[18px] mb-1">
                  {t({ en: 'Community', mm: 'အသိုင်းအဝိုင်း' })}
                </h3>
                <p className="text-[13px] text-muted-foreground">
                  {t({ en: 'Share experiences', mm: 'အတွေ့အကြုံများ မျှဝေပါ' })}
                </p>
              </div>
            </div>
          </Link>
          
          <Link to="/app/privacy" className="block">
            <div className="bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl shadow-lg border-2 border-primary/30 p-5 h-full">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center mb-3">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-[18px] mb-1">
                  {t({ en: 'Privacy', mm: 'လုံခြုံမှု' })}
                </h3>
                <p className="text-[13px] text-muted-foreground">
                  {t({ en: 'Control your data', mm: 'ကိုယ်ရေးကိုယ်တာ ထိန်းချုပ်ပါ' })}
                </p>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>

      {/* AI Advisor Floating Action Button */}
      <Link to="/app/ai-advisor" className="fixed bottom-24 md:bottom-28 right-4 sm:right-6 md:right-8 lg:right-10 z-50 block">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative"
        >
          <img
            src={sitePhyoLyy}
            alt="Site Phyo Lyy mascot"
            className="absolute bottom-full left-1/2 -translate-x-1/2 translate-y-2 w-16 h-16 sm:w-20 sm:h-20 object-contain z-[60] pointer-events-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
          />

          <div
            className="w-16 h-16 sm:w-20 sm:h-20 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center group"
          >
            {/* Combined Speech Bubble + Leaf Icon */}
            <div className="relative">
              <MessageCircle className="w-7 h-7 sm:w-9 sm:h-9" strokeWidth={2.5} />
              <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.46.46C7.86 17.21 9.74 12.46 17 10l-2-2z"/>
                  <path d="M3.82 21.34C7.82 20.5 11 19 13 17c0-1.5-1-3-3-3-2 0-4 1-5 2.5l-1.18 4.84z"/>
                </svg>
              </div>
            </div>
          </div>
          
          {/* Label Below Button */}
          <div className="absolute -bottom-6 sm:-bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="text-[12px] sm:text-[14px] font-medium text-primary bg-white px-2 sm:px-3 py-1 rounded-full shadow-md">
              AI အကြံပေး
            </span>
          </div>
        </motion.div>
      </Link>
    </div>
  );
}