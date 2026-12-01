import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import PricingDashboard from './PricingDashboard';
import {
  calculateDemandChange,
  findDemandExceptions,
} from './pricingApi';

afterEach(cleanup);

describe('pricing dashboard', () => {
  it('shows demand signals and competitor prices', async () => {
    render(<PricingDashboard />);

    expect(await screen.findByText('holiday-tree-01')).toBeInTheDocument();
    expect(screen.getByText('$42.99')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Market demand' })).toBeInTheDocument();
  });

  it('flags demand fluctuations above the configured threshold', async () => {
    const user = userEvent.setup();
    render(<PricingDashboard />);
    await screen.findByText('holiday-tree-01');

    const threshold = screen.getByLabelText('Demand change threshold (%)');
    await user.clear(threshold);
    await user.type(threshold, '5');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Demand fluctuation exception',
    );
  });

  it('calculates demand changes and only returns qualifying exceptions', () => {
    const samples = [
      { id: '1', region: 'North', demandValue: 80, timestamp: '2026-12-01T10:00:00Z' },
      { id: '2', region: 'North', demandValue: 100, timestamp: '2026-12-01T10:15:00Z' },
    ];
    expect(calculateDemandChange(samples)).toBe(25);
    expect(findDemandExceptions(samples, 20)).toHaveLength(1);
    expect(findDemandExceptions(samples, 30)).toHaveLength(0);
  });
});
