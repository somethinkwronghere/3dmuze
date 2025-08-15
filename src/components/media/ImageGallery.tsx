import React, { useState, useEffect } from 'react';
import type { MediaFile } from '../../types';
import './ImageGallery.css';

interface ImageGalleryProps {
  images: MediaFile[];
  language: 'tr' | 'en';
}

interface ImageLoadState {
  [key: string]: 'loading' | 'loaded' | 'error';
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, language }) => {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [loadStates, setLoadStates] = useState<ImageLoadState>({});

  // Initialize loading states
  useEffect(() => {
    const initialStates: ImageLoadState = {};
    images.forEach((_, index) => {
      initialStates[index] = 'loading';
    });
    setLoadStates(initialStates);
  }, [images]);

  const handleImageLoad = (index: number) => {
    setLoadStates(prev => ({
      ...prev,
      [index]: 'loaded'
    }));
  };

  const handleImageError = (index: number) => {
    setLoadStates(prev => ({
      ...prev,
      [index]: 'error'
    }));
  };

  const openLightbox = (index: number) => {
    setSelectedImage(index);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (selectedImage === null) return;
    
    if (direction === 'prev') {
      setSelectedImage(selectedImage > 0 ? selectedImage - 1 : images.length - 1);
    } else {
      setSelectedImage(selectedImage < images.length - 1 ? selectedImage + 1 : 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (selectedImage === null) return;
    
    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        navigateLightbox('prev');
        break;
      case 'ArrowRight':
        navigateLightbox('next');
        break;
    }
  };

  if (images.length === 0) {
    return (
      <div className="no-images">
        <div className="no-images-icon">🖼️</div>
        <p>{language === 'tr' ? 'Bu eser için görsel bulunmuyor.' : 'No images available for this artifact.'}</p>
      </div>
    );
  }

  return (
    <div className="image-gallery">
      <div className="gallery-grid">
        {images.map((image, index) => (
          <div key={index} className="gallery-item" onClick={() => openLightbox(index)}>
            <div className="image-container">
              {loadStates[index] === 'loading' && (
                <div className="image-loading">
                  <div className="loading-spinner"></div>
                  <span>{language === 'tr' ? 'Yükleniyor...' : 'Loading...'}</span>
                </div>
              )}
              
              {loadStates[index] === 'error' && (
                <div className="image-error">
                  <div className="error-icon">⚠️</div>
                  <span>{language === 'tr' ? 'Görsel yüklenemedi' : 'Failed to load image'}</span>
                </div>
              )}
              
              <img
                src={image.url}
                alt={image.alt[language]}
                onLoad={() => handleImageLoad(index)}
                onError={() => handleImageError(index)}
                style={{ 
                  opacity: loadStates[index] === 'loaded' ? 1 : 0,
                  transition: 'opacity 0.3s ease'
                }}
              />
              
              <div className="image-overlay">
                <div className="zoom-icon">🔍</div>
              </div>
            </div>
            
            {image.caption && (
              <div className="image-caption">
                {image.caption[language]}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedImage !== null && (
        <div 
          className="lightbox-backdrop"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="lightbox-close"
              onClick={closeLightbox}
              aria-label={language === 'tr' ? 'Kapat' : 'Close'}
            >
              ✕
            </button>
            
            {images.length > 1 && (
              <>
                <button 
                  className="lightbox-nav lightbox-prev"
                  onClick={() => navigateLightbox('prev')}
                  aria-label={language === 'tr' ? 'Önceki görsel' : 'Previous image'}
                >
                  ‹
                </button>
                <button 
                  className="lightbox-nav lightbox-next"
                  onClick={() => navigateLightbox('next')}
                  aria-label={language === 'tr' ? 'Sonraki görsel' : 'Next image'}
                >
                  ›
                </button>
              </>
            )}
            
            <div className="lightbox-image-container">
              <img
                src={images[selectedImage].url}
                alt={images[selectedImage].alt[language]}
                className="lightbox-image"
              />
            </div>
            
            <div className="lightbox-info">
              <div className="lightbox-caption">
                {images[selectedImage].caption?.[language]}
              </div>
              <div className="lightbox-counter">
                {selectedImage + 1} / {images.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};