import * as THREE from 'three';
import type { INavigationController } from './interfaces';
import type { NavigationState } from '../types';

export class NavigationController implements INavigationController {
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private canvas: HTMLCanvasElement;
  
  // Navigation state
  private navigationState: NavigationState;
  private velocity: THREE.Vector3 = new THREE.Vector3();
  private direction: THREE.Vector3 = new THREE.Vector3();
  
  // Input state
  private keys: { [key: string]: boolean } = {};
  private mouseState = {
    isLocked: false,
    sensitivity: 0.002,
    lastX: 0,
    lastY: 0
  };

  // Bound event handlers (to maintain reference for removal)
  private boundKeyDown = this.onKeyDown.bind(this);
  private boundKeyUp = this.onKeyUp.bind(this);
  private boundCanvasClick = this.onCanvasClick.bind(this);
  private boundPointerLockChange = this.onPointerLockChange.bind(this);
  private boundMouseMove = this.onMouseMove.bind(this);
  private boundTeleportClick = this.onTeleportClick.bind(this);
  private boundTeleportMouseMove = this.onTeleportMouseMove.bind(this);
  private boundContextMenu = (e: Event) => e.preventDefault();
  
  // E key callback for hotspot activation
  private onEKeyPressed?: () => void;
  
  // Movement settings
  private movementSpeed = 5.0; // units per second
  private maxSpeed = 8.0;
  private acceleration = 20.0;
  private friction = 10.0;
  
  // Collision detection
  private raycaster = new THREE.Raycaster();
  private teleportRaycaster = new THREE.Raycaster(); // Separate raycaster for teleport
  private collisionDistance = 0.5;
  private playerHeight = 1.6;
  
  // Constraints
  private movementBounds = {
    minX: -15,
    maxX: 15,
    minZ: -15,
    maxZ: 15,
    minY: 0.5,
    maxY: 10
  };
  
  // Teleport system
  private teleportMarker: THREE.Mesh | null = null;
  private teleportTargets: THREE.Vector3[] = [];
  private isAnimatingTeleport = false;
  private teleportAnimation = {
    startPosition: new THREE.Vector3(),
    targetPosition: new THREE.Vector3(),
    startTime: 0,
    duration: 0.8 // seconds
  };

  constructor(camera: THREE.PerspectiveCamera, scene: THREE.Scene, canvas: HTMLCanvasElement) {
    this.camera = camera;
    this.scene = scene;
    this.canvas = canvas;
    
    // Initialize navigation state
    this.navigationState = {
      mode: 'free',
      position: camera.position.clone(),
      rotation: new THREE.Vector3(0, 0, 0),
      canMove: true,
      isMobile: this.detectMobile()
    };
    
    // Set initial camera position
    this.camera.position.set(0, this.playerHeight, 8);
    
    // Initialize teleport marker
    this.createTeleportMarker();
    
    // Initialize controls based on device type
    if (this.navigationState.isMobile) {
      this.setMobileControls();
    } else {
      this.enableFreeMovement();
    }
  }

  private detectMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           ('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0);
  }

  enableFreeMovement(): void {
    this.navigationState.mode = 'free';
    
    // Hide teleport marker
    if (this.teleportMarker) {
      this.teleportMarker.visible = false;
    }
    
    // Remove teleport controls
    this.canvas.removeEventListener('mousemove', this.boundTeleportMouseMove);
    this.canvas.removeEventListener('click', this.boundTeleportClick);
    
    // Reset cursor
    this.canvas.style.cursor = 'grab';
    
    this.setupDesktopControls();
  }

  enableTeleportMode(): void {
    this.navigationState.mode = 'teleport';
    this.removeDesktopControls();
    
    // Remove free movement teleport listeners first
    this.canvas.removeEventListener('mousemove', this.boundTeleportMouseMove);
    this.canvas.removeEventListener('click', this.boundTeleportClick);
    
    this.setupTeleportControls();
    
    // Reset cursor
    this.canvas.style.cursor = 'default';
  }

  setMobileControls(): void {
    this.navigationState.isMobile = true;
    this.setupMobileControls();
  }
  
  private setupMobileControls(): void {
    // Remove desktop controls
    this.removeDesktopControls();
    
    // Reset cursor for mobile
    this.canvas.style.cursor = 'default';
    
    console.log('Mobile controls enabled');
  }
  
  // Mobile-specific movement methods
  setMobileMovement(x: number, y: number): void {
    if (this.navigationState.mode !== 'free' || !this.navigationState.isMobile) return;
    
    // Convert joystick input to movement direction
    this.direction.set(x, 0, -y); // Invert Z for forward/backward
    
    // Apply movement speed
    const targetVelocity = this.direction.clone().multiplyScalar(this.movementSpeed);
    
    // Transform direction relative to camera orientation (Y rotation only)
    const rotationMatrix = new THREE.Matrix4();
    rotationMatrix.makeRotationY(this.navigationState.rotation.y);
    targetVelocity.applyMatrix4(rotationMatrix);
    
    // Set velocity directly for mobile (more responsive)
    this.velocity.copy(targetVelocity);
  }
  
  stopMobileMovement(): void {
    if (!this.navigationState.isMobile) return;
    this.velocity.set(0, 0, 0);
  }
  
  setMobileLook(deltaX: number, deltaY: number): void {
    if (!this.navigationState.isMobile) return;
    
    // Update camera rotation based on touch movement
    this.navigationState.rotation.y -= deltaX;
    this.navigationState.rotation.x -= deltaY;
    
    // Clamp vertical rotation
    this.navigationState.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.navigationState.rotation.x));
    
    // Apply rotation to camera
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.navigationState.rotation.y;
    this.camera.rotation.x = this.navigationState.rotation.x;
  }

  private setupDesktopControls(): void {
    // Keyboard event listeners
    document.addEventListener('keydown', this.boundKeyDown);
    document.addEventListener('keyup', this.boundKeyUp);
    
    // Mouse event listeners
    this.canvas.addEventListener('click', this.boundCanvasClick);
    document.addEventListener('pointerlockchange', this.boundPointerLockChange);
    document.addEventListener('mousemove', this.boundMouseMove);
    
    // Prevent context menu on canvas
    this.canvas.addEventListener('contextmenu', this.boundContextMenu);
    
    console.log('Desktop navigation controls enabled');
  }

  private removeDesktopControls(): void {
    document.removeEventListener('keydown', this.boundKeyDown);
    document.removeEventListener('keyup', this.boundKeyUp);
    this.canvas.removeEventListener('click', this.boundCanvasClick);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
    document.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
    
    // Exit pointer lock if active
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock();
    }
  }

  private setupTeleportControls(): void {
    this.canvas.addEventListener('click', this.boundTeleportClick);
    this.canvas.addEventListener('mousemove', this.boundTeleportMouseMove);
    
    // Show teleport marker
    if (this.teleportMarker) {
      this.teleportMarker.visible = true;
    }
    
    console.log('Teleport controls enabled');
  }
  
  private createTeleportMarker(): void {
    // Create teleport target marker
    const markerGeometry = new THREE.RingGeometry(0.8, 1.2, 16);
    const markerMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    
    this.teleportMarker = new THREE.Mesh(markerGeometry, markerMaterial);
    this.teleportMarker.rotation.x = -Math.PI / 2; // Lay flat on ground
    this.teleportMarker.visible = false;
    this.teleportMarker.name = 'teleport-marker';
    
    // Add pulsing animation effect
    this.teleportMarker.userData = {
      originalScale: 1,
      pulseSpeed: 3
    };
    
    this.scene.add(this.teleportMarker);
  }
  
  private onTeleportMouseMove(event: MouseEvent): void {
    if (this.navigationState.mode !== 'teleport' || !this.teleportMarker) return;
    
    // Get mouse coordinates in normalized device coordinates
    const rect = this.canvas.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // Cast ray from camera through mouse position using separate raycaster
    this.teleportRaycaster.setFromCamera(mouse, this.camera);
    
    // Only intersect with floor/ground objects, exclude hotspots
    const floorObjects = this.scene.children.filter(child => 
      child.name.includes('floor') || 
      child.name.includes('ground') || 
      child.name.includes('room-geometry') ||
      (child.type === 'Group' && !child.name.includes('hotspot'))
    );
    
    const intersects = this.teleportRaycaster.intersectObjects(floorObjects, true);
    
    if (intersects.length > 0) {
      const targetPosition = intersects[0].point.clone();
      targetPosition.y += 0.01; // Slightly above ground to prevent z-fighting
      
      // Check if position is valid for teleportation
      if (this.canMoveTo(new THREE.Vector3(targetPosition.x, this.playerHeight, targetPosition.z))) {
        this.teleportMarker.position.copy(targetPosition);
        this.teleportMarker.visible = true;
        this.canvas.style.cursor = 'pointer';
      } else {
        this.teleportMarker.visible = false;
        this.canvas.style.cursor = 'not-allowed';
      }
    } else {
      this.teleportMarker.visible = false;
      this.canvas.style.cursor = 'default';
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.navigationState.mode !== 'free') return;
    
    this.keys[event.code.toLowerCase()] = true;
    
    // E tuşu ile hotspot aktivasyonu
    if (event.code.toLowerCase() === 'keye') {
      this.onEKeyPressed?.();
      event.preventDefault();
      return;
    }
    
    // Prevent default behavior for movement keys
    if (['keyw', 'keya', 'keys', 'keyd', 'space', 'shiftleft'].includes(event.code.toLowerCase())) {
      event.preventDefault();
    }
  }

  private onKeyUp(event: KeyboardEvent): void {
    if (this.navigationState.mode !== 'free') return;
    
    this.keys[event.code.toLowerCase()] = false;
  }

  private onCanvasClick(): void {
    if (this.navigationState.mode !== 'free') return;
    
    // Request pointer lock for mouse look
    this.canvas.requestPointerLock();
  }

  private onPointerLockChange(): void {
    this.mouseState.isLocked = document.pointerLockElement === this.canvas;
    
    if (this.mouseState.isLocked) {
      console.log('Mouse locked - use WASD to move, mouse to look around');
    } else {
      console.log('Mouse unlocked - click canvas to enable mouse look');
    }
  }

  private onMouseMove(event: MouseEvent): void {
    if (!this.mouseState.isLocked || this.navigationState.mode !== 'free') return;
    
    const movementX = event.movementX || 0;
    const movementY = event.movementY || 0;
    
    // Update camera rotation based on mouse movement
    this.navigationState.rotation.y -= movementX * this.mouseState.sensitivity;
    this.navigationState.rotation.x -= movementY * this.mouseState.sensitivity;
    
    // Clamp vertical rotation to prevent over-rotation
    this.navigationState.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.navigationState.rotation.x));
    
    // Apply rotation to camera
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.navigationState.rotation.y;
    this.camera.rotation.x = this.navigationState.rotation.x;
  }

  private onTeleportClick(event: MouseEvent): void {
    if (this.navigationState.mode !== 'teleport' || this.isAnimatingTeleport) return;
    
    // Only teleport if marker is visible (valid position)
    if (this.teleportMarker && this.teleportMarker.visible) {
      const targetPosition = this.teleportMarker.position.clone();
      targetPosition.y = this.playerHeight;
      this.startTeleportAnimation(targetPosition);
    }
  }
  
  private startTeleportAnimation(targetPosition: THREE.Vector3): void {
    if (this.isAnimatingTeleport) return;
    
    this.isAnimatingTeleport = true;
    this.teleportAnimation.startPosition.copy(this.camera.position);
    this.teleportAnimation.targetPosition.copy(targetPosition);
    this.teleportAnimation.startTime = performance.now();
    
    // Hide teleport marker during animation
    if (this.teleportMarker) {
      this.teleportMarker.visible = false;
    }
    
    console.log(`Starting teleport animation to: ${targetPosition.x.toFixed(2)}, ${targetPosition.y.toFixed(2)}, ${targetPosition.z.toFixed(2)}`);
  }
  
  private updateTeleportAnimation(): void {
    if (!this.isAnimatingTeleport) return;
    
    const currentTime = performance.now();
    const elapsed = (currentTime - this.teleportAnimation.startTime) / 1000; // Convert to seconds
    const progress = Math.min(elapsed / this.teleportAnimation.duration, 1);
    
    // Use easing function for smooth animation (ease-in-out)
    const easedProgress = progress < 0.5 
      ? 2 * progress * progress 
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    
    // Interpolate position
    const currentPosition = new THREE.Vector3().lerpVectors(
      this.teleportAnimation.startPosition,
      this.teleportAnimation.targetPosition,
      easedProgress
    );
    
    this.camera.position.copy(currentPosition);
    
    // Animation complete
    if (progress >= 1) {
      this.isAnimatingTeleport = false;
      this.velocity.set(0, 0, 0); // Reset velocity after teleport
      this.updateNavigationState();
      console.log('Teleport animation completed');
    }
  }

  // Update method to be called in animation loop
  update(deltaTime: number): void {
    if (!this.navigationState.canMove) return;
    
    // Handle teleport animation
    if (this.isAnimatingTeleport) {
      this.updateTeleportAnimation();
      return; // Skip normal movement during teleport
    }
    
    // Update teleport marker animation
    this.updateTeleportMarker(deltaTime);
    
    // Handle normal movement
    if (this.navigationState.mode === 'free') {
      if (this.navigationState.isMobile) {
        this.updateMobileMovement(deltaTime);
      } else {
        this.updateMovement(deltaTime);
      }
      this.applyCollisionDetection();
      this.applyMovementConstraints();
      this.updateNavigationState();
    }
  }
  
  private updateTeleportMarker(deltaTime: number): void {
    if (!this.teleportMarker || !this.teleportMarker.visible) return;
    
    // Pulsing animation
    const time = performance.now() * 0.001; // Convert to seconds
    const pulseScale = 1 + Math.sin(time * this.teleportMarker.userData.pulseSpeed) * 0.1;
    this.teleportMarker.scale.setScalar(pulseScale);
    
    // Rotate marker slowly
    this.teleportMarker.rotation.z += deltaTime * 0.5;
  }
  
  private updateMobileMovement(deltaTime: number): void {
    // Apply friction to mobile movement
    if (this.velocity.length() > 0.01) {
      const frictionForce = this.velocity.clone().multiplyScalar(-this.friction * deltaTime);
      this.velocity.add(frictionForce);
      
      // Apply velocity to camera position
      const movement = this.velocity.clone().multiplyScalar(deltaTime);
      this.camera.position.add(movement);
    } else {
      this.velocity.set(0, 0, 0);
    }
  }

  private updateMovement(deltaTime: number): void {
    // Reset direction
    this.direction.set(0, 0, 0);
    
    // Calculate movement direction based on pressed keys
    if (this.keys['keyw']) this.direction.z -= 1; // Forward
    if (this.keys['keys']) this.direction.z += 1; // Backward
    if (this.keys['keya']) this.direction.x -= 1; // Left
    if (this.keys['keyd']) this.direction.x += 1; // Right
    if (this.keys['space']) this.direction.y += 1; // Up
    if (this.keys['shiftleft']) this.direction.y -= 1; // Down
    
    // Normalize direction to prevent faster diagonal movement
    if (this.direction.length() > 0) {
      this.direction.normalize();
      
      // Transform direction relative to camera orientation
      const cameraDirection = new THREE.Vector3();
      this.camera.getWorldDirection(cameraDirection);
      
      // Create rotation matrix from camera's Y rotation only (ignore X rotation for movement)
      const rotationMatrix = new THREE.Matrix4();
      rotationMatrix.makeRotationY(this.navigationState.rotation.y);
      
      // Apply rotation to movement direction
      this.direction.applyMatrix4(rotationMatrix);
      
      // Apply acceleration
      const targetVelocity = this.direction.clone().multiplyScalar(this.movementSpeed);
      const velocityDiff = targetVelocity.sub(this.velocity);
      const accelerationForce = velocityDiff.multiplyScalar(this.acceleration * deltaTime);
      
      this.velocity.add(accelerationForce);
      
      // Clamp velocity to max speed
      if (this.velocity.length() > this.maxSpeed) {
        this.velocity.normalize().multiplyScalar(this.maxSpeed);
      }
    } else {
      // Apply friction when no input
      const frictionForce = this.velocity.clone().multiplyScalar(-this.friction * deltaTime);
      this.velocity.add(frictionForce);
      
      // Stop very small velocities to prevent jitter
      if (this.velocity.length() < 0.01) {
        this.velocity.set(0, 0, 0);
      }
    }
    
    // Apply velocity to camera position
    const movement = this.velocity.clone().multiplyScalar(deltaTime);
    this.camera.position.add(movement);
  }

  private applyCollisionDetection(): void {
    // Cast rays in movement direction to detect collisions
    const directions = [
      new THREE.Vector3(1, 0, 0),   // Right
      new THREE.Vector3(-1, 0, 0),  // Left
      new THREE.Vector3(0, 0, 1),   // Forward
      new THREE.Vector3(0, 0, -1),  // Backward
    ];
    
    for (const dir of directions) {
      this.raycaster.set(this.camera.position, dir);
      const intersects = this.raycaster.intersectObjects(this.scene.children, true);
      
      if (intersects.length > 0 && intersects[0].distance < this.collisionDistance) {
        // Stop movement in collision direction
        const collisionNormal = intersects[0].face?.normal.clone();
        if (collisionNormal) {
          // Transform normal to world space
          collisionNormal.transformDirection(intersects[0].object.matrixWorld);
          
          // Remove velocity component in collision direction
          const velocityDot = this.velocity.dot(collisionNormal);
          if (velocityDot < 0) {
            const reflection = collisionNormal.multiplyScalar(velocityDot);
            this.velocity.sub(reflection);
          }
        }
      }
    }
  }

  private applyMovementConstraints(): void {
    // Apply movement bounds
    this.camera.position.x = Math.max(this.movementBounds.minX, 
      Math.min(this.movementBounds.maxX, this.camera.position.x));
    this.camera.position.y = Math.max(this.movementBounds.minY, 
      Math.min(this.movementBounds.maxY, this.camera.position.y));
    this.camera.position.z = Math.max(this.movementBounds.minZ, 
      Math.min(this.movementBounds.maxZ, this.camera.position.z));
  }

  private updateNavigationState(): void {
    this.navigationState.position.copy(this.camera.position);
  }

  // Interface implementation methods
  getCurrentPosition(): THREE.Vector3 {
    return this.camera.position.clone();
  }

  getCurrentRotation(): THREE.Vector3 {
    return this.navigationState.rotation.clone();
  }

  teleportTo(position: THREE.Vector3): void {
    // Validate position is within bounds
    const clampedPosition = position.clone();
    clampedPosition.x = Math.max(this.movementBounds.minX, 
      Math.min(this.movementBounds.maxX, clampedPosition.x));
    clampedPosition.y = Math.max(this.movementBounds.minY, 
      Math.min(this.movementBounds.maxY, clampedPosition.y));
    clampedPosition.z = Math.max(this.movementBounds.minZ, 
      Math.min(this.movementBounds.maxZ, clampedPosition.z));
    
    // Check if position is valid (no collision)
    if (this.canMoveTo(clampedPosition)) {
      if (this.navigationState.mode === 'teleport') {
        // Use smooth animation for teleport mode
        this.startTeleportAnimation(clampedPosition);
      } else {
        // Instant teleport for other modes
        this.camera.position.copy(clampedPosition);
        this.velocity.set(0, 0, 0);
        this.updateNavigationState();
        console.log(`Teleported to: ${clampedPosition.x.toFixed(2)}, ${clampedPosition.y.toFixed(2)}, ${clampedPosition.z.toFixed(2)}`);
      }
    } else {
      console.warn('Cannot teleport to position - collision detected');
    }
  }

  setPosition(position: THREE.Vector3): void {
    this.camera.position.copy(position);
    this.velocity.set(0, 0, 0);
    this.updateNavigationState();
  }

  setRotation(rotation: THREE.Vector3): void {
    this.navigationState.rotation.copy(rotation);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = rotation.y;
    this.camera.rotation.x = rotation.x;
    this.camera.rotation.z = rotation.z;
  }

  canMoveTo(position: THREE.Vector3): boolean {
    // Check bounds
    if (position.x < this.movementBounds.minX || position.x > this.movementBounds.maxX ||
        position.y < this.movementBounds.minY || position.y > this.movementBounds.maxY ||
        position.z < this.movementBounds.minZ || position.z > this.movementBounds.maxZ) {
      return false;
    }
    
    // Check collision at target position
    this.raycaster.set(position, new THREE.Vector3(0, -1, 0));
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    
    // Must have ground beneath
    return intersects.length > 0;
  }

  // Utility methods
  setMovementSpeed(speed: number): void {
    this.movementSpeed = Math.max(0.1, Math.min(20, speed));
  }

  setMouseSensitivity(sensitivity: number): void {
    this.mouseState.sensitivity = Math.max(0.0001, Math.min(0.01, sensitivity));
  }

  setMovementBounds(bounds: typeof this.movementBounds): void {
    this.movementBounds = { ...bounds };
  }

  getNavigationState(): NavigationState {
    return { ...this.navigationState };
  }

  // Set E key callback for hotspot activation
  setOnEKeyPressed(callback: () => void): void {
    this.onEKeyPressed = callback;
  }

  // Cleanup method
  dispose(): void {
    this.removeDesktopControls();
    
    // Clear teleport event listeners
    this.canvas.removeEventListener('click', this.boundTeleportClick);
    this.canvas.removeEventListener('mousemove', this.boundTeleportMouseMove);
    
    // Dispose teleport marker
    if (this.teleportMarker) {
      this.scene.remove(this.teleportMarker);
      if (this.teleportMarker.geometry) this.teleportMarker.geometry.dispose();
      if (this.teleportMarker.material) {
        if (Array.isArray(this.teleportMarker.material)) {
          this.teleportMarker.material.forEach(material => material.dispose());
        } else {
          this.teleportMarker.material.dispose();
        }
      }
      this.teleportMarker = null;
    }
    
    // Reset cursor
    this.canvas.style.cursor = 'default';
    
    console.log('NavigationController disposed');
  }
}