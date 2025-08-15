import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ContentManager } from '../ContentManager';
import type { Artifact } from '../../types';

// Mock fetch globally
global.fetch = vi.fn();

describe('ContentManager', () => {
  let contentManager: ContentManager;

  beforeEach(() => {
    contentManager = new ContentManager();
    vi.clearAllMocks();
  });

  describe('loadArtifacts', () => {
    it('should load artifacts successfully', async () => {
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

      expect(fetch).toHaveBeenCalledWith('/data/artifacts.json');
      expect(artifacts).toHaveLength(1);
      expect(artifacts[0].id).toBe('test-artifact');
    });

    it('should handle fetch errors', async () => {
      (fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      });

      await expect(contentManager.loadArtifacts()).rejects.toThrow('Failed to load artifacts: 404 Not Found');
    });

    it('should validate artifact data', async () => {
      const invalidArtifactsData = {
        artifacts: [
          {
            id: 'invalid-artifact',
            // Missing required fields
            name: { tr: 'Test', en: 'Test' }
          }
        ]
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => invalidArtifactsData
      });

      const artifacts = await contentManager.loadArtifacts();
      expect(artifacts).toHaveLength(0); // Invalid artifact should be filtered out
    });

    it('should prevent concurrent loading', async () => {
      (fetch as any).mockImplementation(() => 
        new Promise(resolve => 
          setTimeout(() => resolve({
            ok: true,
            json: async () => ({ artifacts: [] })
          }), 100)
        )
      );

      const promise1 = contentManager.loadArtifacts();
      const promise2 = contentManager.loadArtifacts();

      await expect(promise2).rejects.toThrow('Content is already being loaded');
      await promise1; // Clean up
    });
  });

  describe('getArtifact', () => {
    it('should return artifact by id', async () => {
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

      await contentManager.loadArtifacts();
      const artifact = contentManager.getArtifact('test-artifact');

      expect(artifact).toBeTruthy();
      expect(artifact?.id).toBe('test-artifact');
    });

    it('should return null for non-existent artifact', () => {
      const artifact = contentManager.getArtifact('non-existent');
      expect(artifact).toBeNull();
    });
  });

  describe('updateContent', () => {
    it('should update content when server has new data', async () => {
      const mockArtifactsData = {
        artifacts: [
          {
            id: 'updated-artifact',
            name: { tr: 'Güncellenmiş Eser', en: 'Updated Artifact' },
            period: 'Updated Period',
            dateRange: 'Updated Date',
            foundLocation: 'Updated Location',
            materials: ['Updated Material'],
            shortDescription: { tr: 'Güncellenmiş kısa açıklama', en: 'Updated short description' },
            longDescription: { tr: 'Güncellenmiş uzun açıklama', en: 'Updated long description' },
            images: [],
            modelUrl: '/updated-model.glb',
            dimensions: { width: 15, height: 25, depth: 20, weight: 10 },
            position: {
              room: 'updated-room',
              coordinates: { x: 1, y: 1, z: 1 },
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['updated'],
            hotspotConfig: {
              position: { x: 1, y: 2, z: 1 },
              scale: 0.4,
              visible: true,
              interactionRadius: 2.5
            }
          }
        ]
      };

      // Mock both the update check and the actual load
      (fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => mockArtifactsData
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => mockArtifactsData
        });

      await contentManager.updateContent();
      const artifact = contentManager.getArtifact('updated-artifact');

      expect(artifact).toBeTruthy();
      expect(artifact?.name.en).toBe('Updated Artifact');
    });

    it('should handle 304 Not Modified response', async () => {
      (fetch as any).mockResolvedValueOnce({
        status: 304
      });

      await expect(contentManager.updateContent()).resolves.not.toThrow();
    });
  });

  describe('validateContent', () => {
    it('should validate valid artifacts data', () => {
      const validData = {
        artifacts: [
          {
            id: 'test',
            name: { tr: 'Test', en: 'Test' }
          }
        ]
      };

      expect(contentManager.validateContent(validData)).toBe(true);
    });

    it('should reject invalid data structure', () => {
      const invalidData = {
        notArtifacts: []
      };

      expect(contentManager.validateContent(invalidData)).toBe(false);
    });

    it('should reject non-object data', () => {
      expect(contentManager.validateContent(null)).toBe(false);
      expect(contentManager.validateContent('string')).toBe(false);
      expect(contentManager.validateContent(123)).toBe(false);
    });
  });

  describe('cache management', () => {
    it('should clear cache', () => {
      contentManager.clearCache();
      const stats = contentManager.getCacheStats();
      expect(stats.size).toBe(0);
    });

    it('should return cache statistics', () => {
      const stats = contentManager.getCacheStats();
      expect(stats).toHaveProperty('size');
      expect(stats).toHaveProperty('lastUpdate');
      expect(typeof stats.size).toBe('number');
      expect(typeof stats.lastUpdate).toBe('number');
    });
  });
});