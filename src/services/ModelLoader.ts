import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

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
  boundingBox: THREE.Box3;
  mixer?: THREE.AnimationMixer;
}

export class ModelLoader {
  private loadedModels: Map<string, LoadedModel> = new Map();
  private loadingPromises: Map<string, Promise<LoadedModel>> = new Map();
  private gltfLoader: GLTFLoader;
  private dracoLoader: DRACOLoader;
  private loadingManager: THREE.LoadingManager;

  constructor() {
    // Setup loading manager
    this.loadingManager = new THREE.LoadingManager();
    this.loadingManager.onLoad = () => {
      console.log('All models loaded successfully');
    };
    this.loadingManager.onProgress = (url, loaded, total) => {
      const progress = (loaded / total) * 100;
      console.log(`Loading progress: ${progress.toFixed(1)}% (${url})`);
    };
    this.loadingManager.onError = (url) => {
      console.log(`Failed to load: ${url}`);
    };

    // Initialize DRACO loader
    this.dracoLoader = new DRACOLoader(this.loadingManager);
    this.dracoLoader.setDecoderPath('/draco/');
    this.dracoLoader.preload();

    // Initialize GLTF loader
    this.gltfLoader = new GLTFLoader(this.loadingManager);
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
  }

  async loadModel(url: string, options: ModelLoadOptions = {}): Promise<LoadedModel> {
    if (this.loadedModels.has(url)) {
      const existingModel = this.loadedModels.get(url)!;
      return this.cloneModel(existingModel, options);
    }

    if (this.loadingPromises.has(url)) {
      const existingModel = await this.loadingPromises.get(url)!;
      return this.cloneModel(existingModel, options);
    }

    const loadingPromise = this.loadModelInternal(url, options);
    this.loadingPromises.set(url, loadingPromise);

    try {
      const model = await loadingPromise;
      this.loadedModels.set(url, model);
      this.loadingPromises.delete(url);
      return model;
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
          const percentComplete = (progress.loaded / progress.total) * 100;
          console.log(`Loading ${url}: ${percentComplete.toFixed(1)}%`);
        },
        (error) => {
          console.error(`Failed to load model ${url}:`, error);
          reject(new Error(`Failed to load model: ${url}`));
        }
      );
    });
  }

  private processLoadedModel(gltf: any, url: string, options: ModelLoadOptions): LoadedModel {
    const scene = gltf.scene.clone();
    
    // Apply transformations
    if (options.position) scene.position.copy(options.position);
    if (options.rotation) scene.rotation.setFromVector3(options.rotation);
    if (options.scale) scene.scale.copy(options.scale);

    // Setup shadows and materials
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = options.castShadow ?? true;
        child.receiveShadow = options.receiveShadow ?? true;
        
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

    const boundingBox = new THREE.Box3().setFromObject(scene);

    let mixer: THREE.AnimationMixer | undefined;
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(scene);
    }

    return {
      scene,
      animations: gltf.animations || [],
      boundingBox,
      mixer
    };
  }

  private cloneModel(originalModel: LoadedModel, options: ModelLoadOptions): LoadedModel {
    const clonedScene = originalModel.scene.clone();
    
    if (options.position) clonedScene.position.copy(options.position);
    if (options.rotation) clonedScene.rotation.setFromVector3(options.rotation);
    if (options.scale) clonedScene.scale.copy(options.scale);

    return {
      scene: clonedScene,
      animations: originalModel.animations,
      boundingBox: originalModel.boundingBox.clone(),
      mixer: originalModel.mixer ? new THREE.AnimationMixer(clonedScene) : undefined
    };
  }

  isModelLoaded(url: string): boolean {
    return this.loadedModels.has(url);
  }

  disposeAll(): void {
    // Dispose all loaded models
    this.loadedModels.forEach((model, url) => {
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
    });

    // Clear maps
    this.loadedModels.clear();
    this.loadingPromises.clear();

    // Dispose loaders
    this.dracoLoader.dispose();
  }

  dispose(): void {
    this.disposeAll();
  }}
