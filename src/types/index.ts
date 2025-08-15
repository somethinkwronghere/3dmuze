import { Vector3 } from 'three';

// Localized string type for multi-language support
export interface LocalizedString {
  tr: string;
  en: string;
}

// Media file interface
export interface MediaFile {
  url: string;
  alt: LocalizedString;
  caption?: LocalizedString;
  type: 'image' | 'video' | 'audio';
}

// Hotspot configuration
export interface HotspotConfig {
  position: Vector3;
  scale: number;
  visible: boolean;
  interactionRadius: number;
}

// Artifact interface - core museum exhibit data
export interface Artifact {
  id: string;
  name: LocalizedString;
  period: string;
  dateRange: string;
  foundLocation: string;
  materials: string[];
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  images: MediaFile[];
  videoUrl?: string;
  audioNarrationUrl?: LocalizedString;
  modelUrl: string;
  dimensions: {
    width: number;
    height: number;
    depth: number;
    weight?: number;
  };
  position: {
    room: string;
    coordinates: Vector3;
    rotation: Vector3;
    scale: Vector3;
  };
  tags: string[];
  hotspotConfig: HotspotConfig;
}

// Navigation point for teleportation
export interface NavigationPoint {
  id: string;
  position: Vector3;
  lookAt: Vector3;
  name: LocalizedString;
  accessible: boolean;
}

// Lighting configuration for scenes
export interface LightingConfig {
  ambientLight: {
    color: string;
    intensity: number;
  };
  directionalLight: {
    color: string;
    intensity: number;
    position: Vector3;
    castShadow: boolean;
  };
  hdriEnvironment?: string;
}

// Scene interface - represents a museum room/hall
export interface Scene {
  id: string;
  name: LocalizedString;
  modelUrl: string;
  lightingConfig: LightingConfig;
  artifacts: Artifact[];
  navigationPoints: NavigationPoint[];
  ambientAudio?: string;
  hdriEnvironment?: string;
}

// Tour stop configuration
export interface TourStop {
  artifactId: string;
  position: Vector3;
  lookAt: Vector3;
  narration: LocalizedString;
  duration: number;
  autoAdvance: boolean;
}

// Tour interface - guided experience through the museum
export interface Tour {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  type: 'guided' | 'quick';
  estimatedDuration: number;
  stops: TourStop[];
}

// Hotspot interface for interactive elements
export interface Hotspot {
  id: string;
  artifactId: string;
  position: Vector3;
  visible: boolean;
  config: HotspotConfig;
}

// Performance monitoring data
export interface MemoryInfo {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

// Quality settings for performance optimization
export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualitySettings {
  level: QualityLevel;
  maxTriangles: number;
  textureResolution: number;
  shadowQuality: number;
  enableLOD: boolean;
}

// Application state interfaces
export interface AppState {
  currentScene: string | null;
  currentLanguage: 'tr' | 'en';
  isLoading: boolean;
  selectedArtifact: string | null;
  activeTour: string | null;
  qualitySettings: QualitySettings;
}

// Navigation state
export interface NavigationState {
  mode: 'free' | 'teleport';
  position: Vector3;
  rotation: Vector3;
  canMove: boolean;
  isMobile: boolean;
}