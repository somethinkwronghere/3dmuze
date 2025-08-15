import React, { useRef, useCallback } from 'react';
import { VirtualJoystick } from './VirtualJoystick';
import './MobileControls.css';

interface MobileControlsProps {
  onMove: (x: number, y: number) => void;
  onMoveEnd: () => void;
  onLook: (deltaX: number, deltaY: number) => void;
  onTeleportToggle: () => void;
  isTeleportMode: boolean;
  disabled?: boolean;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMove,
  onMoveEnd,
  onLook,
  onTeleportToggle,
  isTeleportMode,
  disabled = false
}) => {
  const touchAreaRef = useRef<HTMLDivElement>(null);
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);
  
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    }
  }, []);
  
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    
    if (e.touches.length === 1 && lastTouchRef.current) {
      const touch = e.touches[0];
      const deltaX = touch.clientX - lastTouchRef.current.x;
      const deltaY = touch.clientY - lastTouchRef.current.y;
      
      // Apply sensitivity
      const sensitivity = 0.003;
      onLook(deltaX * sensitivity, deltaY * sensitivity);
      
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    }
  }, [onLook]);
  
  const handleTouchEnd = useCallback(() => {
    lastTouchRef.current = null;
  }, []);
  
  return (
    <div className={`mobile-controls ${disabled ? 'disabled' : ''}`}>
      {/* Movement Joystick */}
      <div className="joystick-container left">
        <VirtualJoystick
          onMove={onMove}
          onEnd={onMoveEnd}
          size={120}
          disabled={disabled || isTeleportMode}
        />
        <div className="joystick-label">
          {isTeleportMode ? 'Teleport Mode' : 'Move'}
        </div>
      </div>
      
      {/* Touch Look Area */}
      <div
        ref={touchAreaRef}
        className="touch-look-area"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="touch-hint">
          {isTeleportMode ? 'Tap to teleport' : 'Drag to look around'}
        </div>
      </div>
      
      {/* Mode Toggle Button */}
      <div className="mode-toggle-container">
        <button
          className={`mode-toggle-btn ${isTeleportMode ? 'teleport' : 'free'}`}
          onClick={onTeleportToggle}
          disabled={disabled}
          title={isTeleportMode ? 'Switch to Free Movement' : 'Switch to Teleport Mode'}
        >
          <span className="mode-icon">
            {isTeleportMode ? '⚡' : '🚶'}
          </span>
        </button>
      </div>
      
      {/* Instructions */}
      <div className="mobile-instructions">
        <div className="instruction-item">
          <span className="instruction-icon">👆</span>
          <span className="instruction-text">
            {isTeleportMode ? 'Tap screen to teleport' : 'Drag right side to look'}
          </span>
        </div>
        <div className="instruction-item">
          <span className="instruction-icon">🕹️</span>
          <span className="instruction-text">
            {isTeleportMode ? 'Use button to switch modes' : 'Use joystick to move'}
          </span>
        </div>
      </div>
    </div>
  );
};