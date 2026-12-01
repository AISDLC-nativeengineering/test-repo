export const DEMO_MARKET_DEMAND = [
  { id: 'demand-1', region: 'North', demandValue: 72.4, timestamp: '2026-12-01T10:00:00Z' },
  { id: 'demand-2', region: 'North', demandValue: 78.1, timestamp: '2026-12-01T10:15:00Z' },
  { id: 'demand-3', region: 'North', demandValue: 94.8, timestamp: '2026-12-01T10:30:00Z' },
];

export const DEMO_COMPETITOR_PRICES = [
  { productId: 'holiday-tree-01', competitorPrice: 42.99, retrievalDate: '2026-12-01T10:30:00Z' },
  { productId: 'holiday-lights-02', competitorPrice: 18.75, retrievalDate: '2026-12-01T10:30:00Z' },
  { productId: 'gift-set-03', competitorPrice: 29.50, retrievalDate: '2026-12-01T10:30:00Z' },
];

export const fetchMarketDemand = async () =>
  DEMO_MARKET_DEMAND.map((item) => ({ ...item }));

export const fetchCompetitorPrices = async () =>
  DEMO_COMPETITOR_PRICES.map((item) => ({ ...item }));

export const calculateDemandChange = (samples) => {
  if (!Array.isArray(samples) || samples.length < 2) return 0;
  const ordered = [...samples].sort(
    (left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime(),
  );
  const previous = ordered[ordered.length - 2].demandValue;
  const current = ordered[ordered.length - 1].demandValue;
  if (!Number.isFinite(previous) || previous === 0) return 0;
  return ((current - previous) / previous) * 100;
};

export const findDemandExceptions = (samples, threshold) => {
  if (!Number.isFinite(threshold) || threshold < 0) return [];
  const change = calculateDemandChange(samples);
  if (Math.abs(change) <= threshold) return [];
  const latest = [...samples].sort(
    (left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime(),
  ).at(-1);
  return latest ? [{ ...latest, changePercent: change }] : [];
};
