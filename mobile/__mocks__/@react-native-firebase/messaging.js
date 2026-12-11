module.exports = {
  getMessaging: jest.fn(() => ({})),
  subscribeToTopic: jest.fn(() => Promise.resolve()),
  getInitialNotification: jest.fn(() => Promise.resolve(null)),
  onNotificationOpenedApp: jest.fn(() => () => {}),
  onMessage: jest.fn(() => () => {}),
  setBackgroundMessageHandler: jest.fn(),
};
