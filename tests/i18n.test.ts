import { afterEach, describe, expect, it } from 'vitest';
import { formatBytes } from '../src/shared/display';
import { classifyError } from '../src/shared/errors';
import { language, locale, setLocale, t } from '../src/shared/i18n';
import { ptBR } from '../src/shared/pt-BR';

afterEach(() => setLocale('pt-BR'));

describe('language', () => {
  it('uses Portuguese for any Portuguese system and English for the rest', () => {
    for (const tag of ['pt-BR', 'pt-PT', 'pt']) {
      setLocale(tag);
      expect(language()).toBe('pt-BR');
    }
    for (const tag of ['en-US', 'es-ES', 'de', '', undefined]) {
      setLocale(tag);
      expect(language()).toBe('en');
    }
  });

  it('keeps the regional format of English systems', () => {
    setLocale('en-GB');
    expect(locale()).toBe('en-GB');
    setLocale('fr-FR');
    expect(locale()).toBe('en-US');
  });

  it('fills in the values, in any order', () => {
    expect(t('{0} of {1}', 3, 10)).toBe('3 de 10');
    setLocale('en-US');
    expect(t('{0} of {1}', 3, 10)).toBe('3 of 10');
  });

  it('has the same placeholders in every translation', () => {
    const marks = (text: string) => (text.match(/\{\d\}/g) ?? []).sort();
    for (const [english, portuguese] of Object.entries(ptBR)) {
      expect(marks(portuguese), english).toEqual(marks(english));
      expect(portuguese.trim(), english).not.toBe('');
    }
  });
});

describe('text in English', () => {
  it('uses the decimal point and English error messages', () => {
    setLocale('en-US');
    expect(formatBytes(1.5 * 1024 ** 3)).toBe('1.5 GB');
    expect(classifyError('ERROR: ffmpeg not found').title).toBe('ffmpeg is not installed');
  });
});
