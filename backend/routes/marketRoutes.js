import express from 'express';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { getSupabaseAdmin } from '../services/supabaseAdmin.js';

const router = express.Router();

function loadMarketPricesFromCsv() {
  return new Promise((resolve, reject) => {
    const preferredPath = path.resolve(process.cwd(), 'backend', 'cleaned_market_pricing.csv');
    const fallbackPath = path.resolve(process.cwd(), 'cleaned_market_pricing.csv');
    const csvFilePath = fs.existsSync(preferredPath) ? preferredPath : fallbackPath;

    if (!fs.existsSync(csvFilePath)) {
      reject(new Error('cleaned_market_pricing.csv not found for fallback.'));
      return;
    }

    const rows = [];

    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (row) => rows.push(row))
      .on('end', () => resolve(rows))
      .on('error', (streamError) => reject(streamError));
  });
}

router.get('/api/v1/market-prices', async (_req, res) => {
  try {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('market_pricing_board')
        .select('*')
        .order('date', { ascending: true });

      if (!error) {
        return res.status(200).json(data ?? []);
      }
    } catch (_error) {
      // Fall back to CSV below.
    }

    const csvRows = await loadMarketPricesFromCsv();
    return res.status(200).json(csvRows);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to get market price.',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
