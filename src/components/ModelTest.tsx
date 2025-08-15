import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ModelLoader } from '../services/ModelLoader';

export const ModelTest: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const modelLoaderRef = useRef<ModelLoader>();
  const [status, setStatus] = useState<string>('Initializing...');

  useEffect(() => {
    if (!mountRef.current) return;

    // Setup basic Three.js scene for testing
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    
    renderer.setSize(400, 300);
    renderer.setClearColor(0x222222);
    mountRef.current.appendChild(renderer.domElement);

    // Add basic lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Position camera
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0, 0);

    // Store references
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    // Initialize model loader
    const modelLoader = new ModelLoader();
    modelLoaderRef.current = modelLoader;

    // Test model loading with a simple cube (fallback will be used)
    setStatus('Testing model loading...');
    
    modelLoader.loadModel('/models/test/nonexistent.glb', {
      position: new THREE.Vector3(0, 0, 0),
      scale: new THREE.Vector3(1, 1, 1)
    })
    .then((loadedModel) => {
      scene.add(loadedModel.scene);
      setStatus('Model loaded successfully (fallback cube)');
      
      // Start render loop
      const animate = () => {
        requestAnimationFrame(animate);
        
        // Rotate the model
        loadedModel.scene.rotation.y += 0.01;
        
        renderer.render(scene, camera);
      };
      animate();
    })
    .catch((error) => {
      setStatus(`Model loading failed: ${error.message}`);
    });

    // Cleanup
    return () => {
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      modelLoader.disposeAll();
    };
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h3>Model Loader Test</h3>
      <p>Status: {status}</p>
      <div 
        ref={mountRef} 
        style={{ 
          border: '1px solid #ccc', 
          width: '400px', 
          height: '300px',
          margin: '10px 0'
        }} 
      />
      <p style={{ fontSize: '12px', color: '#666' }}>
        This test attempts to load a non-existent model to verify the fallback system works.
        You should see a red wireframe cube rotating.
      </p>
    </div>
  );
};