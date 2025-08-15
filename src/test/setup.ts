// Test setup file for vitest
import { vi } from 'vitest';

// Mock Three.js Vector3 for tests
vi.mock('three', () => ({
  Vector3: class Vector3 {
    x: number;
    y: number;
    z: number;
    
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
  }
}));