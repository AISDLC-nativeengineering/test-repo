import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import WatchFeature from './WatchFeature';

const STORAGE_KEY = 'smart-home-watch-program';

afterEach(cleanup);

describe('watch feature', () => {
  it('lets the user select a sample programme and control simulated playback and volume', async () => {
    const user = userEvent.setup();
    render(<WatchFeature />);

    expect(screen.getByLabelText('Sample programme')).toHaveValue('morning-news');
    expect(screen.getByText('Stopped')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Sample programme'), 'nature-escape');
    expect(screen.getByRole('heading', { name: 'Nature Escape' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByText('Playing')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByText('Paused')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    await user.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByText('Stopped')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Volume'), { target: { value: '51' } });
    expect(screen.getByLabelText('Volume')).toHaveValue('51');
    expect(screen.getByText('51%')).toBeInTheDocument();
  });

  it('restores the selected programme after leaving and returning to Watch', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<WatchFeature />);

    await user.selectOptions(screen.getByLabelText('Sample programme'), 'cooking-classics');
    await user.click(screen.getByRole('button', { name: 'Play' }));
    await user.click(screen.getByRole('button', { name: 'Stop' }));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('cooking-classics');

    unmount();
    render(<WatchFeature />);

    expect(screen.getByLabelText('Sample programme')).toHaveValue('cooking-classics');
    expect(screen.getByRole('heading', { name: 'Cooking Classics' })).toBeInTheDocument();
  });
});
