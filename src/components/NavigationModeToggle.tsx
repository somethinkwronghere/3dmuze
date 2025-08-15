import React from 'react';
import './NavigationModeToggle.css';

interface NavigationModeToggleProps {
  currentMode: 'free' | 'teleport';
  onModeChange: (mode: 'free' | 'teleport') => void;
  disabled?: boolean;
}

export const NavigationModeToggle: React.FC<NavigationModeToggleProps> = ({
  currentMode,
  onModeChange,
  disabled = false
}) => {
  return (
    <div className="navigation-mode-toggle">
      <div className="mode-buttons">
        <button
          className={`mode-button ${currentMode === 'free' ? 'active' : ''}`}
          onClick={() => onModeChange('free')}
          disabled={disabled}
          title="Free Movement (WASD + Mouse)"
        >
          <span className="mode-icon">🚶</span>
          <span className="mode-label">Free Move</span>
        </button>
        
        <button
          className={`mode-button ${currentMode === 'teleport' ? 'active' : ''}`}
          onClick={() => onModeChange('teleport')}
          disabled={disabled}
          title="Teleport Mode (Click to teleport)"
        >
          <span className="mode-icon">⚡</span>
          <span className="mode-label">Teleport</span>
        </button>
      </div>
      
      <div className="mode-description">
        {currentMode === 'free' && (
          <p>
            <strong>Free Movement:</strong> Use WASD to move, mouse to look around
          </p>
        )}
        {currentMode === 'teleport' && (
          <p>
            <strong>Teleport Mode:</strong> Click on the ground to teleport
          </p>
        )}
      </div>
    </div>
  );
};