import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ContentManager } from '../ContentManager';

// Mock fetch for testing
global.fetch = vi.fn();

describe('Content Integration Tests', () => {
  let contentManager: ContentManager;

  beforeEach(() => {
    contentManager = new ContentManager();
    vi.clearAllMocks();
  });

  describe('artifacts content', () => {
    it('should load all 15 artifacts successfully', async () => {
      // Mock the actual artifacts.json content structure
      const mockArtifactsData = {
        version: "1.0.0",
        lastUpdated: "2024-01-15T10:00:00Z",
        artifacts: Array.from({ length: 15 }, (_, i) => ({
          id: `artifact-${String(i + 1).padStart(3, '0')}`,
          name: { tr: `Test Eseri ${i + 1}`, en: `Test Artifact ${i + 1}` },
          period: 'Test Period',
          dateRange: 'Test Date Range',
          foundLocation: 'Test Location',
          materials: ['Test Material'],
          shortDescription: { tr: 'Kısa açıklama', en: 'Short description' },
          longDescription: { tr: 'Uzun açıklama', en: 'Long description' },
          images: [],
          modelUrl: `/models/artifacts/artifact-${String(i + 1).padStart(3, '0')}.glb`,
          dimensions: { width: 10, height: 20, depth: 15, weight: 5 },
          position: {
            room: 'test-room',
            coordinates: { x: 0, y: 0, z: 0 },
            rotation: { x: 0, y: 0, z: 0 },
            scale: { x: 1, y: 1, z: 1 }
          },
          tags: ['test'],
          hotspotConfig: {
            position: { x: 0, y: 1, z: 0 },
            scale: 0.3,
            visible: true,
            interactionRadius: 2.0
          }
        }))
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockArtifactsData
      });

      const artifacts = await contentManager.loadArtifacts();

      expect(artifacts).toHaveLength(15);
      expect(artifacts[0].id).toBe('artifact-001');
      expect(artifacts[14].id).toBe('artifact-015');
    });

    it('should validate artifact content structure', async () => {
      const mockArtifactsData = {
        artifacts: [
          {
            id: 'test-artifact',
            name: { tr: 'Test Eseri', en: 'Test Artifact' },
            period: 'Test Period',
            dateRange: 'Test Date',
            foundLocation: 'Test Location',
            materials: ['Test Material'],
            shortDescription: { tr: 'Kısa açıklama', en: 'Short description' },
            longDescription: { tr: 'Uzun açıklama', en: 'Long description' },
            images: [],
            modelUrl: '/test-model.glb',
            dimensions: { width: 10, height: 20, depth: 15, weight: 5 },
            position: {
              room: 'test-room',
              coordinates: { x: 0, y: 0, z: 0 },
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['test'],
            hotspotConfig: {
              position: { x: 0, y: 1, z: 0 },
              scale: 0.3,
              visible: true,
              interactionRadius: 2.0
            }
          }
        ]
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockArtifactsData
      });

      const artifacts = await contentManager.loadArtifacts();
      const artifact = artifacts[0];

      // Validate required fields
      expect(artifact.id).toBeDefined();
      expect(artifact.name.tr).toBeDefined();
      expect(artifact.name.en).toBeDefined();
      expect(artifact.period).toBeDefined();
      expect(artifact.dateRange).toBeDefined();
      expect(artifact.foundLocation).toBeDefined();
      expect(Array.isArray(artifact.materials)).toBe(true);
      expect(artifact.shortDescription.tr).toBeDefined();
      expect(artifact.shortDescription.en).toBeDefined();
      expect(artifact.longDescription.tr).toBeDefined();
      expect(artifact.longDescription.en).toBeDefined();
      expect(artifact.modelUrl).toBeDefined();
      expect(artifact.dimensions).toBeDefined();
      expect(artifact.position).toBeDefined();
      expect(Array.isArray(artifact.tags)).toBe(true);
      expect(artifact.hotspotConfig).toBeDefined();
    });
  });

  describe('scenes content', () => {
    it('should load scenes successfully', async () => {
      const mockScenesData = {
        version: "1.0.0",
        scenes: [
          {
            id: 'test-scene',
            name: { tr: 'Test Salonu', en: 'Test Hall' },
            modelUrl: '/models/scenes/test-scene.glb',
            lightingConfig: {
              ambientLight: { color: '#404040', intensity: 0.4 },
              directionalLight: {
                color: '#ffffff',
                intensity: 1.0,
                position: { x: 10, y: 10, z: 5 },
                castShadow: true
              }
            },
            artifacts: [],
            navigationPoints: []
          }
        ]
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockScenesData
      });

      const scenes = await contentManager.loadScenes();

      expect(scenes).toHaveLength(1);
      expect(scenes[0].id).toBe('test-scene');
      expect(scenes[0].name.tr).toBe('Test Salonu');
      expect(scenes[0].name.en).toBe('Test Hall');
    });
  });

  describe('multilingual content', () => {
    it('should handle Turkish and English content', async () => {
      const mockArtifactsData = {
        artifacts: [
          {
            id: 'multilingual-artifact',
            name: { tr: 'Türkçe İsim', en: 'English Name' },
            period: 'Test Period',
            dateRange: 'Test Date',
            foundLocation: 'Test Location',
            materials: ['Test Material'],
            shortDescription: { tr: 'Türkçe kısa açıklama', en: 'English short description' },
            longDescription: { tr: 'Türkçe uzun açıklama', en: 'English long description' },
            images: [],
            modelUrl: '/test-model.glb',
            dimensions: { width: 10, height: 20, depth: 15 },
            position: {
              room: 'test-room',
              coordinates: { x: 0, y: 0, z: 0 },
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['test'],
            hotspotConfig: {
              position: { x: 0, y: 1, z: 0 },
              scale: 0.3,
              visible: true,
              interactionRadius: 2.0
            }
          }
        ]
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockArtifactsData
      });

      const artifacts = await contentManager.loadArtifacts();
      const artifact = artifacts[0];

      expect(artifact.name.tr).toBe('Türkçe İsim');
      expect(artifact.name.en).toBe('English Name');
      expect(artifact.shortDescription.tr).toBe('Türkçe kısa açıklama');
      expect(artifact.shortDescription.en).toBe('English short description');
      expect(artifact.longDescription.tr).toBe('Türkçe uzun açıklama');
      expect(artifact.longDescription.en).toBe('English long description');
    });
  });

  describe('media file references', () => {
    it('should validate media file paths', async () => {
      const mockArtifactsData = {
        artifacts: [
          {
            id: 'media-artifact',
            name: { tr: 'Medya Eseri', en: 'Media Artifact' },
            period: 'Test Period',
            dateRange: 'Test Date',
            foundLocation: 'Test Location',
            materials: ['Test Material'],
            shortDescription: { tr: 'Kısa açıklama', en: 'Short description' },
            longDescription: { tr: 'Uzun açıklama', en: 'Long description' },
            images: [
              {
                url: '/images/artifacts/media-artifact-main.jpg',
                alt: { tr: 'Ana görünüm', en: 'Main view' },
                type: 'image'
              }
            ],
            videoUrl: '/videos/artifacts/media-artifact-360.mp4',
            audioNarrationUrl: {
              tr: '/audio/narration/media-artifact-tr.mp3',
              en: '/audio/narration/media-artifact-en.mp3'
            },
            modelUrl: '/models/artifacts/media-artifact.glb',
            dimensions: { width: 10, height: 20, depth: 15 },
            position: {
              room: 'test-room',
              coordinates: { x: 0, y: 0, z: 0 },
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['test'],
            hotspotConfig: {
              position: { x: 0, y: 1, z: 0 },
              scale: 0.3,
              visible: true,
              interactionRadius: 2.0
            }
          }
        ]
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockArtifactsData
      });

      const artifacts = await contentManager.loadArtifacts();
      const artifact = artifacts[0];

      expect(artifact.images[0].url).toMatch(/^\/images\/artifacts\//);
      expect(artifact.videoUrl).toMatch(/^\/videos\/artifacts\//);
      expect(artifact.audioNarrationUrl?.tr).toMatch(/^\/audio\/narration\//);
      expect(artifact.audioNarrationUrl?.en).toMatch(/^\/audio\/narration\//);
      expect(artifact.modelUrl).toMatch(/^\/models\/artifacts\//);
    });
  });
});