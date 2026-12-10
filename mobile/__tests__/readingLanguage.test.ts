/**
 * @format
 */
import type {LibraryContent} from '../src/services/library';
import {inLanguage, readingLanguages} from '../src/services/readingLanguage';

const content = {
  id: 1,
  title: 'Achamana Mantras',
  content: 'Om Keshavaya Svaha',
  meaning: 'Sipping water',
  language: 'en',
  translations: {
    hi: {title: 'आचमन मंत्र', content: 'ॐ केशवाय स्वाहा'},
    ta: {title: 'only a title'},
  },
} as unknown as LibraryContent;

describe('reading languages', () => {
  it('offers only the languages that have text', () => {
    expect(readingLanguages(content)).toEqual(['en', 'hi']);
  });

  it('shows the chosen language, keeping what it has no version of', () => {
    const hindi = inLanguage(content, 'hi');
    expect(hindi.title).toBe('आचमन मंत्र');
    expect(hindi.content).toBe('ॐ केशवाय स्वाहा');
    expect(hindi.meaning).toBe('Sipping water');
  });

  it('falls back to the main text for a language with none', () => {
    expect(inLanguage(content, 'ta')).toBe(content);
    expect(inLanguage(content, null)).toBe(content);
  });
});
