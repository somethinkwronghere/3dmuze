import React, { useEffect, useState, useRef } from 'react';

interface FPSCounterProps {
  className?: string;
}

export const FPSCounter: React.FC<FPSCounterProps> = ({ className = '' }) => {
  const [fps, setFps] = useState<number>(0);
  const [avgFps, setAvgFps] = useState<number>(0);
  const frameCountRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(performance.now());
  const fpsHistoryRef = useRef<number[]>([]);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const updateFPS = () => {
      const now = performance.now();
      const delta = now - lastTimeRef.current;
      
      frameCountRef.current++;
      
      // Update FPS every 100ms
      if (delta >= 100) {
        const currentFps = Math.round((frameCountRef.current * 1000) / delta);
        setFps(currentFps);
        
        // Keep history for average calculation
        fpsHistoryRef.current.push(currentFps);
        if (fpsHistoryRef.current.length > 10) {
          fpsHistoryRef.current.shift();
        }
        
        // Calculate average FPS
        const average = Math.round(
          fpsHistoryRef.current.reduce((sum, fps) => sum + fps, 0) / fpsHistoryRef.current.length
        );
        setAvgFps(average);
        
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      
      animationFrameRef.current = requestAnimationFrame(updateFPS);
    };

    animationFrameRef.current = requestAnimationFrame(updateFPS);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const getFpsColor = (fps: number): string => {
    if (fps >= 55) return '#4ade80'; // Green - Good
    if (fps >= 45) return '#fbbf24'; // Yellow - OK
    if (fps >= 30) return '#fb923c'; // Orange - Poor
    return '#ef4444'; // Red - Bad
  };

  return (
    <div className={`fps-counter ${className}`} style={{
      position: 'fixed',
      top: '10px',
      left: '10px',
      background: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '8px 12px',
      borderRadius: '6px',
      fontFamily: 'monospace',
      fontSize: '12px',
      zIndex: 1000,
      minWidth: '120px',
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
        <span>FPS:</span>
        <span style={{ color: getFpsColor(fps), fontWeight: 'bold' }}>
          {fps}
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Avg:</span>
        <span style={{ color: getFpsColor(avgFps), fontWeight: 'bold' }}>
          {avgFps}
        </span>
      </div>
    </div>
  );
};