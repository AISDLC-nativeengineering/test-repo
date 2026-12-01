import React, { useEffect, useMemo, useState } from 'react';

import {
  calculateDemandChange,
  fetchCompetitorPrices,
  fetchMarketDemand,
  findDemandExceptions,
} from './pricingApi';
import './PricingDashboard.css';

const PricingDashboard = () => {
  const [marketDemand, setMarketDemand] = useState([]);
  const [competitorPrices, setCompetitorPrices] = useState([]);
  const [threshold, setThreshold] = useState('10');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMarketDemand(), fetchCompetitorPrices()])
      .then(([demand, prices]) => {
        if (cancelled) return;
        setMarketDemand(demand);
        setCompetitorPrices(prices);
        setStatusMessage('Market demand and competitor prices refreshed.');
      })
      .catch(() => {
        if (!cancelled) setErrorMessage('Unable to refresh pricing data.');
      });
    return () => {
      cancelled = true;
    };
  }, [refreshCount]);

  const latestDemand = useMemo(
    () => [...marketDemand].sort(
      (left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
    )[0],
    [marketDemand],
  );
  const numericThreshold = Number(threshold);
  const demandChange = calculateDemandChange(marketDemand);
  const exceptions = findDemandExceptions(marketDemand, numericThreshold);

  const refreshData = () => {
    setErrorMessage('');
    setRefreshCount((count) => count + 1);
  };

  return (
    <section className="pricing-dashboard" aria-labelledby="pricing-heading">
      <h1 id="pricing-heading">Pricing</h1>
      <p>Review real-time market demand and competitor pricing signals.</p>

      <div className="pricing-controls">
        <label htmlFor="demand-threshold">Demand change threshold (%)</label>
        <input
          id="demand-threshold"
          type="number"
          min="0"
          step="1"
          value={threshold}
          onChange={(event) => setThreshold(event.target.value)}
        />
        <button type="button" onClick={refreshData}>Refresh market data</button>
      </div>

      {errorMessage && <p className="pricing-error" role="alert">{errorMessage}</p>}

      {latestDemand && (
        <div className="pricing-summary" aria-label="Latest pricing signals">
          <article>
            <span>Latest demand</span>
            <strong>{latestDemand.demandValue.toFixed(1)}</strong>
            <small>{latestDemand.region} at {new Date(latestDemand.timestamp).toLocaleTimeString()}</small>
          </article>
          <article>
            <span>Change from prior sample</span>
            <strong>{demandChange >= 0 ? '+' : ''}{demandChange.toFixed(1)}%</strong>
          </article>
        </div>
      )}

      {exceptions.length > 0 && (
        <div className="pricing-exception" role="alert">
          <h2>Demand fluctuation exception</h2>
          {exceptions.map((item) => (
            <p key={item.id}>
              {item.region} demand changed by {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(1)}%,
              exceeding the {numericThreshold}% threshold.
            </p>
          ))}
        </div>
      )}

      <div className="pricing-columns">
        <section aria-labelledby="market-demand-heading">
          <h2 id="market-demand-heading">Market demand</h2>
          <table>
            <thead>
              <tr><th scope="col">Region</th><th scope="col">Demand</th><th scope="col">Timestamp</th></tr>
            </thead>
            <tbody>
              {marketDemand.map((item) => (
                <tr key={item.id}>
                  <td>{item.region}</td>
                  <td>{item.demandValue.toFixed(1)}</td>
                  <td>{new Date(item.timestamp).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="competitor-prices-heading">
          <h2 id="competitor-prices-heading">Competitor prices</h2>
          <table>
            <thead>
              <tr><th scope="col">Product</th><th scope="col">Competitor price</th></tr>
            </thead>
            <tbody>
              {competitorPrices.map((item) => (
                <tr key={item.productId}>
                  <td>{item.productId}</td>
                  <td>${item.competitorPrice.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <p className="pricing-status" role="status">{statusMessage}</p>
    </section>
  );
};

export default PricingDashboard;
