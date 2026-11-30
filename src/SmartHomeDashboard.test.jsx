import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import SmartHomeDashboard from './SmartHomeDashboard';
import { DEMO_DEVICES, simulateDeviceAction } from './smartHomeApi';

afterEach(cleanup);

describe('smart home dashboard', () => {
  it('shows example lights and displays and simulates device controls', async () => {
    const user = userEvent.setup();
    render(<SmartHomeDashboard />);

    expect(await screen.findByText('Living room light')).toBeInTheDocument();
    expect(screen.getByText('Living room display')).toBeInTheDocument();

    const light = screen.getByRole('heading', { name: 'Living room light' }).closest('article');
    await user.click(within(light).getByRole('button', { name: 'Turn off Living room light' }));
    expect(within(light).getByText('Status: off')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Living room light turned off.');

    await user.selectOptions(
      screen.getByLabelText('Input source for Living room display'),
      'Streaming',
    );
    expect(screen.getByText('Input source: Streaming')).toBeInTheDocument();
  });

  it('prevents controls for offline devices and reports simulated errors', async () => {
    render(<SmartHomeDashboard />);
    expect(await screen.findByText('Kitchen light')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Turn on Kitchen light' })).toBeDisabled();
    await expect(simulateDeviceAction(DEMO_DEVICES[1], 'toggle')).resolves.toEqual({
      success: false,
      message: 'Kitchen light is offline.',
    });
  });

  it('validates connection details and adds a device without retaining its token', async () => {
    const user = userEvent.setup();
    render(<SmartHomeDashboard />);
    await screen.findByText('Living room light');

    await user.type(screen.getByLabelText('Device name'), 'Office display');
    await user.selectOptions(screen.getByLabelText('Device type'), 'display');
    await user.type(screen.getByLabelText('IPv4 address'), '300.1.1.1');
    await user.clear(screen.getByLabelText('Port'));
    await user.type(screen.getByLabelText('Port'), '70000');
    await user.type(screen.getByLabelText('Authentication token'), 'demo-token');
    await user.click(screen.getByRole('button', { name: 'Connect' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid IPv4 address.');
    expect(screen.queryByText('Office display')).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText('IPv4 address'));
    await user.type(screen.getByLabelText('IPv4 address'), '192.168.1.20');
    await user.clear(screen.getByLabelText('Port'));
    await user.type(screen.getByLabelText('Port'), '8080');
    await user.click(screen.getByRole('button', { name: 'Connect' }));

    expect(await screen.findByText('Office display')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Office display connected in demo mode.');
    expect(screen.queryByDisplayValue('demo-token')).not.toBeInTheDocument();
  });
});
