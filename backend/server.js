import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { fetchSevenDayForecast } from './services/weatherService.js';
import { requestFastApiChat } from './services/fastapiChatGateway.js';
import { getHistoricalMarketData, listAvailableCrops, predictNext7Days } from './services/marketService.js';
import marketRoutes from './routes/marketRoutes.js';

dotenv.config();
dotenv.config({ path: '.env.local', override: true });

const app = express();
const port = Number(process.env.BACKEND_PORT || 4000);
const marketCacheTtlMs = Number(process.env.MARKET_CACHE_TTL_MS || 120000);

const marketCache = {
  crops: null,
  cropsAt: 0,
  history: new Map(),
};

function isFresh(ts) {
  return Date.now() - ts < marketCacheTtlMs;
}

app.use(cors());
app.use(express.json());
app.use(marketRoutes);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
  },
});

let diagnosePlantFn;

async function getDiagnosePlant() {
  if (!diagnosePlantFn) {
    const mod = await import('./services/plantDoctorService.js');
    diagnosePlantFn = mod.diagnosePlant;
  }
  return diagnosePlantFn;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'lelya-backend', time: new Date().toISOString() });
});

app.get('/api/weather', async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return res.status(400).json({ error: 'lat and lon query params are required numbers.' });
    }

    const forecast = await fetchSevenDayForecast({ lat, lon });
    return res.json({ lat, lon, forecast });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Weather service failed.' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, language = 'mm' } = req.body ?? {};

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required.' });
    }

    const result = await requestFastApiChat({ message, language });
    return res.json({
      reply: result.advice,
      explanation: result.explanation,
      source: result.source,
      language: result.language,
    });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Chat service failed.' });
  }
});

app.post('/api/diagnose', upload.single('image'), async (req, res) => {
  try {
    const imageBuffer = req.file?.buffer;
    const language = typeof req.body?.language === 'string' ? req.body.language : 'mm';
    if (!imageBuffer) {
      return res.status(400).json({ error: 'image file is required in form-data.' });
    }

    const diagnosePlant = await getDiagnosePlant();
    const result = await diagnosePlant(imageBuffer, language);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Plant diagnosis failed.',
    });
  }
});

app.get('/api/market/history', async (req, res) => {
  try {
    const cropName = typeof req.query.crop_name === 'string' ? req.query.crop_name : '';
    const limit = req.query.limit ? Number(req.query.limit) : 120;
    const safeLimit = Number.isFinite(limit) ? limit : 120;
    const cacheKey = `${cropName}::${safeLimit}`;

    const cached = marketCache.history.get(cacheKey);
    if (cached && isFresh(cached.ts)) {
      return res.json({ crop_name: cropName, data: cached.data, cache: 'hit' });
    }

    const data = await getHistoricalMarketData(cropName, safeLimit);
    marketCache.history.set(cacheKey, { data, ts: Date.now() });
    return res.json({ crop_name: cropName, data, cache: 'miss' });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Market history service failed.' });
  }
});

app.get('/api/market/crops', async (_req, res) => {
  try {
    if (marketCache.crops && isFresh(marketCache.cropsAt)) {
      return res.json({ crops: marketCache.crops, cache: 'hit' });
    }

    const crops = await listAvailableCrops();
    marketCache.crops = crops;
    marketCache.cropsAt = Date.now();
    return res.json({ crops, cache: 'miss' });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Crop list service failed.' });
  }
});

app.post('/api/market/predict', async (req, res) => {
  try {
    const { crop_name } = req.body ?? {};

    if (!crop_name || typeof crop_name !== 'string') {
      return res.status(400).json({ error: 'crop_name is required.' });
    }

    const historical = await getHistoricalMarketData(crop_name, 45);
    const forecast = predictNext7Days(crop_name, historical);

    return res.json(forecast);
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Prediction service failed.' });
  }
});

app.listen(port, () => {
  console.log(`Lelya backend API running on http://localhost:${port}`);
});
