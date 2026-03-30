import { TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useEffect, useMemo, useState } from 'react';

type HistoryPoint = {
  crop_name: string;
  price_per_unit: number;
  recorded_date: string;
  unit_type?: string;
};

type PredictionPoint = {
  date: string;
  predicted_price: number;
};

type ChartPoint = {
  x: string;
  historical?: number;
  predicted?: number;
};

const backendBaseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  'http://localhost:4000';

const FALLBACK_CROPS = ['Paddy', 'Sesame', 'Peanut', 'Corn', 'Rice'];
const CROPS_PER_PAGE = 8;

export function MarketAnalytics() {
  const [cropOptions, setCropOptions] = useState<string[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [cropPage, setCropPage] = useState(1);
  const [historicalData, setHistoricalData] = useState<HistoryPoint[]>([]);
  const [predictedData, setPredictedData] = useState<PredictionPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCropLoading, setIsCropLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setIsCropLoading(true);
      try {
        const res = await fetch(`${backendBaseUrl}/api/market/crops`);
        if (!res.ok) {
          throw new Error(`Crop list request failed (${res.status})`);
        }

        const payload = (await res.json()) as { crops?: string[] };
        const crops = (payload.crops ?? []).filter(Boolean);
        const resolved = crops.length ? crops : FALLBACK_CROPS;
        setCropOptions(resolved);
        setSelectedCrop(resolved[0] ?? '');
      } catch (e) {
        setCropOptions(FALLBACK_CROPS);
        setSelectedCrop(FALLBACK_CROPS[0]);
        setError(e instanceof Error ? `${e.message}. Using fallback crop list.` : 'Failed to load crops. Using fallback crop list.');
      } finally {
        setIsCropLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedCrop) return;

    void (async () => {
      setIsLoading(true);
      setError(null);

      try {
        const historyUrl = `${backendBaseUrl}/api/market/history?crop_name=${encodeURIComponent(selectedCrop)}&limit=90`;

        const [historyRes, predictRes] = await Promise.all([
          fetch(historyUrl),
          fetch(`${backendBaseUrl}/api/market/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ crop_name: selectedCrop }),
          }),
        ]);

        if (!historyRes.ok) {
          throw new Error(`History request failed (${historyRes.status})`);
        }
        if (!predictRes.ok) {
          throw new Error(`Prediction request failed (${predictRes.status})`);
        }

        const historyPayload = (await historyRes.json()) as { data?: HistoryPoint[] };
        const predictPayload = (await predictRes.json()) as { predictions?: PredictionPoint[] };

        setHistoricalData((historyPayload.data ?? []).slice(-30));
        setPredictedData(predictPayload.predictions ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load market data.');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [selectedCrop]);

  const latest = historicalData[historicalData.length - 1];
  const recentRows = useMemo(() => {
    return [...historicalData].slice(-6).reverse();
  }, [historicalData]);

  const chartData = useMemo<ChartPoint[]>(() => {
    const map = new Map<string, ChartPoint>();

    for (const h of historicalData) {
      const key = h.recorded_date;
      map.set(key, { x: key, historical: Number(h.price_per_unit) });
    }

    for (const p of predictedData) {
      const key = p.date;
      const existing = map.get(key);
      map.set(key, {
        x: key,
        historical: existing?.historical,
        predicted: Number(p.predicted_price),
      });
    }

    return Array.from(map.values()).sort((a, b) => a.x.localeCompare(b.x));
  }, [historicalData, predictedData]);

  const filteredCrops = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return cropOptions;
    return cropOptions.filter((crop) => crop.toLowerCase().includes(q));
  }, [cropOptions, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredCrops.length / CROPS_PER_PAGE));

  const pagedCrops = useMemo(() => {
    const start = (cropPage - 1) * CROPS_PER_PAGE;
    return filteredCrops.slice(start, start + CROPS_PER_PAGE);
  }, [filteredCrops, cropPage]);

  useEffect(() => {
    setCropPage(1);
  }, [searchText]);

  useEffect(() => {
    if (cropPage > totalPages) {
      setCropPage(totalPages);
    }
  }, [cropPage, totalPages]);

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-24 md:pb-28">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-4 py-5 pb-7 sm:px-6 md:px-8 lg:px-10 md:py-6 md:pb-8 rounded-b-[2rem] shadow-lg">
        <h1 className="text-[24px] sm:text-[28px] md:text-[30px] mb-1">စျေးကွက်ခွဲခြမ်းစိတ်ဖြာမှု</h1>
        <p className="text-[15px] sm:text-[18px] opacity-90">စျေးနှုန်းနှင့် လမ်းကြောင်းများ ခြေရာခံပါ</p>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-5 sm:px-6 md:px-8 lg:px-10 md:py-6 space-y-6 w-full max-w-5xl mx-auto">
        {/* Crop Slider */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search crop..."
            className="w-full px-4 py-3 rounded-xl border-2 border-primary/20 bg-card outline-none focus:border-primary"
          />

          <div className="flex gap-3 overflow-x-auto pb-2">
            {pagedCrops.map((crop) => (
              <button
                key={crop}
                onClick={() => setSelectedCrop(crop)}
                className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-[14px] sm:text-[18px] whitespace-nowrap ${
                  selectedCrop === crop
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-foreground border-2 border-primary/20'
                }`}
              >
                {crop}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-[13px] text-muted-foreground">
              {`Page ${cropPage} / ${totalPages} (${filteredCrops.length} crops)`}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCropPage((p) => Math.max(1, p - 1))}
                disabled={cropPage <= 1}
                className="px-3 py-1 rounded border border-primary/20 disabled:opacity-50"
              >
                Prev
              </button>
              <button
                onClick={() => setCropPage((p) => Math.min(totalPages, p + 1))}
                disabled={cropPage >= totalPages}
                className="px-3 py-1 rounded border border-primary/20 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          {isCropLoading && <p className="text-[14px] text-muted-foreground">Loading crops...</p>}
          {!isCropLoading && !filteredCrops.length && (
            <p className="text-[14px] text-muted-foreground">No crops available in database.</p>
          )}
        </motion.div>

        {/* Price Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[14px] text-muted-foreground">လက်ရှိဈေးနှုန်း</p>
              <p className="text-[26px] sm:text-[32px] text-primary">
                {latest ? `${Number(latest.price_per_unit).toLocaleString()} ${latest.unit_type || ''}` : '--'}
              </p>
              <p className="text-[16px] text-accent">
                {`Crop: ${selectedCrop}`}
              </p>
            </div>
            <TrendingUp className="w-10 h-10 text-accent" />
          </div>

          {isLoading && (
            <p className="text-[14px] text-muted-foreground mb-3">Loading historical + predicted prices...</p>
          )}

          {error && <p className="text-[14px] mb-3 text-red-700">{error}</p>}

          <div className="h-56 sm:h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid key="grid" strokeDasharray="3 3" stroke="#e8e8d8" />
                <XAxis
                  key="xaxis"
                  dataKey="x"
                  stroke="#666666"
                  style={{ fontSize: '14px' }}
                />
                <YAxis
                  key="yaxis"
                  stroke="#666666"
                  style={{ fontSize: '14px' }}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  key="tooltip"
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '2px solid #2E7D32',
                    borderRadius: '12px',
                    fontSize: '16px',
                  }}
                  formatter={(value, name) => [
                    `${Number(value).toLocaleString()} MMK`,
                    name === 'historical' ? 'Historical Data' : 'AI Predicted Price',
                  ]}
                />
                <Legend
                  formatter={(value) => (value === 'historical' ? 'Historical Data' : 'AI Predicted Price')}
                />
                <Line
                  key="historical-line"
                  type="monotone"
                  dataKey="historical"
                  stroke="#2E7D32"
                  strokeWidth={3}
                  dot={{ fill: '#2E7D32', r: 5 }}
                  activeDot={{ r: 7 }}
                  connectNulls
                />
                <Line
                  key="predicted-line"
                  type="monotone"
                  dataKey="predicted"
                  stroke="#F97316"
                  strokeWidth={3}
                  strokeDasharray="8 6"
                  dot={{ fill: '#F97316', r: 4 }}
                  activeDot={{ r: 6 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {!chartData.length && !isLoading && (
            <p className="text-[14px] text-muted-foreground mt-3">No market chart data found for this crop.</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-[18px]">Recent Market Prices</p>
            <p className="text-[13px] text-muted-foreground">{selectedCrop || 'N/A'}</p>
          </div>

          {!recentRows.length && !isLoading && (
            <p className="text-[14px] text-muted-foreground">No recent market rows available.</p>
          )}

          {!!recentRows.length && (
            <div className="space-y-2">
              {recentRows.map((row) => (
                <div
                  key={`${row.crop_name}-${row.recorded_date}-${row.price_per_unit}`}
                  className="flex items-center justify-between rounded-xl border border-primary/20 px-3 py-2"
                >
                  <p className="text-[14px] text-muted-foreground">{row.recorded_date}</p>
                  <p className="text-[15px]">
                    {Number(row.price_per_unit).toLocaleString()} {row.unit_type || 'MMK'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}