/** Someone, usually the admin, asked for the free days reminder to be shown now. */
let requested = false;
const listeners = new Set<() => void>();

export const requestReminder = (): void => {
  requested = true;
  listeners.forEach(listener => listener());
};

export const takeReminderRequest = (): boolean => {
  const was = requested;
  requested = false;
  return was;
};

export const onReminderRequest = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
