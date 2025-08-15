import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { localizationService } from '../services/LocalizationService';
import type { LocalizedString } from '../types';

/**
 * Custom hook for localization functionality
 * Provides easy access to translations and localized content
 */
export const useLocalization = () => {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState<'tr' | 'en'>(
    localizationService.getCurrentLanguage()
  );

  useEffect(() => {
    const handleLanguageChange = (language: 'tr' | 'en') => {
      setCurrentLanguage(language);
    };

    // Add listener for language changes
    localizationService.addLanguageChangeListener(handleLanguageChange);

    // Cleanup listener on unmount
    return () => {
      localizationService.removeLanguageChangeListener(handleLanguageChange);
    };
  }, []);

  /**
   * Get localized string from LocalizedString object
   */
  const getLocalizedString = (localizedString: LocalizedString): string => {
    return localizationService.getLocalizedString(localizedString);
  };

  /**
   * Get localized content with fallback
   */
  const getLocalizedContent = (
    content: LocalizedString | string | undefined, 
    fallback: string = ''
  ): string => {
    return localizationService.getLocalizedContent(content, fallback);
  };

  /**
   * Change language
   */
  const changeLanguage = async (language: 'tr' | 'en'): Promise<void> => {
    await localizationService.changeLanguage(language);
  };

  /**
   * Format number according to current locale
   */
  const formatNumber = (number: number, options?: Intl.NumberFormatOptions): string => {
    return localizationService.formatNumber(number, options);
  };

  /**
   * Format date according to current locale
   */
  const formatDate = (date: Date, options?: Intl.DateTimeFormatOptions): string => {
    return localizationService.formatDate(date, options);
  };

  /**
   * Get available languages
   */
  const getAvailableLanguages = () => {
    return localizationService.getAvailableLanguages();
  };

  return {
    // Current language state
    currentLanguage,
    
    // Translation functions
    t,
    translate: t,
    getLocalizedString,
    getLocalizedContent,
    
    // Language management
    changeLanguage,
    getAvailableLanguages,
    
    // Formatting utilities
    formatNumber,
    formatDate,
    
    // i18n instance for advanced usage
    i18n,
    
    // Localization service for direct access
    localizationService
  };
};

export default useLocalization;