import * as THREE from 'three';
import type { IHotspotSystem } from './interfaces';
import type { Artifact, Hotspot } from '../types';

export class HotspotSystem implements IHotspotSystem {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private hotspots: Map<string, Hotspot> = new Map();
  private hotspotMeshes: Map<string, THREE.Mesh> = new Map();

  private hoveredHotspot: string | null = null;
  private onHotspotClick?: (hotspotId: string) => void;
  private onHotspotHover?: (hotspotId: string | null) => void;
  private canvas: HTMLCanvasElement;
  private isEnabled: boolean = true;

  // Visual configuration - basit sistem
  private readonly HOTSPOT_SCALE = 0.3; // Normal boyut
  private readonly HOVER_SCALE_MULTIPLIER = 1.3; // Hover'da biraz büyüsün

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    canvas: HTMLCanvasElement
  ) {
    this.scene = scene;
    this.camera = camera;
    this.canvas = canvas;
    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Points.threshold = 2.0; // Çok daha kolay detection için
    this.raycaster.far = 15; // Daha uzak mesafe
    this.raycaster.near = 0.1;
    this.mouse = new THREE.Vector2();

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Sadece mouse move - hover için (click yok, sadece E tuşu)
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));

    // Touch events for mobile hover
    this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this));
  }

  private onMouseMove(event: MouseEvent): void {
    if (!this.isEnabled) return;

    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.checkHotspotHover();
  }



  private onTouchStart(event: TouchEvent): void {
    if (!this.isEnabled || event.touches.length !== 1) return;

    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;

    this.checkHotspotHover();
  }

  private checkHotspotHover(): void {
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Sadece görünür hotspot'ları kontrol et
    const visibleHotspotMeshes = Array.from(this.hotspotMeshes.entries())
      .filter(([hotspotId, _]) => this.hotspots.get(hotspotId)?.visible)
      .map(([_, mesh]) => mesh);

    const intersects = this.raycaster.intersectObjects(visibleHotspotMeshes, true); // true = recursive, children dahil

    if (intersects.length > 0) {
      const intersectedObject = intersects[0].object;
      const hotspotId = this.getHotspotIdFromObject(intersectedObject);

      if (hotspotId && hotspotId !== this.hoveredHotspot) {
        console.log(`👆 Hotspot hover başladı: ${hotspotId}`);
        this.setHoveredHotspot(hotspotId);
      }
    } else if (this.hoveredHotspot) {
      console.log(`👋 Hotspot hover bitti: ${this.hoveredHotspot}`);
      this.setHoveredHotspot(null);
    }
  }

  // E tuşu ile etkileşim için - hover edilen hotspot'ı aktive et
  activateHoveredHotspot(): boolean {
    if (this.hoveredHotspot && this.isEnabled) {
      const hotspot = this.hotspots.get(this.hoveredHotspot);
      if (hotspot && hotspot.visible) {
        console.log(`🎯 E tuşu ile hotspot aktive edildi: ${this.hoveredHotspot}`);
        this.onHotspotClick?.(this.hoveredHotspot);

        // Visual feedback - make the hotspot pulse briefly
        const mesh = this.hotspotMeshes.get(this.hoveredHotspot);
        if (mesh) {
          const originalScale = mesh.scale.x;
          mesh.scale.setScalar(originalScale * 1.5);
          setTimeout(() => {
            mesh.scale.setScalar(originalScale);
          }, 400);
        }
        return true;
      } else {
        console.log(`❌ Hotspot ${this.hoveredHotspot} görünür değil veya bulunamadı`);
      }
    } else {
      console.log(`❌ Hover edilen hotspot yok (current: ${this.hoveredHotspot})`);
    }
    return false;
  }

  private getHotspotIdFromObject(object: THREE.Object3D): string | null {
    // Check if the object itself is a hotspot
    for (const [hotspotId, hotspotMesh] of this.hotspotMeshes.entries()) {
      if (hotspotMesh === object) {
        return hotspotId;
      }
      // Check if the object is a child of a hotspot group
      if (hotspotMesh.children.includes(object as any)) {
        return hotspotId;
      }
    }

    // Check parent objects
    let parent = object.parent;
    while (parent) {
      for (const [hotspotId, hotspotMesh] of this.hotspotMeshes.entries()) {
        if (hotspotMesh === parent) {
          return hotspotId;
        }
      }
      parent = parent.parent;
    }

    return null;
  }

  private setHoveredHotspot(hotspotId: string | null): void {
    // Reset previous hovered hotspot
    if (this.hoveredHotspot) {
      const prevMesh = this.hotspotMeshes.get(this.hoveredHotspot);
      if (prevMesh) {
        this.resetHotspotScale(prevMesh);
      }
    }

    // Set new hovered hotspot
    this.hoveredHotspot = hotspotId;

    if (hotspotId) {
      const mesh = this.hotspotMeshes.get(hotspotId);
      if (mesh) {
        this.applyHoverEffect(mesh);
      }
    }

    // Update cursor style
    this.canvas.style.cursor = hotspotId ? 'pointer' : 'default';

    // Notify listeners
    this.onHotspotHover?.(hotspotId);
  }

  private applyHoverEffect(mesh: THREE.Mesh): void {
    const targetScale = this.HOTSPOT_SCALE * this.HOVER_SCALE_MULTIPLIER;
    mesh.scale.setScalar(targetScale);
  }

  private resetHotspotScale(mesh: THREE.Mesh): void {
    mesh.scale.setScalar(this.HOTSPOT_SCALE);
  }

  private createHotspotMesh(): THREE.Mesh {
    // Görünmez büyük collision sphere + görünür küçük sphere
    const hotspotGroup = new THREE.Group();

    // Büyük görünmez collision sphere
    const collisionGeometry = new THREE.SphereGeometry(2.5, 8, 8); // Çok büyük collision area
    const collisionMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0, // Tamamen görünmez ama raycaster için visible
      depthWrite: false,
      depthTest: false
    });
    const collisionSphere = new THREE.Mesh(collisionGeometry, collisionMaterial);
    collisionSphere.name = 'collision';

    // Küçük görünür sphere
    const visualGeometry = new THREE.SphereGeometry(1, 12, 12);
    const visualMaterial = new THREE.MeshBasicMaterial({
      color: 0xffaa00, // Sarı-turuncu renk
      transparent: true,
      opacity: 0.8
    });
    const visualSphere = new THREE.Mesh(visualGeometry, visualMaterial);
    visualSphere.name = 'visual';

    hotspotGroup.add(collisionSphere);
    hotspotGroup.add(visualSphere);
    hotspotGroup.scale.setScalar(this.HOTSPOT_SCALE);

    return hotspotGroup as unknown as THREE.Mesh;
  }

  createHotspot(artifact: Artifact): Hotspot {
    const hotspot: Hotspot = {
      id: `hotspot-${artifact.id}`,
      artifactId: artifact.id,
      position: artifact.hotspotConfig.position,
      visible: artifact.hotspotConfig.visible,
      config: artifact.hotspotConfig
    };

    // Create visual representation
    const mesh = this.createHotspotMesh();
    mesh.position.copy(hotspot.position);
    mesh.name = hotspot.id;
    mesh.userData = { hotspotId: hotspot.id, artifactId: artifact.id };

    // Store references
    this.hotspots.set(hotspot.id, hotspot);
    this.hotspotMeshes.set(hotspot.id, mesh);
    mesh.scale.setScalar(this.HOTSPOT_SCALE);

    // Hotspot başlangıçta görünmez - yaklaşınca görünür olacak
    hotspot.visible = false;
    console.log(`✅ Hotspot created: ${hotspot.id} at position (${hotspot.position.x}, ${hotspot.position.y}, ${hotspot.position.z})`);


    return hotspot;
  }

  showHotspotInfo(hotspotId: string): void {
    const hotspot = this.hotspots.get(hotspotId);
    if (!hotspot) {
      console.warn(`Hotspot ${hotspotId} not found`);
      return;
    }

    // This will be handled by the UI component that manages the artifact info panel
    console.log(`Showing info for hotspot: ${hotspotId}, artifact: ${hotspot.artifactId}`);
  }

  hideHotspotInfo(): void {
    // This will be handled by the UI component that manages the artifact info panel
    console.log('Hiding hotspot info');
  }

  getVisibleHotspots(): Hotspot[] {
    return Array.from(this.hotspots.values()).filter(hotspot => hotspot.visible);
  }

  updateHotspotVisibility(): void {
    const cameraPosition = this.camera.position;

    this.hotspots.forEach((hotspot, hotspotId) => {
      const mesh = this.hotspotMeshes.get(hotspotId);
      if (!mesh) return;

      const distance = cameraPosition.distanceTo(hotspot.position);

      // Daha uzak mesafeden görünsün: 6 metre
      const shouldBeVisible = distance <= 6.0;

      if (shouldBeVisible && !hotspot.visible) {
        // Show hotspot
        hotspot.visible = true;
        this.scene.add(mesh);
        console.log(`🔍 Hotspot ${hotspotId} görünür (mesafe: ${distance.toFixed(2)}m)`);
      } else if (!shouldBeVisible && hotspot.visible) {
        // Hide hotspot
        hotspot.visible = false;
        this.scene.remove(mesh);
        console.log(`👻 Hotspot ${hotspotId} gizlendi (mesafe: ${distance.toFixed(2)}m)`);

        // Clear hover state if this hotspot was hovered
        if (this.hoveredHotspot === hotspotId) {
          this.setHoveredHotspot(null);
        }
      }

      // Sadece hover durumunda büyüt
      if (hotspot.visible && mesh.parent) {
        const isHovered = this.hoveredHotspot === hotspotId;
        const finalScale = isHovered ?
          this.HOTSPOT_SCALE * this.HOVER_SCALE_MULTIPLIER :
          this.HOTSPOT_SCALE;
        mesh.scale.setScalar(finalScale);
      }
    });
  }

  isHotspotVisible(hotspotId: string): boolean {
    const hotspot = this.hotspots.get(hotspotId);
    return hotspot?.visible ?? false;
  }

  // Event handler setters
  setOnHotspotClick(callback: (hotspotId: string) => void): void {
    this.onHotspotClick = callback;
  }

  setOnHotspotHover(callback: (hotspotId: string | null) => void): void {
    this.onHotspotHover = callback;
  }

  // Control methods
  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
    this.setHoveredHotspot(null);
  }

  // Get hotspot by ID
  getHotspot(hotspotId: string): Hotspot | null {
    return this.hotspots.get(hotspotId) ?? null;
  }

  // Get artifact ID from hotspot ID
  getArtifactId(hotspotId: string): string | null {
    const hotspot = this.hotspots.get(hotspotId);
    return hotspot?.artifactId ?? null;
  }

  // Get currently hovered hotspot (debug için)
  getCurrentHoveredHotspot(): string | null {
    return this.hoveredHotspot;
  }

  // Remove hotspot
  removeHotspot(hotspotId: string): void {
    const mesh = this.hotspotMeshes.get(hotspotId);
    if (mesh) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }

    this.hotspots.delete(hotspotId);
    this.hotspotMeshes.delete(hotspotId);

    if (this.hoveredHotspot === hotspotId) {
      this.setHoveredHotspot(null);
    }
  }

  // Clear all hotspots
  clearAllHotspots(): void {
    this.hotspots.forEach((_, hotspotId) => {
      this.removeHotspot(hotspotId);
    });
  }

  // Update method to be called in animation loop
  update(): void {
    this.updateHotspotVisibility();
  }

  // Cleanup
  dispose(): void {
    this.clearAllHotspots();

    // Remove event listeners
    this.canvas.removeEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.removeEventListener('touchstart', this.onTouchStart.bind(this));
  }
}