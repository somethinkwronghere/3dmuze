import * as THREE from 'three';
import type { ISceneManager } from './interfaces';
import type { Scene, LightingConfig } from '../types';
import { ModelLoader } from './ModelLoader';
import { SceneBuilder } from './SceneBuilder';
import { HotspotSystem } from './HotspotSystem';

export class SceneManager implements ISceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private currentScene: Scene | null = null;
  private loadedScenes: Map<string, Scene> = new Map();
  private sceneObjects: Map<string, THREE.Group> = new Map();
  private modelLoader: ModelLoader;
  private hotspotSystem: HotspotSystem;
  private lights: {
    ambient: THREE.AmbientLight;
    directional: THREE.DirectionalLight;
  };

  constructor(canvas: HTMLCanvasElement) {
    // Initialize Three.js scene
    this.scene = new THREE.Scene();
    
    // Setup camera
    this.camera = new THREE.PerspectiveCamera(
      75, // FOV
      window.innerWidth / window.innerHeight, // Aspect ratio
      0.1, // Near plane
      1000 // Far plane
    );
    this.camera.position.set(0, 1.6, 5); // Default position (human eye height)

    // Setup high-quality renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      precision: 'highp', // High precision
      logarithmicDepthBuffer: true // Better depth precision
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Enhanced shadow settings
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = true;
    
    // Enhanced color and tone mapping
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2; // Slightly brighter
    
    // Enable texture anisotropic filtering globally
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    console.log(`🎨 Max anisotropic filtering: ${maxAnisotropy}x`);

    // Initialize model loader
    this.modelLoader = new ModelLoader();

    // Initialize hotspot system
    this.hotspotSystem = new HotspotSystem(this.scene, this.camera, canvas);

    // Setup basic lighting system
    this.lights = this.setupLighting();

    // Handle window resize
    this.handleResize();
    window.addEventListener('resize', this.handleResize.bind(this));
  }

  private setupLighting() {
    // Enhanced ambient light for better overall illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6); // Increased intensity
    this.scene.add(ambientLight);

    // Main directional light with enhanced settings
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2); // Increased intensity
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    
    // Add fill lights for better artifact illumination
    const fillLight1 = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight1.position.set(-10, 5, 10);
    this.scene.add(fillLight1);
    
    const fillLight2 = new THREE.DirectionalLight(0xffffff, 0.2);
    fillLight2.position.set(5, -5, -10);
    this.scene.add(fillLight2);
    
    // Configure shadow properties
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;

    this.scene.add(directionalLight);

    return {
      ambient: ambientLight,
      directional: directionalLight
    };
  }

  private handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private applyLightingConfig(config: LightingConfig) {
    // Update ambient light
    this.lights.ambient.color.setHex(parseInt(config.ambientLight.color.replace('#', '0x')));
    this.lights.ambient.intensity = config.ambientLight.intensity;

    // Update directional light
    this.lights.directional.color.setHex(parseInt(config.directionalLight.color.replace('#', '0x')));
    this.lights.directional.intensity = config.directionalLight.intensity;
    this.lights.directional.position.set(
      config.directionalLight.position.x,
      config.directionalLight.position.y,
      config.directionalLight.position.z
    );
    this.lights.directional.castShadow = config.directionalLight.castShadow;
  }

  async loadScene(sceneId: string): Promise<void> {
    try {
      // Check if scene is already loaded
      if (this.loadedScenes.has(sceneId)) {
        await this.switchToScene(sceneId);
        return;
      }

      // For now, create a mock scene since we don't have actual scene data loading yet
      // This will be replaced with actual JSON loading in the Content Manager task
      const mockScene = this.createMockScene(sceneId);
      
      // Store the scene data
      this.loadedScenes.set(sceneId, mockScene);
      
      // Switch to the loaded scene
      await this.switchToScene(sceneId);
      
    } catch (error) {
      console.error(`Failed to load scene ${sceneId}:`, error);
      throw new Error(`Scene loading failed: ${sceneId}`);
    }
  }

  private async switchToScene(sceneId: string): Promise<void> {
    const sceneData = this.loadedScenes.get(sceneId);
    if (!sceneData) {
      throw new Error(`Scene ${sceneId} not found in loaded scenes`);
    }

    // Unload current scene objects if any
    if (this.currentScene) {
      this.unloadSceneObjects(this.currentScene.id);
    }

    // Apply lighting configuration
    this.applyLightingConfig(sceneData.lightingConfig);

    // Create scene group for organization
    const sceneGroup = new THREE.Group();
    sceneGroup.name = `scene-${sceneId}`;

    // Add basic room geometry for entrance hall
    if (sceneId === 'entrance-hall') {
      const roomGeometry = SceneBuilder.createRoomGeometry(20, 6, 15);
      sceneGroup.add(roomGeometry);
    }

    // Load scene model if available
    if (sceneData.modelUrl) {
      try {
        const loadedModel = await this.modelLoader.loadModel(sceneData.modelUrl, {
          position: new THREE.Vector3(0, 0, 0),
          castShadow: false,
          receiveShadow: true
        });
        
        sceneGroup.add(loadedModel.scene);
        console.log(`Scene model loaded: ${sceneData.modelUrl}`);
      } catch (error) {
        console.warn(`Failed to load scene model: ${sceneData.modelUrl}`, error);
        // Continue without the model - the scene will still work
      }
    }

    // Load artifact models and create pedestals
    for (let i = 0; i < sceneData.artifacts.length; i++) {
      const artifact = sceneData.artifacts[i];
      
      // Create pedestal
      const pedestal = SceneBuilder.createPedestal(artifact.position.coordinates, 1.2);
      sceneGroup.add(pedestal);
      
      try {
        const artifactModel = await this.modelLoader.loadModel(artifact.modelUrl, {
          position: new THREE.Vector3(
            artifact.position.coordinates.x,
            artifact.position.coordinates.y + 1.2,
            artifact.position.coordinates.z
          ),
          rotation: artifact.position.rotation,
          scale: artifact.position.scale,
          castShadow: true,
          receiveShadow: true
        });
        
        artifactModel.scene.name = `artifact-${artifact.id}`;
        sceneGroup.add(artifactModel.scene);
        console.log(`Artifact model loaded: ${artifact.id}`);
      } catch (error) {
        console.warn(`Failed to load artifact model: ${artifact.id}`, error);
        
        // Add placeholder artifact instead
        const placeholderTypes: ('vase' | 'statue' | 'tablet')[] = ['vase', 'statue', 'tablet'];
        const placeholderType = placeholderTypes[i % placeholderTypes.length];
        const placeholder = SceneBuilder.createPlaceholderArtifact(placeholderType);
        placeholder.position.set(
          artifact.position.coordinates.x,
          artifact.position.coordinates.y + 1.2,
          artifact.position.coordinates.z
        );
        placeholder.name = `placeholder-${artifact.id}`;
        sceneGroup.add(placeholder);
        console.log(`Added placeholder for artifact: ${artifact.id}`);
      }

      // Create hotspot for this artifact
      const hotspot = this.hotspotSystem.createHotspot(artifact);
      console.log(`🎯 Hotspot created for artifact: ${artifact.id} at position (${hotspot.position.x}, ${hotspot.position.y}, ${hotspot.position.z})`);
    }

    // Add scene group to main scene
    this.scene.add(sceneGroup);
    this.sceneObjects.set(sceneId, sceneGroup);

    // Set current scene
    this.currentScene = sceneData;

    console.log(`Scene ${sceneId} loaded successfully`);
  }

  private unloadSceneObjects(sceneId: string) {
    const sceneGroup = this.sceneObjects.get(sceneId);
    if (sceneGroup) {
      // Clear all hotspots when unloading scene
      this.hotspotSystem.clearAllHotspots();

      // Remove all children and dispose of geometries/materials
      sceneGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(material => material.dispose());
            } else {
              child.material.dispose();
            }
          }
        }
      });

      // Remove from scene
      this.scene.remove(sceneGroup);
      this.sceneObjects.delete(sceneId);
    }
  }

  unloadScene(sceneId: string): void {
    try {
      // Remove scene objects from Three.js scene
      this.unloadSceneObjects(sceneId);

      // Remove from loaded scenes
      this.loadedScenes.delete(sceneId);

      // Clear current scene if it's the one being unloaded
      if (this.currentScene?.id === sceneId) {
        this.currentScene = null;
      }

      console.log(`Scene ${sceneId} unloaded successfully`);
    } catch (error) {
      console.error(`Failed to unload scene ${sceneId}:`, error);
    }
  }

  getCurrentScene(): Scene | null {
    return this.currentScene;
  }

  async preloadScene(sceneId: string): Promise<void> {
    try {
      if (this.loadedScenes.has(sceneId)) {
        console.log(`Scene ${sceneId} already preloaded`);
        return;
      }

      // Create mock scene for preloading
      const mockScene = this.createMockScene(sceneId);
      this.loadedScenes.set(sceneId, mockScene);

      console.log(`Scene ${sceneId} preloaded successfully`);
    } catch (error) {
      console.error(`Failed to preload scene ${sceneId}:`, error);
      throw new Error(`Scene preloading failed: ${sceneId}`);
    }
  }

  getAllScenes(): Scene[] {
    return Array.from(this.loadedScenes.values());
  }

  // Getter methods for Three.js objects (needed for other systems)
  getThreeScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  getModelLoader(): ModelLoader {
    return this.modelLoader;
  }

  getHotspotSystem(): HotspotSystem {
    return this.hotspotSystem;
  }

  // Render method to be called in the animation loop
  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  // Update method to be called in the animation loop
  update(): void {
    this.hotspotSystem.update();
  }

  // Cleanup method
  dispose(): void {
    // Dispose of all loaded scenes
    this.loadedScenes.forEach((_, sceneId) => {
      this.unloadScene(sceneId);
    });

    // Dispose model loader
    this.modelLoader.disposeAll();

    // Dispose hotspot system
    this.hotspotSystem.dispose();

    // Remove event listeners
    window.removeEventListener('resize', this.handleResize.bind(this));

    // Dispose renderer
    this.renderer.dispose();
  }

  // Create scene based on scene ID
  private createMockScene(sceneId: string): Scene {
    switch (sceneId) {
      case 'entrance-hall':
        return SceneBuilder.createEntranceHall();
      default:
        return {
          id: sceneId,
          name: {
            tr: `Test Sahne ${sceneId}`,
            en: `Test Scene ${sceneId}`
          },
          modelUrl: `/models/scenes/${sceneId}.glb`,
          lightingConfig: {
            ambientLight: {
              color: '#404040',
              intensity: 0.4
            },
            directionalLight: {
              color: '#ffffff',
              intensity: 1,
              position: new THREE.Vector3(10, 10, 5),
              castShadow: true
            }
          },
          artifacts: [],
          navigationPoints: [],
          ambientAudio: undefined,
          hdriEnvironment: undefined
        };
    }
  }
}