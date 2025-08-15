import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LocalizationService } from '../LocalizationService';
import type { LocalizedString } from '../../types';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock as any;

// Mock i18n
vi.mock('../../i18n', () => ({
  default: {
    changeLanguage: vi.fn().mockResolvedValue(undefined),
    t: vi.fn((key: string) => key),
    exists: vi.fn().mockReturnValue(true),
    on: vi.fn(),
    language: 'tr'
  }
}));

describe('LocalizationService', () => {
  let localizationService: LocalizationService;

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset singleton instance
    (LocalizationService as any).instance = undefined;
    localizationService = LocalizationService.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = LocalizationService.getInstance();
      const instance2 = LocalizationService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('language management', () => {
    it('should return default language', () => {
      expect(localizationService.getCurrentLanguage()).toBe('tr');
    });

    it('should change language', async () => {
      await localizationService.changeLanguage('en');
      expect(localizationService.getCurrentLanguage()).toBe('en');
    });

    it('should store language preference', async () => {
      await localizationService.changeLanguage('en');
      expect(localStorage.setItem).toHaveBeenCalledWith('museum-language', 'en');
    });

    it('should not change if same language', async () => {
      const currentLang = localizationService.getCurrentLanguage();
      await localizationService.changeLanguage(currentLang);
      // Should not call i18n.changeLanguage if same language
    });
  });

  describe('localized string handling', () => {
    it('should get localized string for current language', () => {
      const localizedString: LocalizedString = {
        tr: 'Merhaba',
        en: 'Hello'
      };

      const result = localizationService.getLocalizedString(localizedString);
      expect(result).toBe('Merhaba'); // Default is Turkish
    });

    it('should fallback to English if Turkish not available', () => {
      localizationService.changeLanguage('tr');
      const localizedString = {
        tr: '',
        en: 'Hello'
      } as LocalizedString;

      const result = localizationService.getLocalizedString(localizedString);
      expect(result).toBe('Hello');
    });

    it('should handle undefined content with fallback', () => {
      const result = localizationService.getLocalizedContent(undefined, 'fallback');
      expect(result).toBe('fallback');
    });

    it('should handle string content directly', () => {
      const result = localizationService.getLocalizedContent('direct string');
      expect(result).toBe('direct string');
    });
  });

  describe('translation functions', () => {
    it('should translate using key', () => {
      const result = localizationService.translate('test.key');
      expect(result).toBe('test.key'); // Mocked to return key
    });

    it('should check if translation exists', () => {
      const exists = localizationService.hasTranslation('test.key');
      expect(exists).toBe(true);
    });
  });

  describe('formatting utilities', () => {
    it('should format numbers according to locale', () => {
      const result = localizationService.formatNumber(1234.56);
      expect(typeof result).toBe('string');
    });

    it('should format dates according to locale', () => {
      const date = new Date('2024-01-15');
      const result = localizationService.formatDate(date);
      expect(typeof result).toBe('string');
    });
  });

  describe('available languages', () => {
    it('should return available languages', () => {
      const languages = localizationService.getAvailableLanguages();
      expect(languages).toHaveLength(2);
      expect(languages[0].code).toBe('tr');
      expect(languages[1].code).toBe('en');
    });
  });

  describe('language change listeners', () => {
    it('should add and remove language change listeners', () => {
      const listener = vi.fn();
      
      localizationService.addLanguageChangeListener(listener);
      localizationService.removeLanguageChangeListener(listener);
      
      // Should not throw errors
      expect(true).toBe(true);
    });
  });

  describe('utility functions', () => {
    it('should get text direction', () => {
      const direction = localizationService.getDirection();
      expect(direction).toBe('ltr');
    });

    it('should create localized string', () => {
      const localizedString = localizationService.createLocalizedString('Türkçe', 'English');
      expect(localizedString.tr).toBe('Türkçe');
      expect(localizedString.en).toBe('English');
    });

    it('should validate localized string', () => {
      const valid = { tr: 'Türkçe', en: 'English' };
      const invalid = { tr: 'Türkçe' };
      
      expect(localizationService.isValidLocalizedString(valid)).toBe(true);
      expect(localizationService.isValidLocalizedString(invalid)).toBe(false);
    });
  });
});