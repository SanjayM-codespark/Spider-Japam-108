import {
  onPendingTarget,
  openFromNotification,
  parseTarget,
  takePendingTarget,
} from '../src/services/push';

// FCM hands every value over as a string.
const category = {categoryId: '3', categoryName: 'Bhakti'};
const subcategory = {...category, subcategoryId: '7', subcategoryName: 'Shiva'};

test('a category alone opens the category page', () => {
  expect(parseTarget(category)).toEqual({
    screen: 'Category',
    params: {categoryId: 3, categoryName: 'Bhakti'},
  });
});

test('a subcategory opens its content titles', () => {
  expect(parseTarget(subcategory)).toEqual({
    screen: 'Subcategory',
    params: {
      categoryId: 3,
      categoryName: 'Bhakti',
      subcategoryId: 7,
      subcategoryName: 'Shiva',
    },
  });
});

test('a chosen content opens that reading', () => {
  expect(parseTarget({...subcategory, contentId: '42'})).toEqual({
    screen: 'Content',
    params: {contentId: 42},
  });
});

test('no target just opens the app', () => {
  expect(parseTarget(undefined)).toBeNull();
  expect(parseTarget({})).toBeNull();
  expect(parseTarget({categoryId: 'abc'})).toBeNull();
});

test('a tap waits until it is taken, once', () => {
  const heard = jest.fn();
  const stop = onPendingTarget(heard);
  openFromNotification(category);
  stop();

  expect(heard).toHaveBeenCalledTimes(1);
  expect(takePendingTarget()?.screen).toBe('Category');
  expect(takePendingTarget()).toBeNull();
});
