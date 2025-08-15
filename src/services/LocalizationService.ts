import i18n from '../i18n';
import type { LocalizedString } from '../types';

/**
 * LocalizationService - Handles dynamic localization and content management
 * Provides utilities for working with localized content and language switching
 */
export class LocalizationService {
  private static instance: LocalizationService;
  private currentLanguage: 'tr' | 'en' = 'tr';
  private languageChangeListeners: Array<(language: 'tr' | 'en') => void> = [];

  private constructor() {
    // Initialize with stored language preference or default
    const storedLanguage = localStorage.getItem('museum-language') as 'tr' | 'en';
    if (storedLanguage && (storedLanguage === 'tr' || storedLanguage === 'en')) {
      this.currentLanguage = storedLanguage;
      i18n.changeLanguage(storedLanguage);
    }

    // Listen for language changes
    i18n.on('languageChanged', (lng) => {
      this.currentLanguage = lng as 'tr' | 'en';
      this.notifyLanguageChange();
    });

    // Listen for custom language change events
    window.addEventListener('languageChanged', (event: any) => {
      this.currentLanguage = event.detail.language;
      this.notifyLanguageChange();
    });
  }

  /**
   * Get singleton instance
   */
  static getInstance(): LocalizationService {
    if (!LocalizationService.instance) {
      LocalizationService.instance = new LocalizationService();
    }
    return LocalizationService.instance;
  }

  /**
   * Get current language
   */
  getCurrentLanguage(): 'tr' | 'en' {
    return this.currentLanguage;
  }

  /**
   * Change language
   */
  async changeLanguage(language: 'tr' | 'en'): Promise<void> {
    if (this.currentLanguage === language) {
      return;
    }

    try {
      await i18n.changeLanguage(language);
      this.currentLanguage = language;
      localStorage.setItem('museum-language', language);
      
      // Dispatch custom event
      window.dispatchEvent(new CustomEvent('languageChanged', { 
        detail: { language } 
      }));
      
      console.log(`Language changed to: ${language}`);
    } catch (error) {
      console.error('Error changing language:', error);
      throw error;
    }
  }

  /**
   * Get localized string from LocalizedString object
   */
  getLocalizedString(localizedString: LocalizedString): string {
    return localizedString[this.currentLanguage] || localizedString.en || localizedString.tr || '';
  }

  /**
   * Get translation using i18n key
   */
  translate(key: string, options?: any): string {
    return i18n.t(key, options);
  }

  /**
   * Check if a translation key exists
   */
  hasTranslation(key: string): boolean {
    return i18n.exists(key);
  }

  /**
   * Add language change listener
   */
  addLanguageChangeListener(listener: (language: 'tr' | 'en') => void): void {
    this.languageChangeListeners.push(listener);
  }

  /**
   * Remove language change listener
   */
  removeLanguageChangeListener(listener: (language: 'tr' | 'en') => void): void {
    const index = this.languageChangeListeners.indexOf(listener);
    if (index > -1) {
      this.languageChangeListeners.splice(index, 1);
    }
  }

  /**
   * Notify all listeners of language change
   */
  private notifyLanguageChange(): void {
    this.languageChangeListeners.forEach(listener => {
      try {
        listener(this.currentLanguage);
      } catch (error) {
        console.error('Error in language change listener:', error);
      }
    });
  }

  /**
   * Get available languages
   */
  getAvailableLanguages(): Array<{ code: 'tr' | 'en'; name: string; nativeName: string }> {
    return [
      { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
      { code: 'en', name: 'English', nativeName: 'English' }
    ];
  }

  /**
   * Format number according to current locale
   */
  formatNumber(number: number, options?: Intl.NumberFormatOptions): string {
    const locale = this.currentLanguage === 'tr' ? 'tr-TR' : 'en-US';
    return new Intl.NumberFormat(locale, options).format(number);
  }

  /**
   * Format date according to current locale
   */
  formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
    const locale = this.currentLanguage === 'tr' ? 'tr-TR' : 'en-US';
    return new Intl.DateTimeFormat(locale, options).format(date);
  }

  /**
   * Get direction for current language (for RTL support if needed in future)
   */
  getDirection(): 'ltr' | 'rtl' {
    // Both Turkish and English are LTR languages
    return 'ltr';
  }

  /**
   * Preload translations for better performance
   */
  async preloadTranslations(): Promise<void> {
    try {
      // Preload both languages
      await Promise.all([
        i18n.loadLanguages(['tr', 'en'])
      ]);
      console.log('Translations preloaded successfully');
    } catch (error) {
      console.error('Error preloading translations:', error);
    }
  }

  /**
   * Get localized content with fallback
   */
  getLocalizedContent(
    content: LocalizedString | string | undefined, 
    fallback: string = ''
  ): string {
    if (!content) {
      return fallback;
    }

    if (typeof content === 'string') {
      return content;
    }

    return this.getLocalizedString(content) || fallback;
  }

  /**
   * Create localized string object
   */
  createLocalizedString(tr: string, en: string): LocalizedString {
    return { tr, en };
  }

  /**
   * Validate localized string
   */
  isValidLocalizedString(obj: any): obj is LocalizedString {
    return obj && 
           typeof obj === 'object' && 
           typeof obj.tr === 'string' && 
           typeof obj.en === 'string';
  }
}

// Export singleton instance
export const localizationService = LocalizationService.getInstance();