import React from 'react';
import { useTranslation } from 'react-i18next';
import './LanguageSwitcher.css';

interface LanguageSwitcherProps {
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ className = '' }) => {
  const { i18n, t } = useTranslation();

  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
    
    // Store language preference in localStorage
    localStorage.setItem('museum-language', language);
    
    // Dispatch custom event for other components to listen to
    window.dispatchEvent(new CustomEvent('languageChanged', { 
      detail: { language } 
    }));
  };

  const currentLanguage = i18n.language;

  return (
    <div className={`language-switcher ${className}`}>
      <label htmlFor="language-select" className="language-label">
        {t('ui.language')}:
      </label>
      <select
        id="language-select"
        className="language-select"
        value={currentLanguage}
        onChange={(e) => handleLanguageChange(e.target.value)}
        aria-label={t('a11y.languageSelector')}
      >
        <option value="tr">Türkçe</option>
        <option value="en">English</option>
      </select>
    </div>
  );
};

export default LanguageSwitcher;