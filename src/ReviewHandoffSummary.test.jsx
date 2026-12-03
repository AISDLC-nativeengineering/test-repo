import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import ReviewHandoffSummary from './ReviewHandoffSummary';
import { fetchHandoffSummary, validateHandoffReadiness } from './handoffApi';

afterEach(cleanup);

describe('review handoff summary', () => {
  it('shows recorded decisions and unresolved question alerts', async () => {
    render(<ReviewHandoffSummary />);

    expect(await screen.findByText(/employee wellness platform specification/i)).toBeInTheDocument();
    expect(screen.getByText('Confirm the final data-retention period.')).toBeInTheDocument();
    expect(screen.getByLabelText('Unresolved question alerts')).toBeInTheDocument();
  });

  it('blocks handoff while unresolved questions remain', async () => {
    const user = userEvent.setup();
    render(<ReviewHandoffSummary />);

    await screen.findByText('Confirm the final data-retention period.');
    await user.click(screen.getByRole('button', { name: 'Validate handoff readiness' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Handoff is not ready');
    expect(screen.getByText(/Resolve all unresolved questions/)).toBeInTheDocument();
  });

  it('returns readiness data for the API contracts', async () => {
    await expect(fetchHandoffSummary('spec-1')).resolves.toMatchObject({
      specificationId: 'spec-1',
      recordedDecisions: expect.any(Array),
      unresolvedQuestions: expect.any(Array),
    });
    await expect(validateHandoffReadiness({ specificationId: 'spec-1' })).resolves.toMatchObject({
      isReady: false,
    });
  });
});
