/**
 * @format
 */

import React from 'react';
import {AppState, Linking, NativeModules, Platform} from 'react-native';
import ReactTestRenderer, {act} from 'react-test-renderer';
import UpdateGate from '../src/components/UpdateGate/UpdateGate';

// The first render has to transform React Native, which can be slow.
jest.setTimeout(30000);

const check = jest.fn();
let openURL: jest.SpyInstance;
let resume: (state: string) => void;

beforeEach(() => {
  check.mockReset();
  openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  openURL.mockClear();
  Platform.OS = 'android';
  NativeModules.AppUpdate = {check};
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((
    _: string,
    listener: (state: string) => void,
  ) => {
    resume = listener;
    return {remove: () => {}};
  }) as any);
});

const render = async () => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(<UpdateGate />);
  });
  return tree;
};

const shown = (tree: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(tree.toJSON()).includes('Update required');

it('shows nothing when the app is up to date', async () => {
  check.mockResolvedValue('none');
  const tree = await render();
  expect(shown(tree)).toBe(false);
});

it('blocks the app, opening the store only when Update is tapped', async () => {
  check.mockResolvedValue('available');
  const tree = await render();
  await act(async () => resume('active'));
  expect(shown(tree)).toBe(true);
  expect(openURL).not.toHaveBeenCalled();

  await act(async () =>
    tree.root
      .findAll(node => node.props.accessibilityRole === 'button')[0]
      .props.onPress(),
  );
  expect(openURL).toHaveBeenCalledWith(
    'market://details?id=com.spidernaamjap',
  );
});

it('leaves the app usable when Play cannot say', async () => {
  check.mockRejectedValue(new Error('offline'));
  const tree = await render();
  expect(shown(tree)).toBe(false);
});
