import React from 'react';
import type { Artifact } from '../../types';
import { ImageGallery } from './ImageGallery';
import { VideoPlayer } from './VideoPlayer';
import { AudioPlayer } from './AudioPlayer';
import './MediaViewer.css';

interface MediaViewerProps {
  artifact: Artifact;
  language: 'tr' | 'en';
}

export const MediaViewer: React.FC<MediaViewerProps> = ({ artifact, language }) => {
  const hasImages = artifact.images.length > 0;
  const hasVideo = !!artifact.videoUrl;
  const hasAudio = !!artifact.audioNarrationUrl;
  const hasAnyMedia = hasImages || hasVideo || hasAudio;

  if (!hasAnyMedia) {
    return (
      <div className="no-media-available">
        <div className="no-media-icon">📱</div>
        <h4>{language === 'tr' ? 'Medya Bulunamadı' : 'No Media Available'}</h4>
        <p>
          {language === 'tr' 
            ? 'Bu eser için ek medya içeriği bulunmuyor.'
            : 'No additional media content is available for this artifact.'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="media-viewer">
      {hasImages && (
        <div className="media-section">
          <div className="section-header">
            <h4>{language === 'tr' ? 'Görseller' : 'Images'}</h4>
            <span className="media-count">
              {artifact.images.length} {language === 'tr' ? 'görsel' : 'image(s)'}
            </span>
          </div>
          <ImageGallery images={artifact.images} language={language} />
        </div>
      )}

      {hasVideo && (
        <div className="media-section">
          <div className="section-header">
            <h4>{language === 'tr' ? 'Video' : 'Video'}</h4>
          </div>
          <VideoPlayer 
            videoUrl={artifact.videoUrl!} 
            language={language}
            title={artifact.name[language]}
          />
        </div>
      )}

      {hasAudio && (
        <div className="media-section">
          <div className="section-header">
            <h4>{language === 'tr' ? 'Sesli Anlatım' : 'Audio Narration'}</h4>
          </div>
          <AudioPlayer 
            audioUrl={artifact.audioNarrationUrl![language]} 
            language={language}
            title={`${artifact.name[language]} - ${language === 'tr' ? 'Sesli Anlatım' : 'Audio Narration'}`}
            showTranscript={true}
            transcript={artifact.longDescription[language]}
          />
        </div>
      )}
    </div>
  );
};