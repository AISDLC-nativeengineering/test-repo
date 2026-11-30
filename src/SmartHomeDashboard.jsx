import React, { useEffect, useState } from 'react';

import {
  DISPLAY_INPUTS,
  fetchDemoDevices,
  simulateDeviceAction,
  simulateDeviceConnection,
} from './smartHomeApi';
import WatchFeature from './WatchFeature';
import './SmartHomeDashboard.css';

const INITIAL_CONNECTION = {
  deviceName: '',
  ipAddress: '',
  port: '80',
  authenticationToken: '',
  deviceType: 'light',
};

const SmartHomeDashboard = () => {
  const [devices, setDevices] = useState([]);
  const [connection, setConnection] = useState(INITIAL_CONNECTION);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchDemoDevices()
      .then((loadedDevices) => {
        if (!cancelled) setDevices(loadedDevices);
      })
      .catch(() => {
        if (!cancelled) setErrorMessage('Unable to load demo devices.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const runDeviceAction = async (deviceId, action, value) => {
    const device = devices.find((item) => item.id === deviceId);
    const result = await simulateDeviceAction(device, action, value);
    if (!result.success) {
      setErrorMessage(result.message);
      setStatusMessage('');
      return;
    }

    setDevices((current) =>
      current.map((item) =>
        item.id === deviceId ? { ...item, state: result.updatedState } : item,
      ),
    );
    setErrorMessage('');
    setStatusMessage(result.message);
  };

  const handleConnectionChange = (event) => {
    const { name, value } = event.target;
    setConnection((current) => ({ ...current, [name]: value }));
    setErrorMessage('');
  };

  const handleConnect = async (event) => {
    event.preventDefault();
    const result = await simulateDeviceConnection(connection);
    if (!result.success) {
      setErrorMessage(result.message);
      setStatusMessage('');
      return;
    }

    setDevices((current) => [...current, result.device]);
    setConnection(INITIAL_CONNECTION);
    setErrorMessage('');
    setStatusMessage(result.message);
  };

  return (
    <section className="smart-home" aria-labelledby="smart-home-heading">
      <h1 id="smart-home-heading">Smart Home</h1>
      <p>View example device states and try simulated controls.</p>

      <div className="smart-home-devices" aria-label="Connected devices">
        {devices.map((device) => (
          <article className="smart-home-device" key={device.id}>
            <div className="smart-home-device-heading">
              <h2>{device.name}</h2>
              <span className={device.isOnline ? 'device-online' : 'device-offline'}>
                {device.isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            <p>Type: {device.type}</p>
            <p>Status: {device.state.status}</p>
            {device.type === 'light' && <p>Brightness: {device.state.brightness}%</p>}
            {device.type === 'display' && (
              <>
                <p>Input source: {device.state.inputSource}</p>
                <label htmlFor={`input-${device.id}`}>Input source for {device.name}</label>
                <select
                  id={`input-${device.id}`}
                  value={device.state.inputSource}
                  disabled={!device.isOnline}
                  onChange={(event) =>
                    runDeviceAction(device.id, 'setInputSource', event.target.value)
                  }
                >
                  {DISPLAY_INPUTS.map((input) => (
                    <option key={input} value={input}>{input}</option>
                  ))}
                </select>
              </>
            )}
            <button
              type="button"
              disabled={!device.isOnline}
              onClick={() => runDeviceAction(device.id, 'toggle')}
            >
              Turn {device.state.status === 'on' ? 'off' : 'on'} {device.name}
            </button>
          </article>
        ))}
      </div>

      <WatchFeature />

      <form className="smart-home-connect" onSubmit={handleConnect} noValidate>
        <h2>Connect a device</h2>
        <p>Demo only: connection details are validated locally and are not sent or saved.</p>
        <label htmlFor="device-name">Device name</label>
        <input
          id="device-name"
          name="deviceName"
          value={connection.deviceName}
          onChange={handleConnectionChange}
          required
        />
        <label htmlFor="device-type">Device type</label>
        <select
          id="device-type"
          name="deviceType"
          value={connection.deviceType}
          onChange={handleConnectionChange}
        >
          <option value="light">Light</option>
          <option value="display">Display</option>
        </select>
        <label htmlFor="device-ip">IPv4 address</label>
        <input
          id="device-ip"
          name="ipAddress"
          value={connection.ipAddress}
          onChange={handleConnectionChange}
          inputMode="decimal"
          autoComplete="off"
          required
        />
        <label htmlFor="device-port">Port</label>
        <input
          id="device-port"
          name="port"
          type="number"
          min="1"
          max="65535"
          value={connection.port}
          onChange={handleConnectionChange}
          required
        />
        <label htmlFor="device-token">Authentication token</label>
        <input
          id="device-token"
          name="authenticationToken"
          type="password"
          value={connection.authenticationToken}
          onChange={handleConnectionChange}
          autoComplete="new-password"
          required
        />
        <button type="submit">Connect</button>
      </form>

      <p className="smart-home-error" role="alert">{errorMessage}</p>
      <p className="smart-home-status" role="status">{statusMessage}</p>
    </section>
  );
};

export default SmartHomeDashboard;
