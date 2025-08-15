import React from 'react';
import './HotspotIndicator.css';

interface HotspotIndicatorProps {
  isVisible: boolean;
  hotspotId: string | null;
  artifactId: string | null;
  position?: { x: number; y: number };
}

export const HotspotIndicator: React.FC<HotspotIndicatorProps> = ({
  isVisible,
  hotspotId,
  artifactId,
  position
}) => {
  if (!isVisible || !hotspotId || !artifactId) {
    return null;
  }

  const style = position ? {
    left: `${position.x}px`,
    top: `${position.y}px`,
    position: 'fixed' as const,
    transform: 'translate(-50%, -100%)',
    pointerEvents: 'none' as const
  } : {};

  return (
    <div className="hotspot-indicator" style={style}>
      <div className="hotspot-tooltip">
        <div className="hotspot-tooltip-content">
          <span className="hotspot-icon">ℹ️</span>
          <span className="hotspot-text">Press <kbd>E</kbd> to view artifact info</span>
          {hotspotId && (
            <div className="hotspot-debug" style={{ fontSize: '10px', opacity: 0.7, marginTop: '2px' }}>
              {hotspotId}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};