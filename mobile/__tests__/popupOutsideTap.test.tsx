import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import ConfirmModal from '../src/components/ConfirmModal/ConfirmModal';
import NoConnectionModal from '../src/components/NoConnectionModal/NoConnectionModal';

jest.mock('../src/context/ThemeContext', () => ({
  useTheme: () => ({
    colors: require('../src/theme/colors').lightColors,
    isDark: false,
  }),
}));

const render = async (popup: React.ReactElement) => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(popup);
  });
  return tree;
};

const tapOutside = (tree: ReactTestRenderer.ReactTestRenderer) =>
  act(() => {
    tree.root
      .findAll(node => node.props.accessibilityLabel === 'Close popup')[0]
      .props.onPress();
  });

test('tapping outside a confirmation cancels it', async () => {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  const tree = await render(
    <ConfirmModal
      visible
      title="Log out"
      message="Sure?"
      confirmText="Log out"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  await tapOutside(tree);
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});

test('tapping outside the no connection popup closes it', async () => {
  const onClose = jest.fn();
  const onRetry = jest.fn();
  const tree = await render(
    <NoConnectionModal visible message="Offline" onClose={onClose} onRetry={onRetry} />,
  );
  await tapOutside(tree);
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onRetry).not.toHaveBeenCalled();
});
