import React, { useState, useEffect } from 'react';
import type { Artifact } from '../types';
import { MediaViewer } from './media';
import './ArtifactInfoPanel.css';

interface ArtifactInfoPanelProps {
  artifact: Artifact | null;
  isVisible: boolean;
  onClose: () => void;
  language: 'tr' | 'en';
}

type TabType = 'overview' | 'details' | 'media' | 'sources';

export const ArtifactInfoPanel: React.FC<ArtifactInfoPanelProps> = ({
  artifact,
  isVisible,
  onClose,
  language = 'tr'
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isAnimating, setIsAnimating] = useState(false);

  // Reset to overview tab when artifact changes
  useEffect(() => {
    if (artifact) {
      setActiveTab('overview');
    }
  }, [artifact]);

  // Handle panel animation
  useEffect(() => {
    if (isVisible) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  if (!artifact) return null;

  const tabLabels = {
    overview: { tr: 'Özet', en: 'Overview' },
    details: { tr: 'Detay', en: 'Details' },
    media: { tr: 'Medya', en: 'Media' },
    sources: { tr: 'Kaynakça', en: 'Sources' }
  };

  const handleTabClick = (tab: TabType) => {
    setActiveTab(tab);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div 
      className={`artifact-info-backdrop ${isVisible ? 'visible' : ''}`}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <div className={`artifact-info-panel ${isAnimating ? 'animating' : ''}`}>
        {/* Header */}
        <div className="panel-header">
          <div className="artifact-title">
            <h2>{artifact.name[language]}</h2>
            <p className="artifact-period">{artifact.period} • {artifact.dateRange}</p>
          </div>
          <button 
            className="close-button"
            onClick={onClose}
            aria-label={language === 'tr' ? 'Kapat' : 'Close'}
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="tab-navigation">
          {(Object.keys(tabLabels) as TabType[]).map((tab) => (
            <button
              key={tab}
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
              onClick={() => handleTabClick(tab)}
            >
              {tabLabels[tab][language]}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-content">
              <div className="artifact-image">
                {artifact.images.length > 0 ? (
                  <img 
                    src={artifact.images[0].url} 
                    alt={artifact.images[0].alt[language]}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder-artifact.jpg';
                    }}
                  />
                ) : (
                  <div className="image-placeholder">
                    <span>📷</span>
                    <p>{language === 'tr' ? 'Görsel Yok' : 'No Image'}</p>
                  </div>
                )}
              </div>
              
              <div className="artifact-summary">
                <h3>{language === 'tr' ? 'Kısa Açıklama' : 'Summary'}</h3>
                <p>{artifact.shortDescription[language]}</p>
                
                <div className="artifact-metadata">
                  <div className="metadata-item">
                    <strong>{language === 'tr' ? 'Bulunduğu Yer:' : 'Found Location:'}</strong>
                    <span>{artifact.foundLocation}</span>
                  </div>
                  <div className="metadata-item">
                    <strong>{language === 'tr' ? 'Malzemeler:' : 'Materials:'}</strong>
                    <span>{artifact.materials.join(', ')}</span>
                  </div>
                  <div className="metadata-item">
                    <strong>{language === 'tr' ? 'Boyutlar:' : 'Dimensions:'}</strong>
                    <span>
                      {artifact.dimensions.width} × {artifact.dimensions.height} × {artifact.dimensions.depth} cm
                      {artifact.dimensions.weight && ` • ${artifact.dimensions.weight} kg`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className="details-content">
              <h3>{language === 'tr' ? 'Detaylı Açıklama' : 'Detailed Description'}</h3>
              <div className="detailed-description">
                <p>{artifact.longDescription[language]}</p>
              </div>
              
              <div className="artifact-tags">
                <h4>{language === 'tr' ? 'Etiketler:' : 'Tags:'}</h4>
                <div className="tags-list">
                  {artifact.tags.map((tag, index) => (
                    <span key={index} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="media-content">
              <h3>{language === 'tr' ? 'Medya Galerisi' : 'Media Gallery'}</h3>
              <MediaViewer artifact={artifact} language={language} />
            </div>
          )}

          {activeTab === 'sources' && (
            <div className="sources-content">
              <h3>{language === 'tr' ? 'Kaynakça ve Referanslar' : 'Sources and References'}</h3>
              <div className="sources-placeholder">
                <p>{language === 'tr' ? 'Kaynak bilgileri yakında eklenecek.' : 'Source information will be added soon.'}</p>
                
                {/* Placeholder for future source implementation */}
                <div className="source-item">
                  <strong>{language === 'tr' ? 'Müze Koleksiyonu:' : 'Museum Collection:'}</strong>
                  <span>{language === 'tr' ? 'Sanal Müze Arşivi' : 'Virtual Museum Archive'}</span>
                </div>
                
                <div className="source-item">
                  <strong>{language === 'tr' ? 'Katalog No:' : 'Catalog No:'}</strong>
                  <span>{artifact.id.toUpperCase()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};