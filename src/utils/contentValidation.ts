/**
 * Content Validation Utilities
 * Helper functions to validate and manage museum content
 */

import type { Artifact, Scene, LocalizedString } from '../types';

export interface ContentValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    totalArtifacts: number;
    totalScenes: number;
    totalImages: number;
    totalVideos: number;
    totalAudioFiles: number;
    uniquePeriods: number;
    uniqueMaterials: number;
  };
}

export class ContentValidator {
  private artifacts: Artifact[] = [];
  private scenes: Scene[] = [];

  constructor(artifacts: Artifact[], scenes: Scene[]) {
    this.artifacts = artifacts;
    this.scenes = scenes;
  }

  /**
   * Validates all content and returns comprehensive results
   */
  validateAll(): ContentValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate artifacts
    const artifactValidation = this.validateArtifacts();
    errors.push(...artifactValidation.errors);
    warnings.push(...artifactValidation.warnings);

    // Validate scenes
    const sceneValidation = this.validateScenes();
    errors.push(...sceneValidation.errors);
    warnings.push(...sceneValidation.warnings);

    // Validate relationships
    const relationshipValidation = this.validateRelationships();
    errors.push(...relationshipValidation.errors);
    warnings.push(...relationshipValidation.warnings);

    // Calculate statistics
    const stats = this.calculateStats();

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      stats
    };
  }

  /**
   * Validates artifact content structure and completeness
   */
  private validateArtifacts(): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (this.artifacts.length < 15) {
      errors.push(`Insufficient artifacts: ${this.artifacts.length} (minimum: 15)`);
    }

    this.artifacts.forEach((artifact, index) => {
      const prefix = `Artifact ${artifact.id || index}`;

      // Required fields validation
      if (!artifact.id) errors.push(`${prefix}: Missing id`);
      if (!artifact.name?.tr) errors.push(`${prefix}: Missing Turkish name`);
      if (!artifact.name?.en) errors.push(`${prefix}: Missing English name`);
      if (!artifact.period) errors.push(`${prefix}: Missing period`);
      if (!artifact.dateRange) errors.push(`${prefix}: Missing dateRange`);
      if (!artifact.foundLocation) errors.push(`${prefix}: Missing foundLocation`);
      if (!artifact.materials?.length) errors.push(`${prefix}: Missing materials`);
      if (!artifact.shortDescription?.tr) errors.push(`${prefix}: Missing Turkish short description`);
      if (!artifact.shortDescription?.en) errors.push(`${prefix}: Missing English short description`);
      if (!artifact.longDescription?.tr) errors.push(`${prefix}: Missing Turkish long description`);
      if (!artifact.longDescription?.en) errors.push(`${prefix}: Missing English long description`);
      if (!artifact.images?.length) errors.push(`${prefix}: Missing images`);
      if (!artifact.modelUrl) errors.push(`${prefix}: Missing modelUrl`);
      if (!artifact.dimensions) errors.push(`${prefix}: Missing dimensions`);
      if (!artifact.position) errors.push(`${prefix}: Missing position`);
      if (!artifact.tags?.length) errors.push(`${prefix}: Missing tags`);
      if (!artifact.hotspotConfig) errors.push(`${prefix}: Missing hotspotConfig`);

      // File path validation
      if (artifact.modelUrl && !artifact.modelUrl.match(/^\/models\/artifacts\/artifact-\d{3}\.glb$/)) {
        errors.push(`${prefix}: Invalid model URL format: ${artifact.modelUrl}`);
      }

      // Image validation
      artifact.images?.forEach((image, imgIndex) => {
        if (!image.url) errors.push(`${prefix}: Image ${imgIndex} missing URL`);
        if (!image.alt?.tr) errors.push(`${prefix}: Image ${imgIndex} missing Turkish alt text`);
        if (!image.alt?.en) errors.push(`${prefix}: Image ${imgIndex} missing English alt text`);
      });

      // Audio validation
      if (artifact.audioNarrationUrl) {
        if (!artifact.audioNarrationUrl.tr?.match(/^\/audio\/narration\/artifact-\d{3}-tr\.mp3$/)) {
          errors.push(`${prefix}: Invalid Turkish audio URL format`);
        }
        if (!artifact.audioNarrationUrl.en?.match(/^\/audio\/narration\/artifact-\d{3}-en\.mp3$/)) {
          errors.push(`${prefix}: Invalid English audio URL format`);
        }
      } else {
        warnings.push(`${prefix}: Missing audio narration`);
      }

      // Dimensions validation
      if (artifact.dimensions) {
        if (artifact.dimensions.width <= 0) errors.push(`${prefix}: Invalid width`);
        if (artifact.dimensions.height <= 0) errors.push(`${prefix}: Invalid height`);
        if (artifact.dimensions.depth <= 0) errors.push(`${prefix}: Invalid depth`);
        if (artifact.dimensions.weight !== undefined && artifact.dimensions.weight <= 0) {
          errors.push(`${prefix}: Invalid weight`);
        }
      }

      // Hotspot validation
      if (artifact.hotspotConfig) {
        if (artifact.hotspotConfig.scale <= 0) errors.push(`${prefix}: Invalid hotspot scale`);
        if (artifact.hotspotConfig.interactionRadius <= 0) errors.push(`${prefix}: Invalid interaction radius`);
        if (typeof artifact.hotspotConfig.visible !== 'boolean') {
          errors.push(`${prefix}: Invalid hotspot visibility`);
        }
      }

      // Content quality checks
      if (artifact.longDescription?.tr && artifact.longDescription.tr.length < 50) {
        warnings.push(`${prefix}: Turkish description might be too short`);
      }
      if (artifact.longDescription?.en && artifact.longDescription.en.length < 50) {
        warnings.push(`${prefix}: English description might be too short`);
      }

      // Translation consistency
      if (artifact.name?.tr === artifact.name?.en) {
        warnings.push(`${prefix}: Name translations are identical`);
      }
      if (artifact.shortDescription?.tr === artifact.shortDescription?.en) {
        warnings.push(`${prefix}: Short description translations are identical`);
      }
    });

    return { errors, warnings };
  }

  /**
   * Validates scene content structure and completeness
   */
  private validateScenes(): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    const requiredScenes = [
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

    const sceneIds = this.scenes.map(scene => scene.id);
    requiredScenes.forEach(requiredId => {
      if (!sceneIds.includes(requiredId)) {
        errors.push(`Missing required scene: ${requiredId}`);
      }
    });

    this.scenes.forEach(scene => {
      const prefix = `Scene ${scene.id}`;

      if (!scene.id) errors.push(`${prefix}: Missing id`);
      if (!scene.name?.tr) errors.push(`${prefix}: Missing Turkish name`);
      if (!scene.name?.en) errors.push(`${prefix}: Missing English name`);
      if (!scene.modelUrl) errors.push(`${prefix}: Missing modelUrl`);
      if (!scene.artifacts) errors.push(`${prefix}: Missing artifacts array`);
      if (!scene.navigationPoints?.length) errors.push(`${prefix}: Missing navigation points`);

      // Model URL validation
      if (scene.modelUrl && !scene.modelUrl.match(/^\/models\/scenes\/.+\.glb$/)) {
        errors.push(`${prefix}: Invalid model URL format: ${scene.modelUrl}`);
      }

      // Navigation points validation
      scene.navigationPoints?.forEach((point, pointIndex) => {
        if (!point.id) errors.push(`${prefix}: Navigation point ${pointIndex} missing id`);
        if (!point.name?.tr) errors.push(`${prefix}: Navigation point ${pointIndex} missing Turkish name`);
        if (!point.name?.en) errors.push(`${prefix}: Navigation point ${pointIndex} missing English name`);
        if (!point.position) errors.push(`${prefix}: Navigation point ${pointIndex} missing position`);
        if (!point.lookAt) errors.push(`${prefix}: Navigation point ${pointIndex} missing lookAt`);
        if (typeof point.accessible !== 'boolean') {
          errors.push(`${prefix}: Navigation point ${pointIndex} missing accessibility flag`);
        }
      });
    });

    return { errors, warnings };
  }

  /**
   * Validates relationships between artifacts and scenes
   */
  private validateRelationships(): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    const artifactIds = new Set(this.artifacts.map(artifact => artifact.id));
    const allSceneArtifacts = this.scenes.flatMap(scene => scene.artifacts);

    // Check that all scene artifacts exist
    allSceneArtifacts.forEach(artifactId => {
      if (!artifactIds.has(artifactId)) {
        errors.push(`Scene references non-existent artifact: ${artifactId}`);
      }
    });

    // Check that all artifacts are placed in at least one scene
    this.artifacts.forEach(artifact => {
      if (!allSceneArtifacts.includes(artifact.id)) {
        warnings.push(`Artifact ${artifact.id} is not placed in any scene`);
      }
    });

    // Check room consistency
    this.artifacts.forEach(artifact => {
      const roomId = artifact.position?.room;
      if (roomId) {
        const scene = this.scenes.find(s => s.id === roomId);
        if (!scene) {
          errors.push(`Artifact ${artifact.id} references non-existent room: ${roomId}`);
        } else if (!scene.artifacts.includes(artifact.id)) {
          errors.push(`Artifact ${artifact.id} positioned in room ${roomId} but not listed in scene artifacts`);
        }
      }
    });

    return { errors, warnings };
  }

  /**
   * Calculates content statistics
   */
  private calculateStats() {
    const totalImages = this.artifacts.reduce((sum, artifact) => sum + (artifact.images?.length || 0), 0);
    const totalVideos = this.artifacts.filter(artifact => artifact.videoUrl).length;
    const totalAudioFiles = this.artifacts.filter(artifact => artifact.audioNarrationUrl).length * 2; // TR + EN

    const periods = new Set(this.artifacts.map(artifact => artifact.period));
    const materials = new Set(this.artifacts.flatMap(artifact => artifact.materials || []));

    return {
      totalArtifacts: this.artifacts.length,
      totalScenes: this.scenes.length,
      totalImages,
      totalVideos,
      totalAudioFiles,
      uniquePeriods: periods.size,
      uniqueMaterials: materials.size
    };
  }

  /**
   * Generates a content report
   */
  generateReport(): string {
    const validation = this.validateAll();
    const { stats, errors, warnings } = validation;

    let report = '# Content Validation Report\n\n';
    
    report += '## Statistics\n';
    report += `- Total Artifacts: ${stats.totalArtifacts}\n`;
    report += `- Total Scenes: ${stats.totalScenes}\n`;
    report += `- Total Images: ${stats.totalImages}\n`;
    report += `- Total Videos: ${stats.totalVideos}\n`;
    report += `- Total Audio Files: ${stats.totalAudioFiles}\n`;
    report += `- Unique Periods: ${stats.uniquePeriods}\n`;
    report += `- Unique Materials: ${stats.uniqueMaterials}\n\n`;

    if (errors.length > 0) {
      report += '## Errors\n';
      errors.forEach(error => {
        report += `- ❌ ${error}\n`;
      });
      report += '\n';
    }

    if (warnings.length > 0) {
      report += '## Warnings\n';
      warnings.forEach(warning => {
        report += `- ⚠️ ${warning}\n`;
      });
      report += '\n';
    }

    if (validation.isValid) {
      report += '## Status\n✅ All content validation checks passed!\n';
    } else {
      report += `## Status\n❌ Content validation failed with ${errors.length} errors.\n`;
    }

    return report;
  }
}

/**
 * Utility function to validate localized strings
 */
export function validateLocalizedString(
  value: LocalizedString | undefined,
  fieldName: string,
  context: string
): string[] {
  const errors: string[] = [];
  
  if (!value) {
    errors.push(`${context}: Missing ${fieldName}`);
    return errors;
  }

  if (!value.tr) {
    errors.push(`${context}: Missing Turkish ${fieldName}`);
  }

  if (!value.en) {
    errors.push(`${context}: Missing English ${fieldName}`);
  }

  return errors;
}

/**
 * Utility function to check file path format
 */
export function validateFilePath(
  path: string | undefined,
  pattern: RegExp,
  fieldName: string,
  context: string
): string[] {
  const errors: string[] = [];

  if (!path) {
    errors.push(`${context}: Missing ${fieldName}`);
    return errors;
  }

  if (!pattern.test(path)) {
    errors.push(`${context}: Invalid ${fieldName} format: ${path}`);
  }

  return errors;
}