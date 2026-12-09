import { describe, it, expect } from 'vitest';
import { DEFAULT_LANG, isLang, makeT } from '../lib/i18n/core';
import manifest from '../app/manifest';
describe('English-first language defaults', () => {
  it('defaults to English and keeps Hindi selectable', () => {
    expect(DEFAULT_LANG).toBe('en');
    expect(isLang('en')).toBe(true);
    expect(isLang('hi')).toBe(true);
    expect(isLang('fr')).toBe(false);
    expect(makeT(DEFAULT_LANG).t('home')).toBe('Home');
    expect(makeT('hi').t('home')).not.toBe('Home');
  });
  it('uses English PWA metadata', () => expect(manifest().lang).toBe('en'));
});
