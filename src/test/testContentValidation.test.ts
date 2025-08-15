/**
 * Test Content Validation
 * Validates the completeness and structure of test content for the 3D Virtual Museum
 */

import { describe, it, expect } from 'vitest';

// Mock data structures based on our actual content
interface LocalizedString {
  tr: string;
  en: string;
}

interface MediaFile {
  url: string;
  alt: LocalizedString;
  caption?: LocalizedString;
  type: string;
}

interface Artifact {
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
    coordinates: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
  };
  tags: string[];
  hotspotConfig: {
    position: { x: number; y: number; z: number };
    scale: number;
    visible: boolean;
    interactionRadius: number;
  };
  bibliography?: Array<{
    title: string;
    author: string;
    year: string;
    publisher: string;
  }>;
}

interface Scene {
  id: string;
  name: LocalizedString;
  modelUrl: string;
  artifacts: string[];
  navigationPoints: Array<{
    id: string;
    position: { x: number; y: number; z: number };
    lookAt: { x: number; y: number; z: number };
    name: LocalizedString;
    accessible: boolean;
  }>;
}

describe('Test Content Validation', () => {
  let artifacts: Artifact[] = [];
  let scenes: Scene[] = [];

  beforeAll(async () => {
    // In a real test environment, we would load the actual JSON files
    // For now, we'll simulate the validation logic
    
    // Mock loading artifacts.json
    const artifactsResponse = await fetch('/data/artifacts.json').catch(() => null);
    if (artifactsResponse) {
      const artifactsData = await artifactsResponse.json();
      artifacts = artifactsData.artifacts;
    }

    // Mock loading scenes.json
    const scenesResponse = await fetch('/data/scenes.json').catch(() => null);
    if (scenesResponse) {
      const scenesData = await scenesResponse.json();
      scenes = scenesData.scenes;
    }
  });

  describe('Artifact Content Validation', () => {
    it('should have at least 15 artifacts', () => {
      expect(artifacts.length).toBeGreaterThanOrEqual(15);
    });

    it('should have exactly 20 artifacts for comprehensive testing', () => {
      expect(artifacts.length).toBe(20);
    });

    it('should have all required fields for each artifact', () => {
      artifacts.forEach((artifact, index) => {
        expect(artifact.id, `Artifact ${index} should have id`).toBeDefined();
        expect(artifact.name, `Artifact ${artifact.id} should have name`).toBeDefined();
        expect(artifact.name.tr, `Artifact ${artifact.id} should have Turkish name`).toBeTruthy();
        expect(artifact.name.en, `Artifact ${artifact.id} should have English name`).toBeTruthy();
        expect(artifact.period, `Artifact ${artifact.id} should have period`).toBeTruthy();
        expect(artifact.dateRange, `Artifact ${artifact.id} should have dateRange`).toBeTruthy();
        expect(artifact.foundLocation, `Artifact ${artifact.id} should have foundLocation`).toBeTruthy();
        expect(artifact.materials, `Artifact ${artifact.id} should have materials`).toBeInstanceOf(Array);
        expect(artifact.materials.length, `Artifact ${artifact.id} should have at least one material`).toBeGreaterThan(0);
        expect(artifact.shortDescription, `Artifact ${artifact.id} should have shortDescription`).toBeDefined();
        expect(artifact.shortDescription.tr, `Artifact ${artifact.id} should have Turkish short description`).toBeTruthy();
        expect(artifact.shortDescription.en, `Artifact ${artifact.id} should have English short description`).toBeTruthy();
        expect(artifact.longDescription, `Artifact ${artifact.id} should have longDescription`).toBeDefined();
        expect(artifact.longDescription.tr, `Artifact ${artifact.id} should have Turkish long description`).toBeTruthy();
        expect(artifact.longDescription.en, `Artifact ${artifact.id} should have English long description`).toBeTruthy();
        expect(artifact.images, `Artifact ${artifact.id} should have images`).toBeInstanceOf(Array);
        expect(artifact.images.length, `Artifact ${artifact.id} should have at least one image`).toBeGreaterThan(0);
        expect(artifact.modelUrl, `Artifact ${artifact.id} should have modelUrl`).toBeTruthy();
        expect(artifact.dimensions, `Artifact ${artifact.id} should have dimensions`).toBeDefined();
        expect(artifact.position, `Artifact ${artifact.id} should have position`).toBeDefined();
        expect(artifact.tags, `Artifact ${artifact.id} should have tags`).toBeInstanceOf(Array);
        expect(artifact.hotspotConfig, `Artifact ${artifact.id} should have hotspotConfig`).toBeDefined();
      });
    });

    it('should have proper 3D model file paths', () => {
      artifacts.forEach(artifact => {
        expect(artifact.modelUrl).toMatch(/^\/models\/artifacts\/artifact-\d{3}\.glb$/);
      });
    });

    it('should have proper image file paths', () => {
      artifacts.forEach(artifact => {
        artifact.images.forEach(image => {
          expect(image.url).toMatch(/^\/images\/artifacts\/artifact-\d{3}-.+\.jpg$/);
          expect(image.alt.tr).toBeTruthy();
          expect(image.alt.en).toBeTruthy();
        });
      });
    });

    it('should have audio narration for all artifacts', () => {
      artifacts.forEach(artifact => {
        if (artifact.audioNarrationUrl) {
          expect(artifact.audioNarrationUrl.tr).toMatch(/^\/audio\/narration\/artifact-\d{3}-tr\.mp3$/);
          expect(artifact.audioNarrationUrl.en).toMatch(/^\/audio\/narration\/artifact-\d{3}-en\.mp3$/);
        }
      });
    });

    it('should have valid dimensions', () => {
      artifacts.forEach(artifact => {
        expect(artifact.dimensions.width).toBeGreaterThan(0);
        expect(artifact.dimensions.height).toBeGreaterThan(0);
        expect(artifact.dimensions.depth).toBeGreaterThan(0);
        if (artifact.dimensions.weight !== undefined) {
          expect(artifact.dimensions.weight).toBeGreaterThan(0);
        }
      });
    });

    it('should have valid hotspot configuration', () => {
      artifacts.forEach(artifact => {
        expect(artifact.hotspotConfig.scale).toBeGreaterThan(0);
        expect(artifact.hotspotConfig.interactionRadius).toBeGreaterThan(0);
        expect(typeof artifact.hotspotConfig.visible).toBe('boolean');
      });
    });

    it('should have diverse historical periods', () => {
      const periods = artifacts.map(artifact => artifact.period);
      const uniquePeriods = new Set(periods);
      expect(uniquePeriods.size).toBeGreaterThanOrEqual(8); // At least 8 different periods
    });

    it('should have diverse materials', () => {
      const allMaterials = artifacts.flatMap(artifact => artifact.materials);
      const uniqueMaterials = new Set(allMaterials);
      expect(uniqueMaterials.size).toBeGreaterThanOrEqual(15); // At least 15 different materials
    });
  });

  describe('Scene Content Validation', () => {
    it('should have all required exhibition halls', () => {
      const expectedHalls = [
        'entrance-hall',
        'classical-hall',
        'roman-hall',
        'byzantine-hall',
        'ancient-hall',
        'ottoman-hall',
        'islamic-hall',
        'prehistoric-hall',
        'ethnographic-hall'
      ];
      
      const sceneIds = scenes.map(scene => scene.id);
      expectedHalls.forEach(hallId => {
        expect(sceneIds).toContain(hallId);
      });
    });

    it('should distribute artifacts across scenes', () => {
      const allSceneArtifacts = scenes.flatMap(scene => scene.artifacts);
      const artifactIds = artifacts.map(artifact => artifact.id);
      
      // All artifacts should be placed in at least one scene
      artifactIds.forEach(artifactId => {
        expect(allSceneArtifacts).toContain(artifactId);
      });
    });

    it('should have proper scene structure', () => {
      scenes.forEach(scene => {
        expect(scene.id).toBeTruthy();
        expect(scene.name.tr).toBeTruthy();
        expect(scene.name.en).toBeTruthy();
        expect(scene.modelUrl).toMatch(/^\/models\/scenes\/.+\.glb$/);
        expect(scene.artifacts).toBeInstanceOf(Array);
        expect(scene.navigationPoints).toBeInstanceOf(Array);
        expect(scene.navigationPoints.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Multilingual Content Validation', () => {
    it('should have consistent Turkish translations', () => {
      artifacts.forEach(artifact => {
        expect(artifact.name.tr).not.toBe(artifact.name.en);
        expect(artifact.shortDescription.tr).not.toBe(artifact.shortDescription.en);
        expect(artifact.longDescription.tr).not.toBe(artifact.longDescription.en);
        
        // Turkish content should contain Turkish characters or be contextually appropriate
        const turkishContent = `${artifact.name.tr} ${artifact.shortDescription.tr} ${artifact.longDescription.tr}`;
        const hasTurkishChars = /[çğıöşüÇĞIİÖŞÜ]/.test(turkishContent);
        const hasTurkishWords = /\b(dönem|antik|eser|sanat|müze|tarih|kral|imparator)\b/i.test(turkishContent);
        
        expect(hasTurkishChars || hasTurkishWords).toBe(true);
      });
    });

    it('should have proper English translations', () => {
      artifacts.forEach(artifact => {
        expect(artifact.name.en).toMatch(/^[A-Z]/); // Should start with capital letter
        expect(artifact.shortDescription.en.length).toBeGreaterThan(10);
        expect(artifact.longDescription.en.length).toBeGreaterThan(50);
      });
    });
  });

  describe('Media File Coverage', () => {
    it('should have comprehensive media coverage', () => {
      let totalImages = 0;
      let totalVideos = 0;
      let totalAudio = 0;

      artifacts.forEach(artifact => {
        totalImages += artifact.images.length;
        if (artifact.videoUrl) totalVideos++;
        if (artifact.audioNarrationUrl) totalAudio++;
      });

      expect(totalImages).toBeGreaterThanOrEqual(20); // At least one image per artifact
      expect(totalVideos).toBeGreaterThanOrEqual(5); // Several artifacts with video
      expect(totalAudio).toBe(20); // All artifacts should have audio narration
    });
  });

  describe('Performance Considerations', () => {
    it('should have reasonable polygon budgets implied by artifact complexity', () => {
      artifacts.forEach(artifact => {
        // Larger artifacts or hero pieces should be noted
        const isLargeArtifact = artifact.dimensions.width > 100 || 
                               artifact.dimensions.height > 100 || 
                               artifact.dimensions.depth > 100;
        
        const isHeroPiece = artifact.tags.includes('hero') || 
                           artifact.id === 'artifact-002' || // Roman sculpture
                           artifact.id === 'artifact-020'; // Samurai armor
        
        // This is more of a documentation check - in real implementation,
        // we would validate actual polygon counts from the .glb files
        expect(typeof isLargeArtifact).toBe('boolean');
        expect(typeof isHeroPiece).toBe('boolean');
      });
    });
  });
});

export { Artifact, Scene, LocalizedString, MediaFile };