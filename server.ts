import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { CURATED_CATALOG, OCCASION_GUIDES } from './src/server/catalogData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_OCCASIONS = new Set([
  'Wedding',
  'Formals',
  'Travel',
  'Party',
  'Photoshoot & Content Creation',
  'Fitness & Sports',
]);

const VALID_MODES = new Set(['rent', 'borrow', 'secondhand', 'new']);

function clampNonNegativeNumber(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(max, Math.round(value)));
}

export async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'just-once-marketplace',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/occasions', (_req, res) => {
    res.json({ occasions: OCCASION_GUIDES });
  });

  app.get('/api/catalog', (req, res) => {
    const rawOccasionParam = typeof req.query.occasion === 'string' ? req.query.occasion : '';
    const occasionParam =
      rawOccasionParam === 'Photoshoot' ? 'Photoshoot & Content Creation' : rawOccasionParam;
    const modeParam = typeof req.query.mode === 'string' ? req.query.mode : '';
    const queryParam = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase().slice(0, 80) : '';

    let items = CURATED_CATALOG;

    if (occasionParam && VALID_OCCASIONS.has(occasionParam)) {
      items = items.filter((item) => item.occasion === occasionParam);
    }

    if (modeParam && VALID_MODES.has(modeParam)) {
      items = items.filter((item) => item.modes.includes(modeParam as 'rent' | 'borrow' | 'secondhand' | 'new'));
    }

    if (queryParam) {
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(queryParam) ||
          item.description.toLowerCase().includes(queryParam) ||
          item.ownerCity.toLowerCase().includes(queryParam) ||
          item.occasion.toLowerCase().includes(queryParam)
      );
    }

    res.json({ items });
  });

  app.post('/api/pricing/estimate', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const mode = typeof body.mode === 'string' && VALID_MODES.has(body.mode) ? body.mode : 'rent';
    const rawDays = typeof body.days === 'number' && Number.isFinite(body.days) ? Math.round(body.days) : 3;
    const durationDays = Math.max(1, Math.min(90, rawDays));

    const rentPricePerDay = clampNonNegativeNumber(body.rentPricePerDay, 500000);
    const borrowDeposit = clampNonNegativeNumber(body.borrowDeposit, 500000);
    const secondhandPrice = clampNonNegativeNumber(body.secondhandPrice, 2000000);
    const newPrice = clampNonNegativeNumber(body.newPrice, 2000000);
    const retailPrice = Math.max(clampNonNegativeNumber(body.retailPrice, 2000000), newPrice, 1);

    let baseCharge = 0;
    let serviceFee = 0;
    let depositAmount = 0;

    if (mode === 'rent') {
      baseCharge = rentPricePerDay * durationDays;
      serviceFee = Math.round(baseCharge * 0.08);
      depositAmount = Math.round(borrowDeposit * 0.5);
    } else if (mode === 'borrow') {
      baseCharge = 0;
      serviceFee = Math.max(99, Math.round(borrowDeposit * 0.04));
      depositAmount = borrowDeposit;
    } else if (mode === 'secondhand') {
      baseCharge = secondhandPrice;
      serviceFee = Math.round(secondhandPrice * 0.03);
      depositAmount = 0;
    } else {
      baseCharge = newPrice > 0 ? newPrice : retailPrice;
      serviceFee = 0;
      depositAmount = 0;
    }

    const totalPayableNow = baseCharge + serviceFee + depositAmount;
    const netCostAfterDeposit = baseCharge + serviceFee;
    const savingsVsRetail = Math.max(0, retailPrice - netCostAfterDeposit);
    const savingsPercent = retailPrice > 0 ? Math.min(99, Math.round((savingsVsRetail / retailPrice) * 100)) : 0;

    res.json({
      mode,
      durationDays,
      baseCharge,
      serviceFee,
      depositAmount,
      totalPayableNow,
      savingsVsRetail,
      savingsPercent,
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app;
}

const PORT = 3000;
createApp().then((app) => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JUST ONCE server running on http://0.0.0.0:${PORT}`);
  });
});
