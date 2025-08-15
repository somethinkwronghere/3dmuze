import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';
import { texture } from 'three/tsl';

export interface ModelLoadOptions {
  position?: THREE.Vector3;
  rotation?: THREE.Vector3;
  scale?: THREE.Vector3;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export interface LoadedModel {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  mixer?: THREE.AnimationMixer;
  boundingBox: THREE.Box3;
  originalUrl: string;
}

export class ModelLoader {
  private gltfLoader: GLTFLoader;
  private dracoLoader: DRACOLoader;
  private loadingManager: THREE.LoadingManager;
  private loadedModels: Map<string, LoadedModel> = new Map();
  private loadingPromises: Map<string, Promise<LoadedModel>> = new Map();

  constructor() {
    // Initialize loading manager for progress tracking
    this.loadingManager = new THREE.LoadingManager();
    
    // Setup progress callbacks
    this.loadingManager.onLoad = () => {
      console.log('All models loaded successfully');
    };
    
    this.loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
      const progress = (itemsLoaded / itemsTotal) * 100;
      console.log(`Loading progress: ${progress.toFixed(1)}% (${url})`);
    };
    
    this.loadingManager.onError = (url) => {
      console.error(`Failed to load: ${url}`);
    };

    // Initialize DRACO loader for compressed models
    this.dracoLoader = new DRACOLoader(this.loadingManager);
    this.dracoLoader.setDecoderPath('/draco/'); // Path to DRACO decoder files
    this.dracoLoader.preload();

    // Initialize GLTF loader
    this.gltfLoader = new GLTFLoader(this.loadingManager);
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
  }

  async loadModel(url: string, options: ModelLoadOptions = {}): Promise<LoadedModel> {
    // Check if model is already loaded
    if (this.loadedModels.has(url)) {
      const existingModel = this.loadedModels.get(url)!;
      return this.cloneModel(existingModel, options);
    }

    // Check if model is currently being loaded
    if (this.loadingPromises.has(url)) {
      const existingModel = await this.loadingPromises.get(url)!;
      return this.cloneModel(existingModel, options);
    }

    // Start loading the model
    const loadingPromise = this.loadModelInternal(url, options);
    this.loadingPromises.set(url, loadingPromise);

    try {
      const model = await loadingPromise;
      this.loadedModels.set(url, model);
      this.loadingPromises.delete(url);
      return this.cloneModel(model, options);
    } catch (error) {
      this.loadingPromises.delete(url);
      throw error;
    }
  }

  private async loadModelInternal(url: string, options: ModelLoadOptions): Promise<LoadedModel> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          try {
            const model = this.processLoadedModel(gltf, url, options);
            resolve(model);
          } catch (error) {
            reject(new Error(`Failed to process model ${url}: ${error}`));
          }
        },
        (progress) => {
          // Progress callback
          const percentComplete = (progress.loaded / progress.total) * 100;
          console.log(`Loading ${url}: ${percentComplete.toFixed(1)}%`);
        },
        (error) => {
          console.error(`Failed to load model ${url}:`, error);
          
          // Try to load fallback model
          this.loadFallbackModel(url)
            .then(resolve)
            .catch(() => reject(new Error(`Failed to load model and fallback: ${url}`)));
        }
      );
    });
  }

  private processLoadedModel(gltf: any, url: string, options: ModelLoadOptions): LoadedModel {
    const scene = gltf.scene.clone();
    
    // Apply transformations
    if (options.position) {
      scene.position.copy(options.position);
    }
    if (options.rotation) {
      scene.rotation.setFromVector3(options.rotation);
    }
    if (options.scale) {
      scene.scale.copy(options.scale);
    }

    // Setup shadows and enhance textures
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = options.castShadow ?? true;
        child.receiveShadow = options.receiveShadow ?? true;
        
        // Ensure materials are properly configured
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(material => {
              if (material instanceof THREE.MeshStandardMaterial) {
                material.needsUpdate = true;
              }
            });
          } else if (child.material instanceof THREE.MeshStandardMaterial) {
            child.material.needsUpdate = true;
          }
        }
      }
    });

    // Calculate bounding box
    const boundingBox = new THREE.Box3().setFromObject(scene);

    // Setup animations if available
    let mixer: THREE.AnimationMixer | undefined;
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(scene);
      // Don't auto-play animations, let the application control them
    }

    return {
      scene,
      animations: gltf.animations || [],
      mixer,
      boundingBox,
      originalUrl: url
    };
  }

  private cloneModel(originalModel: LoadedModel, options: ModelLoadOptions): LoadedModel {
    const clonedScene = originalModel.scene.clone();
    
    // Apply new transformations
    if (options.position) {
      clonedScene.position.copy(options.position);
    }
    if (options.rotation) {
      clonedScene.rotation.setFromVector3(options.rotation);
    }
    if (options.scale) {
      clonedScene.scale.copy(options.scale);
    }

    // Setup shadows for cloned model
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = options.castShadow ?? true;
        child.receiveShadow = options.receiveShadow ?? true;
      }
    });

    // Clone animations and mixer if needed
    let mixer: THREE.AnimationMixer | undefined;
    if (originalModel.animations.length > 0) {
      mixer = new THREE.AnimationMixer(clonedScene);
    }

    return {
      scene: clonedScene,
      animations: [...originalModel.animations],
      mixer,
      boundingBox: originalModel.boundingBox.clone(),
      originalUrl: originalModel.originalUrl
    };
  }

  private async loadFallbackModel(originalUrl: string): Promise<LoadedModel> {
    // Create a simple fallback geometry (cube with wireframe)
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ 
      color: 0xff0000, 
      wireframe: true,
      transparent: true,
      opacity: 0.5
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'fallback-model';
    
    const scene = new THREE.Group();
    scene.add(mesh);
    
    // Add a text label indicating this is a fallback
    const textGeometry = new THREE.PlaneGeometry(2, 0.5);
    const textMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.8
    });
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.set(0, 1.5, 0);
    scene.add(textMesh);

    const boundingBox = new THREE.Box3().setFromObject(scene);

    console.warn(`Using fallback model for: ${originalUrl}`);

    return {
      scene,
      animations: [],
      mixer: undefined,
      boundingBox,
      originalUrl: originalUrl
    };
  }

  // Utility method to position model based on bounding box
  positionModelOnGround(model: LoadedModel): void {
    const boundingBox = model.boundingBox;
    const yOffset = -boundingBox.min.y;
    model.scene.position.y += yOffset;
  }

  // Utility method to center model
  centerModel(model: LoadedModel): void {
    const boundingBox = model.boundingBox;
    const center = boundingBox.getCenter(new THREE.Vector3());
    model.scene.position.sub(center);
  }

  // Utility method to scale model to fit within a size
  scaleModelToFit(model: LoadedModel, maxSize: number): void {
    const boundingBox = model.boundingBox;
    const size = boundingBox.getSize(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z);
    
    if (maxDimension > maxSize) {
      const scale = maxSize / maxDimension;
      model.scene.scale.multiplyScalar(scale);
    }
  }

  // Get loading progress for a specific model
  getLoadingProgress(url: string): number {
    // This would need to be implemented with more detailed progress tracking
    // For now, return 0 if loading, 100 if loaded
    return this.loadedModels.has(url) ? 100 : 0;
  }

  // Preload a model without adding it to the scene
  async preloadModel(url: string): Promise<void> {
    try {
      await this.loadModel(url);
      console.log(`Model preloaded: ${url}`);
    } catch (error) {
      console.warn(`Failed to preload model: ${url}`, error);
    }
  }

  // Dispose of a loaded model to free memory
  disposeModel(url: string): void {
    const model = this.loadedModels.get(url);
    if (model) {
      // Dispose of geometries and materials
      model.scene.traverse((child) => {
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

      // Dispose of mixer
      if (model.mixer) {
        model.mixer.stopAllAction();
      }

      this.loadedModels.delete(url);
      console.log(`Model disposed: ${url}`);
    }
  }

  // Dispose of all loaded models
  disposeAll(): void {
    this.loadedModels.forEach((_, url) => {
      this.disposeModel(url);
    });
    
    // Dispose of loaders
    this.dracoLoader.dispose();
  }

  // Get list of loaded model URLs
  getLoadedModelUrls(): string[] {
    return Array.from(this.loadedModels.keys());
  }

  // Check if a model is loaded
  isModelLoaded(url: string): boolean {
    return this.loadedModels.has(url);
  }

}
      
      // Enhance texture filtering if textures exist
      if (material.map) {
        this.enhanceTexture(material.map);
      }
      if (material.normalMap) {
        this.enhanceTexture(material.normalMap);
      }
      if (material.roughnessMap) {
        this.enhanceTexture(material.roughnessMap);
      }
      if (material.metalnessMap) {
        this.enhanceTexture(material.metalnessMap);
      }
      if (material.aoMap) {
        this.enhanceTexture(material.aoMap);
      }
      
      // Improve material properties
      material.envMapIntensity = 1.0;
      material.roughness = material.roughness || 0.5;
      material.metalness = material.metalness || 0.1;
      
    } else if (material instanceof THREE.MeshBasicMaterial && material.map) {
      this.enhanceTexture(material.map);
    }
  }

  /**
   * Enhance texture quality settings
   */
  private enhanceTexture(texture: THREE.Texture): void {
    // Use high-quality filtering
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    
    // Enable anisotropic filtering for better quality at angles
    texture.anisotropy = Math.min(16, 16); // Fixed value for now
    
    // Ensure proper color space
    texture.colorSpace = THREE.SRGBColorSpace;
    
    // Generate mipmaps if not present
    texture.generateMipmaps = true;
    
    // Update texture
    texture.needsUpdate = true;
  }
