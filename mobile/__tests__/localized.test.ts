import {setCurrentLanguage} from '../src/i18n';
import {displayName, helpText, rememberName, titleOf} from '../src/services/localized';

afterEach(() => setCurrentLanguage('en'));

test('picks the server text for the app language, else the English', () => {
  rememberName('Bhajans', {ta: {name: 'பஜனைகள்'}});
  const entry = {title: 'Aarti', translations: {ml: {title: 'ആരതീ'}}};
  const help = {title: 'About', content: '<p>Hi</p>', translations: {hi: {title: 'जानकारी'}}};

  expect(displayName('Bhajans')).toBe('Bhajans');
  expect(titleOf(entry)).toBe('Aarti');

  setCurrentLanguage('ta');
  expect(displayName('Bhajans')).toBe('பஜனைகள்');
  setCurrentLanguage('ml');
  expect(titleOf(entry)).toBe('ആരതീ');
  setCurrentLanguage('hi');
  expect(helpText(help, 'title')).toBe('जानकारी');
  expect(helpText(help, 'content')).toBe('<p>Hi</p>');
});
