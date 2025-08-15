import React, { useRef, useEffect, useState, useCallback } from 'react';
import './VirtualJoystick.css';

interface VirtualJoystickProps {
  onMove: (x: number, y: number) => void; // Values between -1 and 1
  onEnd: () => void;
  size?: number;
  disabled?: boolean;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onMove,
  onEnd,
  size = 120,
  disabled = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  const maxDistance = size / 2 - 20; // Account for knob size
  
  const updatePosition = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let deltaX = clientX - centerX;
    let deltaY = clientY - centerY;
    
    // Limit to circle
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    if (distance > maxDistance) {
      deltaX = (deltaX / distance) * maxDistance;
      deltaY = (deltaY / distance) * maxDistance;
    }
    
    setPosition({ x: deltaX, y: deltaY });
    
    // Normalize values to -1 to 1 range
    const normalizedX = deltaX / maxDistance;
    const normalizedY = -deltaY / maxDistance; // Invert Y for intuitive controls
    
    onMove(normalizedX, normalizedY);
  }, [maxDistance, onMove]);
  
  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (disabled) return;
    
    setIsActive(true);
    updatePosition(clientX, clientY);
  }, [disabled, updatePosition]);
  
  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isActive || disabled) return;
    
    updatePosition(clientX, clientY);
  }, [isActive, disabled, updatePosition]);
  
  const handleEnd = useCallback(() => {
    if (!isActive) return;
    
    setIsActive(false);
    setPosition({ x: 0, y: 0 });
    onEnd();
  }, [isActive, onEnd]);
  
  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX, e.clientY);
  };
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  }, [handleMove]);
  
  const handleMouseUp = useCallback(() => {
    handleEnd();
  }, [handleEnd]);
  
  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };
  
  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    if (touch) {
      handleMove(touch.clientX, touch.clientY);
    }
  }, [handleMove]);
  
  const handleTouchEnd = useCallback((e: TouchEvent) => {
    e.preventDefault();
    handleEnd();
  }, [handleEnd]);
  
  // Add global event listeners when active
  useEffect(() => {
    if (isActive) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd, { passive: false });
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [isActive, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);
  
  const knobStyle = {
    transform: `translate(${position.x}px, ${position.y}px)`,
    opacity: isActive ? 1 : 0.7
  };
  
  const containerStyle = {
    width: size,
    height: size,
    opacity: disabled ? 0.3 : 1
  };
  
  return (
    <div
      ref={containerRef}
      className={`virtual-joystick ${isActive ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
      style={containerStyle}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <div className="joystick-base">
        <div className="joystick-knob" ref={knobRef} style={knobStyle} />
      </div>
    </div>
  );
};