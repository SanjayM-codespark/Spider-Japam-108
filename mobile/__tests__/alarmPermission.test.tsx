/**
 * @format
 */
import React from 'react';
import {AppState, Platform} from 'react-native';
import ReactTestRenderer, {act} from 'react-test-renderer';
import notifee from '@notifee/react-native';
import AlarmPermissionGate from '../src/components/AlarmPermissionModal/AlarmPermissionGate';

jest.mock('@notifee/react-native', () => ({
  __esModule: true,
  default: {
    getNotificationSettings: jest.fn(),
    openAlarmPermissionSettings: jest.fn(),
  },
  AndroidNotificationSetting: {NOT_SUPPORTED: -1, DISABLED: 0, ENABLED: 1},
}));

jest.mock('../src/context/ThemeContext', () => ({
  useTheme: () => ({colors: require('../src/theme/colors').lightColors}),
}));

const setting = (alarm: number) =>
  (notifee.getNotificationSettings as jest.Mock).mockResolvedValue({
    android: {alarm},
  });

describe('AlarmPermissionGate', () => {
  let comeBack: () => Promise<void>;

  beforeEach(() => {
    Platform.OS = 'android';
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
      comeBack = async () => {
        await act(async () => listener('active'));
      };
      return {remove: jest.fn()} as any;
    });
  });

  const render = async (onGranted: jest.Mock) => {
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <AlarmPermissionGate onGranted={onGranted} />,
      );
    });
    return tree;
  };

  const text = (tree: ReactTestRenderer.ReactTestRenderer) =>
    JSON.stringify(tree.toJSON());

  it('keeps asking, with no way to skip, until the permission is on', async () => {
    const onGranted = jest.fn();
    setting(0);
    const tree = await render(onGranted);
    expect(text(tree)).toContain('Enable alarm delivery');
    expect(text(tree)).not.toContain('Skip');

    // Back from settings without turning it on.
    await comeBack();
    expect(text(tree)).toContain('Enable alarm delivery');
    expect(onGranted).not.toHaveBeenCalled();

    setting(1);
    await comeBack();
    expect(text(tree)).not.toContain('Enable alarm delivery');
    expect(onGranted).toHaveBeenCalledWith(true);
    await act(async () => tree.unmount());
  });

  it('stays out of the way when the permission is already on', async () => {
    const onGranted = jest.fn();
    setting(1);
    const tree = await render(onGranted);
    expect(text(tree)).not.toContain('Enable alarm delivery');
    expect(onGranted).toHaveBeenCalledWith(false);
    await act(async () => tree.unmount());
  });
});
