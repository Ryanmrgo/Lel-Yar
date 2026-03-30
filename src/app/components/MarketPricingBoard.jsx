import { useEffect, useMemo, useState } from 'react';
import { Banknote, Loader2, Search } from 'lucide-react';

const backendBaseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  'http://localhost:4000';

const API_PATH = `${backendBaseUrl}/api/v1/market-prices`;

function formatPrice(value) {
  const asNumber = Number(value);
  if (!Number.isFinite(asNumber)) {
    return String(value ?? '-');
  }
  return asNumber.toLocaleString();
}

export function MarketPricingBoard() {
  const [marketRows, setMarketRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMarketPrices = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(API_PATH);
        if (!response.ok) {
          throw new Error(`Failed to fetch market prices (${response.status})`);
        }

        const data = await response.json();
        setMarketRows(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load market prices.');
      } finally {
        setLoading(false);
      }
    };

    void fetchMarketPrices();
  }, []);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return marketRows;

    return marketRows.filter((row) => String(row.item_details || '').toLowerCase().includes(query));
  }, [marketRows, searchQuery]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-emerald-800">ယနေ့ ကုန်စည်ဈေးနှုန်းများ</h2>
        <p className="text-sm text-emerald-700">ယနေ့နေ့စွဲအတွက် သီးနှံတစ်မျိုးလျှင် စျေးနှုန်းတစ်ခုသာ ပြသထားသည်။</p>

        <div className="relative w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="သီးနှံအမည်ဖြင့် ရှာဖွေပါ"
            className="w-full rounded-xl border border-emerald-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      ) : filteredRows.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-800">ရှာဖွေသော သီးနှံ မတွေ့ပါ</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRows.map((row, index) => (
            <article
              key={row.id || `${row.item_details || row.item_category || 'crop'}-${row.date || 'today'}-${index}`}
              className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  {row.item_category || 'အမျိုးအစား'}
                </span>
                <span className="text-xs text-gray-500">{row.date || '-'}</span>
              </div>

              <h3 className="mb-4 line-clamp-2 text-lg font-bold text-gray-900">{row.item_details || '-'}</h3>

              <div className="flex items-center gap-2 text-emerald-700">
                <Banknote className="h-5 w-5" />
                <p className="text-base font-semibold">
                  {formatPrice(row.lowest_price)} - {formatPrice(row.highest_price)} ကျပ်
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
