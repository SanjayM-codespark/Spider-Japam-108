import {APP_LANGUAGES, setCurrentLanguage, t} from '../src/i18n';
import {TRANSLATIONS} from '../src/i18n/translations';

afterEach(() => setCurrentLanguage('en'));

const placeholders = (text: string) => (text.match(/\{\d+\}/g) ?? []).sort();

test('every entry has all four languages with the same placeholders', () => {
  Object.entries(TRANSLATIONS).forEach(([english, translations]) => {
    expect(translations).toHaveLength(APP_LANGUAGES.length - 1);
    translations.forEach(translation => {
      expect(translation.trim()).not.toBe('');
      expect({english, found: placeholders(translation)}).toEqual({
        english,
        found: placeholders(english),
      });
    });
  });
});

test('translates, fills values, and falls back to English', () => {
  expect(t('Streak: {0} days', [3])).toBe('Streak: 3 days');
  setCurrentLanguage('ta');
  expect(t('Settings')).toBe('அமைப்புகள்');
  setCurrentLanguage('ml');
  expect(t('Mala {0} complete', [2])).toBe('മാല 2 പൂർത്തിയായി');
  expect(t('Not in the dictionary')).toBe('Not in the dictionary');
  expect(t('constructor')).toBe('constructor');
});
