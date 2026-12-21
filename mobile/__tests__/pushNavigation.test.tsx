import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import usePushNotifications from '../src/hooks/usePushNotifications';
import {openFromNotification} from '../src/services/push';

const navigation = {dispatch: jest.fn()} as any;

const Probe = ({screen, token}: {screen?: string; token: string | null}) => {
  usePushNotifications(navigation, screen, token);
  return null;
};

test('opens the tapped page once inside the app', async () => {
  openFromNotification({categoryId: '3', categoryName: 'Bhakti'});

  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(<Probe screen="Splash" token={null} />);
  });
  await act(async () => tree.update(<Probe screen="Login" token="t" />));
  expect(navigation.dispatch).not.toHaveBeenCalled();

  await act(async () => tree.update(<Probe screen="Home" token="t" />));
  expect(navigation.dispatch).toHaveBeenCalledTimes(1);
  expect(navigation.dispatch.mock.calls[0][0]).toMatchObject({
    type: 'PUSH',
    payload: {name: 'Category', params: {categoryId: 3}},
  });

  // A tap while the app is already open moves straight there.
  await act(async () =>
    openFromNotification({
      categoryId: '3',
      subcategoryId: '7',
      subcategoryName: 'Shiva',
    }),
  );
  expect(navigation.dispatch.mock.calls[1][0]).toMatchObject({
    payload: {name: 'Subcategory'},
  });
});
