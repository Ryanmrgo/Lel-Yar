import dotenv from 'dotenv';
import { parse } from 'csv-parse/sync';
import { getSupabaseAdmin } from '../backend/services/supabaseAdmin.js';

dotenv.config();
dotenv.config({ path: '.env.local', override: true });

const SHEET_CSV_URL =
  process.env.MARKET_SHEET_CSV_URL ||
  'https://docs.google.com/spreadsheets/d/1C0-LfCoWxNgIWxeBKf4JIgk8bfM47RZbxXIkR4FfwsI/export?format=csv&gid=1183071715';

function normalizeKey(key) {
  return String(key || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

function pick(record, aliases) {
  for (const alias of aliases) {
    if (record[alias] !== undefined && record[alias] !== null && String(record[alias]).trim() !== '') {
      return String(record[alias]).trim();
    }
  }
  return '';
}

function parseNumber(value) {
  const cleaned = String(value ?? '').trim();
  if (!cleaned) return null;

  const n = Number(cleaned.replace(/,/g, '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? Math.round(n) : null;
}

function parseDateFlexible(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;

  const iso = new Date(raw);
  if (!Number.isNaN(iso.getTime())) return iso.toISOString().slice(0, 10);

  const parts = raw.split(/[\/-]/).map((x) => x.trim());
  if (parts.length === 3) {
    let [a, b, c] = parts;
    if (c.length === 2) c = `20${c}`;
    const candidate = new Date(`${c}-${b.padStart(2, '0')}-${a.padStart(2, '0')}`);
    if (!Number.isNaN(candidate.getTime())) return candidate.toISOString().slice(0, 10);
  }

  return null;
}

function mapRecord(row) {
  const record = Object.fromEntries(Object.entries(row).map(([k, v]) => [normalizeKey(k), v]));

  const cropName = pick(record, ['crop_name', 'crop', 'commodity', 'item', 'cropname']);
  const priceValue = pick(record, ['price_per_unit', 'price', 'market_price', 'value', 'avg_price']);
  const dateValue = pick(record, ['recorded_date', 'date', 'day', 'price_date']);
  const unitType = pick(record, ['unit_type', 'unit']) || 'unit';
  const marketLocation = pick(record, ['market_location', 'market', 'location', 'township']) || 'Unknown';
  const region = pick(record, ['region', 'state', 'area']) || null;

  const price = parseNumber(priceValue);
  const recordedDate = parseDateFlexible(dateValue);

  if (!cropName || !price || !recordedDate) return null;

  return {
    crop_name: cropName,
    price_per_unit: price,
    unit_type: unitType,
    market_location: marketLocation,
    region,
    recorded_date: recordedDate,
  };
}

function parseCsvMatrixRows(csvText) {
  const rows = parse(csvText, {
    columns: false,
    skip_empty_lines: false,
    relax_column_count: true,
  });

  return rows.map((row) => row.map((cell) => String(cell ?? '').trim()));
}

function textHasAny(text, terms) {
  const value = String(text || '').toLowerCase();
  return terms.some((term) => value.includes(term));
}

function buildDateColumns(topHeader, secondHeader) {
  const cols = [];

  for (let i = 0; i < topHeader.length; i += 1) {
    const dateIso = parseDateFlexible(topHeader[i]);
    if (!dateIso) continue;

    let lowCol = -1;
    let highCol = -1;

    for (let c = i; c < Math.min(i + 4, secondHeader.length); c += 1) {
      if (lowCol < 0 && textHasAny(secondHeader[c], ['lowest', 'low'])) {
        lowCol = c;
      }
      if (highCol < 0 && textHasAny(secondHeader[c], ['highest', 'high'])) {
        highCol = c;
      }
    }

    if (lowCol < 0 && highCol < 0) {
      lowCol = i;
      highCol = i + 1 < secondHeader.length ? i + 1 : i;
    }

    cols.push({
      dateIso,
      lowCol: lowCol >= 0 ? lowCol : highCol,
      highCol: highCol >= 0 ? highCol : lowCol,
    });
  }

  const uniqueByDateAndCols = new Map();
  for (const col of cols) {
    const key = `${col.dateIso}:${col.lowCol}:${col.highCol}`;
    uniqueByDateAndCols.set(key, col);
  }
  return Array.from(uniqueByDateAndCols.values());
}

function detectColumnIndexes(secondHeader) {
  const normalized = secondHeader.map((v) => normalizeKey(v));

  const findOne = (candidates, fallback) => {
    const idx = normalized.findIndex((item) => candidates.includes(item));
    return idx >= 0 ? idx : fallback;
  };

  return {
    group: findOne(['group'], 0),
    mainCategory: findOne(['main_category'], 1),
    category: findOne(['category'], 2),
    itemCategory: findOne(['item_category'], 3),
    itemDetails: findOne(['item_details'], 4),
  };
}

function parseMatrixMarketRows(csvText) {
  const matrixRows = parseCsvMatrixRows(csvText);
  if (matrixRows.length < 3) return [];

  const topHeader = matrixRows[0] || [];
  const secondHeader = matrixRows[1] || [];
  const dateColumns = buildDateColumns(topHeader, secondHeader);
  if (!dateColumns.length) return [];

  const cols = detectColumnIndexes(secondHeader);
  const result = [];
  const dedupe = new Set();

  let currentGroup = '';
  let currentMainCategory = '';
  let currentCategory = '';
  let currentItemCategory = '';
  let currentItemDetails = '';

  for (let r = 2; r < matrixRows.length; r += 1) {
    const row = matrixRows[r];
    if (!row || !row.length) continue;

    const isAllEmpty = row.every((cell) => !String(cell || '').trim());
    if (isAllEmpty) continue;

    const group = row[cols.group] || '';
    const mainCategory = row[cols.mainCategory] || '';
    const category = row[cols.category] || '';
    const itemCategory = row[cols.itemCategory] || '';
    const itemDetails = row[cols.itemDetails] || '';

    if (group) currentGroup = group;
    if (mainCategory) currentMainCategory = mainCategory;
    if (category) currentCategory = category;
    if (itemCategory) currentItemCategory = itemCategory;
    if (itemDetails) currentItemDetails = itemDetails;

    const cropName = (itemDetails || currentItemDetails || category || currentCategory || '').trim();
    if (!cropName) continue;

    const marketLocation =
      (itemDetails || currentItemDetails || '').split('-').map((x) => x.trim()).filter(Boolean)[0] ||
      (currentMainCategory || 'Unknown');

    for (const dc of dateColumns) {
      const low = parseNumber(row[dc.lowCol]);
      const high = parseNumber(row[dc.highCol]);

      if (low === null && high === null) continue;

      const price = low !== null && high !== null ? Math.round((low + high) / 2) : (low ?? high);
      if (price === null || price <= 0) continue;

      const entry = {
        crop_name: cropName,
        price_per_unit: price,
        unit_type: 'MMK',
        market_location: marketLocation,
        region: currentGroup || currentMainCategory || null,
        recorded_date: dc.dateIso,
      };

      const key = [entry.crop_name, entry.market_location, entry.recorded_date].join('::');
      if (dedupe.has(key)) continue;
      dedupe.add(key);
      result.push(entry);
    }
  }

  return result;
}

async function main() {
  const isDryRun = String(process.env.SEED_MARKET_DRY_RUN || '').toLowerCase() === 'true';

  console.log(`Downloading market sheet CSV: ${SHEET_CSV_URL}`);
  const response = await fetch(SHEET_CSV_URL);
  if (!response.ok) {
    throw new Error(`Failed to download CSV (${response.status}).`);
  }

  const csvText = await response.text();
  const rows = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
  });

  const mappedFromSimpleRows = rows.map(mapRecord).filter(Boolean);
  const mappedFromMatrixRows = parseMatrixMarketRows(csvText);

  const mapped =
    mappedFromSimpleRows.length >= mappedFromMatrixRows.length
      ? mappedFromSimpleRows
      : mappedFromMatrixRows;

  if (!mapped.length) {
    throw new Error('No valid market rows parsed from CSV. Check column headers in the sheet.');
  }

  console.log(
    `Parsed rows: simple=${mappedFromSimpleRows.length}, matrix=${mappedFromMatrixRows.length}, using=${mapped.length}`,
  );

  if (isDryRun) {
    console.log('SEED_MARKET_DRY_RUN=true, skipping database insert.');
    console.log('Sample rows:', mapped.slice(0, 5));
    return;
  }

  const supabase = getSupabaseAdmin();

  if (String(process.env.SEED_MARKET_CLEAR_EXISTING || '').toLowerCase() === 'true') {
    console.log('Clearing existing market_prices rows before insert...');
    const { error: delError } = await supabase.from('market_prices').delete().gte('id', 0);
    if (delError) throw new Error(`Failed to clear market_prices: ${delError.message}`);
  }

  let includeRegionColumn = true;

  console.log(`Parsed ${mapped.length} rows. Inserting in batches...`);

  const batchSize = 500;
  for (let i = 0; i < mapped.length; i += batchSize) {
    const rawBatch = mapped.slice(i, i + batchSize);
    const batch = includeRegionColumn
      ? rawBatch
      : rawBatch.map(({ region, ...rest }) => rest);

    let { error } = await supabase.from('market_prices').insert(batch);

    if (error && String(error.message || '').includes("Could not find the 'region' column")) {
      includeRegionColumn = false;
      const fallbackBatch = rawBatch.map(({ region, ...rest }) => rest);
      const retry = await supabase.from('market_prices').insert(fallbackBatch);
      error = retry.error;
      if (!error) {
        console.log('market_prices.region not found; continuing inserts without region field.');
      }
    }

    if (error) {
      throw new Error(`Insert failed at batch ${i / batchSize + 1}: ${error.message}`);
    }
    console.log(`Inserted ${Math.min(i + batch.length, mapped.length)} / ${mapped.length}`);
  }

  console.log('Market seeding completed successfully.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
