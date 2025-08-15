import type { Vector3 } from 'three';
import type { 
  Scene, 
  Artifact, 
  TourStop, 
  Hotspot, 
  MemoryInfo, 
  QualitySettings
} from '../types';

// Scene Manager interface for 3D scene management
export interface ISceneManager {
  loadScene(sceneId: string): Promise<void>;
  unloadScene(sceneId: string): void;
  getCurrentScene(): Scene | null;
  preloadScene(sceneId: string): Promise<void>;
  getAllScenes(): Scene[];
}

// Navigation Controller interface for movement and camera control
export interface INavigationController {
  enableFreeMovement(): void;
  enableTeleportMode(): void;
  setMobileControls(): void;
  getCurrentPosition(): Vector3;
  getCurrentRotation(): Vector3;
  teleportTo(position: Vector3): void;
  setPosition(position: Vector3): void;
  setRotation(rotation: Vector3): void;
  canMoveTo(position: Vector3): boolean;
}

// Hotspot System interface for interactive elements
export interface IHotspotSystem {
  createHotspot(artifact: Artifact): Hotspot;
  showHotspotInfo(hotspotId: string): void;
  hideHotspotInfo(): void;
  getVisibleHotspots(): Hotspot[];
  updateHotspotVisibility(): void;
  isHotspotVisible(hotspotId: string): boolean;
}

// Content Manager interface for loading and managing museum content
export interface IContentManager {
  loadArtifacts(): Promise<Artifact[]>;
  getArtifact(id: string): Artifact | null;
  getLocalizedContent(key: string, locale: string): string;
  updateContent(): Promise<void>;
  validateContent(content: any): boolean;
  getAllArtifacts(): Artifact[];
}

// Tour Guide interface for guided museum experiences
export interface ITourGuide {
  startGuidedTour(tourId: string): void;
  startQuickTour(): void;
  nextStop(): void;
  previousStop(): void;
  pauseTour(): void;
  resumeTour(): void;
  exitTour(): void;
  getCurrentStop(): TourStop | null;
  getTourProgress(): number;
  isOnTour(): boolean;
}

// Performance Monitor interface for optimization and monitoring
export interface IPerformanceMonitor {
  getCurrentFPS(): number;
  getMemoryUsage(): MemoryInfo;
  adjustQualitySettings(): void;
  enableLOD(): void;
  disableLOD(): void;
  setQualityLevel(level: 'low' | 'medium' | 'high'): void;
  getQualitySettings(): QualitySettings;
}

// Audio Manager interface for sound and narration
export interface IAudioManager {
  playNarration(audioUrl: string): Promise<void>;
  stopNarration(): void;
  pauseNarration(): void;
  resumeNarration(): void;
  setVolume(volume: number): void;
  getVolume(): number;
  isPlaying(): boolean;
}

// Analytics interface for tracking user behavior
export interface IAnalytics {
  trackVisit(sceneId: string): void;
  trackArtifactView(artifactId: string): void;
  trackTourStart(tourId: string): void;
  trackTourComplete(tourId: string): void;
  trackError(error: Error, context: string): void;
  getVisitDuration(): number;
}

// Cache Manager interface for offline support
export interface ICacheManager {
  cacheAsset(url: string, data: ArrayBuffer): Promise<void>;
  getCachedAsset(url: string): Promise<ArrayBuffer | null>;
  clearCache(): Promise<void>;
  getCacheSize(): Promise<number>;
  isCached(url: string): Promise<boolean>;
}