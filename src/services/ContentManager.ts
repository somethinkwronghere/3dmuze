import type { Artifact, Scene, LocalizedString } from '../types';
import type { IContentManager } from './interfaces';
import { localizationService } from './LocalizationService';

/**
 * ContentManager - Manages museum content loading and validation
 * Handles JSON-based artifact data, content validation, and runtime updates
 */
export class ContentManager implements IContentManager {
  private artifacts: Map<string, Artifact> = new Map();
  private scenes: Map<string, Scene> = new Map();
  private contentCache: Map<string, any> = new Map();
  private isLoading = false;
  private lastUpdateTime = 0;

  /**
   * Load all artifacts from JSON configuration files
   */
  async loadArtifacts(): Promise<Artifact[]> {
    if (this.isLoading) {
      throw new Error('Content is already being loaded');
    }

    this.isLoading = true;
    
    try {
      // Load artifacts from JSON file
      const response = await fetch('/data/artifacts.json');
      if (!response.ok) {
        throw new Error(`Failed to load artifacts: ${response.status} ${response.statusText}`);
      }

      const artifactsData = await response.json();
      
      // Validate the loaded content
      if (!this.validateArtifactsData(artifactsData)) {
        throw new Error('Invalid artifacts data structure');
      }

      // Clear existing artifacts and load new ones
      this.artifacts.clear();
      
      for (const artifactData of artifactsData.artifacts) {
        if (this.validateArtifact(artifactData)) {
          this.artifacts.set(artifactData.id, artifactData);
        } else {
          console.warn(`Invalid artifact data for ID: ${artifactData.id}`);
        }
      }

      this.lastUpdateTime = Date.now();
      console.log(`Loaded ${this.artifacts.size} artifacts successfully`);
      
      return Array.from(this.artifacts.values());
    } catch (error) {
      console.error('Error loading artifacts:', error);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Get a specific artifact by ID
   */
  getArtifact(id: string): Artifact | null {
    return this.artifacts.get(id) || null;
  }

  /**
   * Get all loaded artifacts
   */
  getAllArtifacts(): Artifact[] {
    return Array.from(this.artifacts.values());
  }

  /**
   * Get localized content for a given key and locale
   */
  getLocalizedContent(key: string, locale: string): string {
    // Check cache first
    const cacheKey = `${key}_${locale}`;
    if (this.contentCache.has(cacheKey)) {
      return this.contentCache.get(cacheKey);
    }

    // Use localization service to get translation
    const translation = localizationService.translate(key);
    
    // Cache the result
    this.contentCache.set(cacheKey, translation);
    
    return translation;
  }

  /**
   * Update content at runtime without requiring application restart
   */
  async updateContent(): Promise<void> {
    try {
      console.log('Updating content...');
      
      // Check if content has been updated on the server
      const response = await fetch('/data/artifacts.json', {
        headers: {
          'Cache-Control': 'no-cache',
          'If-Modified-Since': new Date(this.lastUpdateTime).toUTCString()
        }
      });

      if (response.status === 304) {
        console.log('Content is up to date');
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to update content: ${response.status}`);
      }

      // Reload artifacts with new data
      await this.loadArtifacts();
      console.log('Content updated successfully');
      
    } catch (error) {
      console.error('Error updating content:', error);
      throw error;
    }
  }

  /**
   * Validate the overall artifacts data structure
   */
  validateContent(content: any): boolean {
    return this.validateArtifactsData(content);
  }

  /**
   * Load scenes configuration
   */
  async loadScenes(): Promise<Scene[]> {
    try {
      const response = await fetch('/data/scenes.json');
      if (!response.ok) {
        throw new Error(`Failed to load scenes: ${response.status}`);
      }

      const scenesData = await response.json();
      
      if (!this.validateScenesData(scenesData)) {
        throw new Error('Invalid scenes data structure');
      }

      this.scenes.clear();
      for (const sceneData of scenesData.scenes) {
        if (this.validateScene(sceneData)) {
          this.scenes.set(sceneData.id, sceneData);
        }
      }

      return Array.from(this.scenes.values());
    } catch (error) {
      console.error('Error loading scenes:', error);
      throw error;
    }
  }

  /**
   * Get a specific scene by ID
   */
  getScene(id: string): Scene | null {
    return this.scenes.get(id) || null;
  }

  /**
   * Get all loaded scenes
   */
  getAllScenes(): Scene[] {
    return Array.from(this.scenes.values());
  }

  /**
   * Validate artifacts data structure
   */
  private validateArtifactsData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      return false;
    }

    if (!Array.isArray(data.artifacts)) {
      return false;
    }

    return true;
  }

  /**
   * Validate individual artifact data
   */
  private validateArtifact(artifact: any): boolean {
    if (!artifact || typeof artifact !== 'object') {
      return false;
    }

    // Check required fields
    const requiredFields = ['id', 'name', 'period', 'dateRange', 'foundLocation', 'materials', 'shortDescription', 'longDescription', 'modelUrl', 'dimensions', 'position', 'tags', 'hotspotConfig'];
    
    for (const field of requiredFields) {
      if (!(field in artifact)) {
        console.warn(`Missing required field: ${field} in artifact ${artifact.id}`);
        return false;
      }
    }

    // Validate localized strings
    if (!this.validateLocalizedString(artifact.name) || 
        !this.validateLocalizedString(artifact.shortDescription) ||
        !this.validateLocalizedString(artifact.longDescription)) {
      return false;
    }

    // Validate arrays
    if (!Array.isArray(artifact.materials) || !Array.isArray(artifact.images) || !Array.isArray(artifact.tags)) {
      return false;
    }

    // Validate dimensions object
    if (!artifact.dimensions || 
        typeof artifact.dimensions.width !== 'number' ||
        typeof artifact.dimensions.height !== 'number' ||
        typeof artifact.dimensions.depth !== 'number') {
      return false;
    }

    // Validate position object
    if (!artifact.position || 
        !artifact.position.room ||
        !artifact.position.coordinates ||
        !artifact.position.rotation ||
        !artifact.position.scale) {
      return false;
    }

    // Validate hotspot config
    if (!artifact.hotspotConfig ||
        !artifact.hotspotConfig.position ||
        typeof artifact.hotspotConfig.scale !== 'number' ||
        typeof artifact.hotspotConfig.visible !== 'boolean' ||
        typeof artifact.hotspotConfig.interactionRadius !== 'number') {
      return false;
    }

    return true;
  }

  /**
   * Validate scenes data structure
   */
  private validateScenesData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      return false;
    }

    if (!Array.isArray(data.scenes)) {
      return false;
    }

    return true;
  }

  /**
   * Validate individual scene data
   */
  private validateScene(scene: any): boolean {
    if (!scene || typeof scene !== 'object') {
      return false;
    }

    const requiredFields = ['id', 'name', 'modelUrl', 'lightingConfig', 'artifacts', 'navigationPoints'];
    
    for (const field of requiredFields) {
      if (!(field in scene)) {
        console.warn(`Missing required field: ${field} in scene ${scene.id}`);
        return false;
      }
    }

    if (!this.validateLocalizedString(scene.name)) {
      return false;
    }

    if (!Array.isArray(scene.artifacts) || !Array.isArray(scene.navigationPoints)) {
      return false;
    }

    return true;
  }

  /**
   * Validate localized string structure
   */
  private validateLocalizedString(localizedString: any): boolean {
    if (!localizedString || typeof localizedString !== 'object') {
      return false;
    }

    return typeof localizedString.tr === 'string' && typeof localizedString.en === 'string';
  }

  /**
   * Clear all cached content
   */
  clearCache(): void {
    this.contentCache.clear();
    console.log('Content cache cleared');
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; lastUpdate: number } {
    return {
      size: this.contentCache.size,
      lastUpdate: this.lastUpdateTime
    };
  }

  /**
   * Preload content for better performance
   */
  async preloadContent(): Promise<void> {
    try {
      await Promise.all([
        this.loadArtifacts(),
        this.loadScenes()
      ]);
      console.log('Content preloaded successfully');
    } catch (error) {
      console.error('Error preloading content:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const contentManager = new ContentManager();