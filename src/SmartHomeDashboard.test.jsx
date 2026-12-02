import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import SmartHomeDashboard from './SmartHomeDashboard';
import {
  DEMO_DEVICES,
  createReminder,
  deleteReminder,
  getDueReminders,
  simulateDeviceAction,
} from './smartHomeApi';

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
    expect(screen.getByRole('button', { name: 'Connect Kitchen light' })).toBeInTheDocument();
    await expect(simulateDeviceAction(DEMO_DEVICES[1], 'toggle')).resolves.toEqual({
      success: false,
      message: 'Kitchen light is offline.',
    });
  });

  it('disconnects and reconnects simulated appliances', async () => {
    const user = userEvent.setup();
    render(<SmartHomeDashboard />);
    await screen.findByText('Living room light');

    const light = screen.getByRole('heading', { name: 'Living room light' }).closest('article');
    await user.click(within(light).getByRole('button', { name: 'Disconnect Living room light' }));

    expect(within(light).getByText('Status: disconnected')).toBeInTheDocument();
    expect(within(light).getByText('Offline')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Living room light disconnected.');

    await user.click(within(light).getByRole('button', { name: 'Connect Living room light' }));
    expect(within(light).getByText('Status: on')).toBeInTheDocument();
    expect(within(light).getByText('Online')).toBeInTheDocument();
  });

  it('offers simulated connection setup when no devices are connected', async () => {
    const user = userEvent.setup();
    render(<SmartHomeDashboard />);
    await screen.findByText('Living room light');

    await user.click(screen.getByRole('button', { name: 'Disconnect Living room light' }));
    await user.click(screen.getByRole('button', { name: 'Disconnect Living room display' }));

    expect(screen.getByText('No devices are connected.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Simulate Device Connection' }));
    expect(screen.getByLabelText('Device name')).toHaveFocus();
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

  it('creates and deletes household reminders', async () => {
    const user = userEvent.setup();
    render(<SmartHomeDashboard />);

    await user.type(screen.getByLabelText('Message'), 'Take out the recycling');
    await user.click(screen.getByRole('button', { name: 'Add reminder' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a date and time.');

    const future = new Date(Date.now() + 86400000);
    const date = future.toISOString().slice(0, 10);
    const time = '18:30';
    await user.type(screen.getByLabelText('Date'), date);
    await user.type(screen.getByLabelText('Time'), time);
    await user.clear(screen.getByLabelText('Message'));
    await user.type(screen.getByLabelText('Message'), 'Take out the recycling');
    await user.click(screen.getByRole('button', { name: 'Add reminder' }));

    const scheduledReminders = screen.getByRole('region', { name: 'Scheduled reminders' });
    expect(scheduledReminders.querySelector('span')).toHaveTextContent('Take out the recycling');
    await user.click(screen.getByRole('button', { name: 'Delete Take out the recycling' }));
    expect(screen.queryByRole('region', { name: 'Scheduled reminders' })).not.toBeInTheDocument();
  });

  it('rejects past reminders and finds due reminders', async () => {
    await expect(createReminder({
      date: '2020-01-01',
      time: '10:00',
      message: 'Past reminder',
    })).resolves.toEqual({
      success: false,
      message: 'Choose a reminder time in the future.',
    });

    expect(getDueReminders([
      { id: 'due', dueAt: '2020-01-01T10:00:00.000Z' },
      { id: 'future', dueAt: '2099-01-01T10:00:00.000Z' },
    ], new Date('2026-01-01T10:00:00.000Z')).map((item) => item.id)).toEqual(['due']);

    await expect(deleteReminder('missing')).resolves.toEqual({
      success: false,
      message: 'Reminder not found.',
    });
  });
});
