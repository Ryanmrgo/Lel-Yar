import { useEffect, useMemo, useState } from 'react';
import { Banknote, CalendarClock, Info, Loader2, TrendingUp } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const backendBaseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  'http://localhost:4000';

const API_PATH = `${backendBaseUrl}/api/v1/market-prices`;

function parseMarketDate(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  const parts = raw.split('-').map((p) => Number(p));
  if (parts.length === 3 && parts.every(Number.isFinite)) {
    const [d, m, y] = parts;
    return new Date(y, m - 1, d);
  }

  return null;
}

function formatMMK(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return n.toLocaleString('my-MM');
}

export function MarketPricingDashboard() {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState('');

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_PATH);
        if (!response.ok) {
          throw new Error(`Failed to fetch market prices (${response.status})`);
        }

        const rows = await response.json();
        const safeRows = Array.isArray(rows) ? rows : [];
        setMarketData(safeRows);

        const uniqueCrops = Array.from(
          new Set(safeRows.map((row) => String(row.item_details || '').trim()).filter(Boolean)),
        );

        if (uniqueCrops.length) {
          setSelectedCrop(uniqueCrops[0]);
        }
      } catch {
        setMarketData([]);
        setSelectedCrop('');
      } finally {
        setLoading(false);
      }
    };

    void fetchMarketData();
  }, []);

  const cropList = useMemo(() => {
    return Array.from(
      new Set(marketData.map((row) => String(row.item_details || '').trim()).filter(Boolean)),
    );
  }, [marketData]);

  const selectedCropRows = useMemo(() => {
    if (!selectedCrop) return [];

    return marketData
      .filter((row) => String(row.item_details || '').trim() === selectedCrop)
      .map((row) => {
        const parsedDate = parseMarketDate(row.date);
        return {
          ...row,
          parsedDate,
          xLabel: row.date,
          avg_price: (Number(row.lowest_price || 0) + Number(row.highest_price || 0)) / 2,
          lowest_price_num: Number(row.lowest_price || 0),
          highest_price_num: Number(row.highest_price || 0),
        };
      })
      .filter((row) => row.parsedDate)
      .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime());
  }, [marketData, selectedCrop]);

  const latestRow = selectedCropRows[selectedCropRows.length - 1] || null;
  const firstRow = selectedCropRows[0] || null;

  const trendDirection = useMemo(() => {
    if (!firstRow || !latestRow) return 'stable';
    const firstAvg = Number(firstRow.avg_price || 0);
    const latestAvg = Number(latestRow.avg_price || 0);
    if (latestAvg > firstAvg) return 'up';
    if (latestAvg < firstAvg) return 'down';
    return 'stable';
  }, [firstRow, latestRow]);

  const latestSpread = latestRow
    ? Math.max(0, Number(latestRow.highest_price_num || 0) - Number(latestRow.lowest_price_num || 0))
    : 0;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6 md:space-y-6 md:px-8">
      <div className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="mb-3 text-lg font-bold text-emerald-900 sm:text-xl">သီးနှံရွေးချယ်ရန်</h2>

        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {cropList.map((crop) => {
            const active = crop === selectedCrop;
            return (
              <button
                key={crop}
                type="button"
                onClick={() => setSelectedCrop(crop)}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {crop}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-emerald-800">
          <TrendingUp className="h-5 w-5" />
          <h3 className="text-base font-semibold sm:text-lg">{selectedCrop || 'စျေးနှုန်း လမ်းကြောင်း'}</h3>
        </div>

        <div className="h-60 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={selectedCropRows}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
              <XAxis dataKey="xLabel" tick={{ fontSize: 12 }} stroke="#065f46" />
              <YAxis tick={{ fontSize: 12 }} stroke="#065f46" />
              <Tooltip
                formatter={(value) => `${formatMMK(value)} ကျပ်`}
                contentStyle={{ borderRadius: 12, borderColor: '#a7f3d0' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="lowest_price_num"
                name="အနိမ့်ဆုံး"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="highest_price_num"
                name="အမြင့်ဆုံး"
                stroke="#047857"
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-500 to-green-700 p-5 text-white shadow-lg sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xl font-bold sm:text-2xl">ယနေ့ ဈေးနှုန်း</h3>
          <Banknote className="h-7 w-7 opacity-95" />
        </div>

        {latestRow ? (
          <div className="space-y-2">
            <p className="text-base font-semibold sm:text-lg">{latestRow.item_details}</p>
            <p className="text-sm text-emerald-100">{latestRow.date}</p>
            <p className="pt-1 text-2xl font-extrabold leading-tight sm:text-3xl">
              {formatMMK(latestRow.lowest_price)} - {formatMMK(latestRow.highest_price)} ကျပ်
            </p>
          </div>
        ) : (
          <p className="text-sm text-emerald-100">ယနေ့အတွက် ဈေးနှုန်းဒေတာ မရှိသေးပါ။</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">စုစုပေါင်းမှတ်တမ်း</p>
          <p className="mt-1 text-xl font-bold text-emerald-800">{selectedCropRows.length} ခု</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">ယနေ့ဈေးကွာဟမှု</p>
          <p className="mt-1 text-xl font-bold text-emerald-800">{formatMMK(latestSpread)} ကျပ်</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">ဈေးလမ်းကြောင်း</p>
          <p className="mt-1 text-xl font-bold text-emerald-800">
            {trendDirection === 'up' ? 'မြင့်တက်နေ' : trendDirection === 'down' ? 'လျော့ကျနေ' : 'တည်ငြိမ်'}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-emerald-800">
          <Info className="h-5 w-5" />
          <h3 className="text-base font-semibold">စျေးကွက်အချက်အလက် အကြံပြုချက်</h3>
        </div>

        <ul className="space-y-2 text-sm leading-relaxed text-gray-700">
          <li className="rounded-xl bg-emerald-50 p-3">
            <span className="mr-2 font-semibold text-emerald-700">1.</span>
            ယနေ့ဈေးနှုန်းနှင့် ယခင်ရက်များကို နှိုင်းယှဉ်ပြီး ရောင်းချချိန်ကို စီမံပါ။
          </li>
          <li className="rounded-xl bg-emerald-50 p-3">
            <span className="mr-2 font-semibold text-emerald-700">2.</span>
            ဈေးကွာဟမှုမြင့်မားပါက စျေးကောင်းချိန်ကို စောင့်ကြည့်ပြီး စုပေါင်းရောင်းချခြင်းကို စဉ်းစားပါ။
          </li>
          <li className="rounded-xl bg-emerald-50 p-3">
            <span className="mr-2 font-semibold text-emerald-700">3.</span>
            သင့်တောင်သူအုပ်စုနှင့် ဒေသအလိုက်ဈေးနှုန်းကို မျှဝေပြီး ဆုံးဖြတ်ချက်ကို ပိုတိကျစေပါ။
          </li>
        </ul>

        {latestRow && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-xs text-emerald-800">
            <CalendarClock className="h-4 w-4" />
            နောက်ဆုံးအပ်ဒိတ်: {latestRow.date}
          </div>
        )}
      </div>
    </section>
  );
}
