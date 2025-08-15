import React, { useRef, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';

function TestModel() {
  try {
    const { scene } = useGLTF('/models/artifacts/artifact-001.glb', true); // Force reload
    
    useEffect(() => {
      console.log('✅ Model loaded successfully:', scene);
      console.log('Model children:', scene.children);
    }, [scene]);

    return <primitive object={scene} scale={[0.1, 0.1, 0.1]} position={[0, 0, 0]} />;
  } catch (error) {
    console.error('❌ Model loading error:', error);
    return (
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="red" />
      </mesh>
    );
  }
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="yellow" />
    </mesh>
  );
}

export default function ModelDebugger() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#333' }}>
      <div style={{ 
        color: 'white', 
        position: 'absolute', 
        top: 10, 
        left: 10, 
        zIndex: 100,
        background: 'rgba(0,0,0,0.7)',
        padding: '10px',
        borderRadius: '5px'
      }}>
        <h2>🔧 3D Model Test - artifact-001.glb</h2>
        <p>Sarı küp = Yükleniyor | Kırmızı küp = Hata | Model = Başarılı</p>
        <p>Mouse ile döndür, scroll ile yakınlaş</p>
      </div>
      <Canvas camera={{ position: [3, 3, 3], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.3} />
        
        <Suspense fallback={<LoadingFallback />}>
          <TestModel />
        </Suspense>
        
        {/* Zemin */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#666" />
        </mesh>
        
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}