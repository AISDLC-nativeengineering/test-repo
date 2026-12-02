export const DISPLAY_INPUTS = ['HDMI 1', 'HDMI 2', 'Streaming'];
let nextConnectedDeviceId = 1;
let nextReminderId = 1;

export const DEMO_DEVICES = [
  {
    id: 'living-room-light',
    name: 'Living room light',
    type: 'light',
    isOnline: true,
    state: { status: 'on', brightness: 80 },
  },
  {
    id: 'kitchen-light',
    name: 'Kitchen light',
    type: 'light',
    isOnline: false,
    state: { status: 'off', brightness: 0 },
  },
  {
    id: 'living-room-display',
    name: 'Living room display',
    type: 'display',
    isOnline: true,
    state: { status: 'on', inputSource: 'HDMI 1' },
  },
];

export const fetchDemoDevices = async () =>
  DEMO_DEVICES.map((device) => ({
    ...device,
    state: { ...device.state },
  }));

export const simulateDeviceAction = async (device, action, value) => {
  if (!device) {
    return { success: false, message: 'Device not found.' };
  }

  if (action === 'disconnect') {
    return {
      success: true,
      message: `${device.name} disconnected.`,
      updatedState: { ...device.state, status: 'disconnected' },
      updatedIsOnline: false,
    };
  }

  if (action === 'connect') {
    return {
      success: true,
      message: `${device.name} connected in demo mode.`,
      updatedState: {
        ...device.state,
        status: device.type === 'display' ? 'off' : 'on',
      },
      updatedIsOnline: true,
    };
  }

  if (!device.isOnline) {
    return { success: false, message: `${device.name} is offline.` };
  }

  if (action === 'toggle' && ['light', 'display'].includes(device.type)) {
    const status = device.state.status === 'on' ? 'off' : 'on';
    return {
      success: true,
      message: `${device.name} turned ${status}.`,
      updatedState: { ...device.state, status },
    };
  }

  if (
    action === 'setInputSource' &&
    device.type === 'display' &&
    DISPLAY_INPUTS.includes(value)
  ) {
    return {
      success: true,
      message: `${device.name} input changed to ${value}.`,
      updatedState: { ...device.state, inputSource: value },
    };
  }

  return { success: false, message: 'Unsupported device action.' };
};

const isValidIpv4Address = (address) => {
  const parts = address.split('.');
  return parts.length === 4 && parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const octet = Number(part);
    return octet >= 0 && octet <= 255;
  });
};

export const simulateDeviceConnection = async ({
  deviceName,
  ipAddress,
  port,
  authenticationToken,
  deviceType,
}) => {
  if (!deviceName.trim()) {
    return { success: false, message: 'Enter a device name.' };
  }
  if (!isValidIpv4Address(ipAddress)) {
    return { success: false, message: 'Enter a valid IPv4 address.' };
  }
  if (!Number.isInteger(Number(port)) || Number(port) < 1 || Number(port) > 65535) {
    return { success: false, message: 'Enter a port between 1 and 65535.' };
  }
  if (!authenticationToken.trim()) {
    return { success: false, message: 'Enter an authentication token.' };
  }
  if (!['light', 'display'].includes(deviceType)) {
    return { success: false, message: 'Choose a supported device type.' };
  }

  return {
    success: true,
    message: `${deviceName.trim()} connected in demo mode.`,
    device: {
      id: `connected-device-${nextConnectedDeviceId++}`,
      name: deviceName.trim(),
      type: deviceType,
      isOnline: true,
      state: deviceType === 'display'
        ? { status: 'off', inputSource: DISPLAY_INPUTS[0] }
        : { status: 'off', brightness: 0 },
    },
  };
};

export const fetchReminders = async () => {
  const stored = window.localStorage.getItem('smart-home-reminders');
  if (!stored) return [];
  try {
    const reminders = JSON.parse(stored);
    return Array.isArray(reminders) ? reminders : [];
  } catch {
    return [];
  }
};

const saveReminders = (reminders) => {
  window.localStorage.setItem('smart-home-reminders', JSON.stringify(reminders));
};

export const createReminder = async ({ date, time, message }) => {
  const trimmedMessage = message.trim();
  if (!date || !time) {
    return { success: false, message: 'Enter a date and time.' };
  }
  if (!trimmedMessage) {
    return { success: false, message: 'Enter a reminder message.' };
  }

  const dueAt = new Date(`${date}T${time}`);
  if (Number.isNaN(dueAt.getTime())) {
    return { success: false, message: 'Enter a valid date and time.' };
  }
  if (dueAt.getTime() <= Date.now()) {
    return { success: false, message: 'Choose a reminder time in the future.' };
  }

  const reminders = await fetchReminders();
  const reminder = {
    id: `reminder-${nextReminderId++}`,
    date,
    time,
    message: trimmedMessage,
    dueAt: dueAt.toISOString(),
  };
  saveReminders([...reminders, reminder]);
  return { success: true, message: `Reminder set for ${date} at ${time}.`, reminder };
};

export const deleteReminder = async (reminderId) => {
  const reminders = await fetchReminders();
  const remaining = reminders.filter((reminder) => reminder.id !== reminderId);
  if (remaining.length === reminders.length) {
    return { success: false, message: 'Reminder not found.' };
  }
  saveReminders(remaining);
  return { success: true, message: 'Reminder deleted.', reminders: remaining };
};

export const getDueReminders = (reminders, now = new Date()) =>
  reminders.filter((reminder) =>
    reminder.dueAt &&
    new Date(reminder.dueAt).getTime() <= now.getTime(),
  );
