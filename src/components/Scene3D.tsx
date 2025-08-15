import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneManager } from '../services/SceneManager';
import { NavigationController } from '../services/NavigationController';
import { FPSCounter } from './FPSCounter';
import { NavigationModeToggle } from './NavigationModeToggle';
import { MobileControls } from './MobileControls';
import { HotspotIndicator } from './HotspotIndicator';
import { ArtifactInfoPanel } from './ArtifactInfoPanel';
import type { Artifact } from '../types';
import './Scene3D.css';

interface Scene3DProps {
  className?: string;
}

export const Scene3D: React.FC<Scene3DProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  const navigationControllerRef = useRef<NavigationController | null>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const clockRef = useRef<THREE.Clock>(new THREE.Clock());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [navigationMode, setNavigationMode] = useState<'free' | 'teleport'>('free');
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredHotspot, setHoveredHotspot] = useState<{
    hotspotId: string;
    artifactId: string;
  } | null>(null);
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<'tr' | 'en'>('tr');

  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      console.log('Initializing SceneManager...');

      // Initialize Scene Manager
      const sceneManager = new SceneManager(canvasRef.current);
      sceneManagerRef.current = sceneManager;

      console.log('SceneManager created');

      // Initialize Navigation Controller
      const navigationController = new NavigationController(
        sceneManager.getCamera(),
        sceneManager.getThreeScene(),
        canvasRef.current
      );
      navigationControllerRef.current = navigationController;

      // E tuşu ile hotspot aktivasyonu
      navigationController.setOnEKeyPressed(() => {
        console.log('🔑 E tuşuna basıldı');
        const hotspotSystem = sceneManager.getHotspotSystem();

        // Debug bilgileri
        const currentHovered = hotspotSystem.getCurrentHoveredHotspot();
        const visibleHotspots = hotspotSystem.getVisibleHotspots();
        const camera = sceneManager.getCamera();

        console.log(`👆 Şu anda hover edilen: ${currentHovered || 'yok'}`);
        console.log(`📍 Görünür hotspot sayısı: ${visibleHotspots.length}`);
        console.log(`📷 Kamera pozisyonu: (${camera.position.x.toFixed(1)}, ${camera.position.y.toFixed(1)}, ${camera.position.z.toFixed(1)})`);

        visibleHotspots.forEach(h => {
          const distance = camera.position.distanceTo(h.position);
          console.log(`  - ${h.id} mesafe: ${distance.toFixed(2)}m (${h.visible ? 'görünür' : 'gizli'})`);
        });

        const activated = hotspotSystem.activateHoveredHotspot();
        if (!activated) {
          console.log('❌ Aktive edilecek hotspot bulunamadı');
        }
      });

      // Detect if mobile and set initial state
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        ('ontouchstart' in window) ||
        (navigator.maxTouchPoints > 0);
      setIsMobile(isMobileDevice);

      console.log('NavigationController created');

      // Setup hotspot event handlers
      const hotspotSystem = sceneManager.getHotspotSystem();

      // E tuşu ile hotspot aktivasyonu için callback
      const activateHotspot = (hotspotId: string) => {
        const artifactId = hotspotSystem.getArtifactId(hotspotId);
        console.log(`🎯 E tuşu ile hotspot aktive edildi: ${hotspotId}, Artifact: ${artifactId}`);

        // Find the artifact from the current scene
        const currentScene = sceneManager.getCurrentScene();
        if (currentScene && artifactId) {
          const artifact = currentScene.artifacts.find(a => a.id === artifactId);
          if (artifact) {
            setSelectedArtifact(artifact);
            setIsPanelVisible(true);
            console.log(`📋 Eser bilgi paneli açılıyor: ${artifact.name[currentLanguage]}`);
          }
        }

        // Visual feedback - yeşil flash
        const flashOverlay = document.createElement('div');
        flashOverlay.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 255, 136, 0.15);
          pointer-events: none;
          z-index: 9999;
          animation: flash 0.4s ease-out;
        `;

        // Add flash animation
        const style = document.createElement('style');
        style.textContent = `
          @keyframes flash {
            0% { opacity: 0; }
            50% { opacity: 1; }
            100% { opacity: 0; }
          }
        `;
        document.head.appendChild(style);
        document.body.appendChild(flashOverlay);

        setTimeout(() => {
          document.body.removeChild(flashOverlay);
          document.head.removeChild(style);
        }, 400);
      };

      hotspotSystem.setOnHotspotClick(activateHotspot);

      hotspotSystem.setOnHotspotHover((hotspotId: string | null) => {
        if (hotspotId) {
          const artifactId = hotspotSystem.getArtifactId(hotspotId);
          console.log(`👆 Hotspot hovered: ${hotspotId}, Artifact: ${artifactId}`);
          if (artifactId) {
            setHoveredHotspot({ hotspotId, artifactId });
          }
        } else {
          console.log('👋 Hotspot hover ended');
          setHoveredHotspot(null);
        }
      });

      console.log('Hotspot system configured');

      // Animation loop
      const animate = () => {
        const deltaTime = clockRef.current.getDelta();

        // Update navigation
        navigationController.update(deltaTime);

        // Update scene manager (includes hotspot system)
        sceneManager.update();

        sceneManager.render();
        animationFrameRef.current = requestAnimationFrame(animate);
      };

      // Start animation immediately
      animate();

      // Load entrance hall scene
      sceneManager.loadScene('entrance-hall')
        .then(() => {
          console.log('Entrance hall scene loaded successfully');

          // Set camera position closer to artifacts to see hotspots
          const camera = sceneManager.getCamera();
          camera.position.set(0, 1.6, 5); // Daha yakın
          camera.lookAt(0, 1, 0); // Artifact seviyesine bak

          // Birkaç test hotspot ekle
          const hotspotSystem = sceneManager.getHotspotSystem();

          // Test hotspot 1 - Gerçek Artifact-001 (Antik Vazo)
          const testArtifact1 = {
            id: 'artifact-001',
            name: { tr: 'Antik Vazo', en: 'Ancient Vase' },
            period: 'Klasik Dönem',
            dateRange: 'M.Ö. 5. yüzyıl',
            foundLocation: 'Efes Antik Kenti',
            materials: ['Seramik', 'Kil'],
            shortDescription: { tr: 'Klasik dönemden kalma güzel işçilikli antik vazo', en: 'Beautifully crafted ancient vase from the Classical period' },
            longDescription: { tr: 'Bu vazo, Klasik Yunan döneminin karakteristik özelliklerini taşıyan nadir eserlerden biridir. Kırmızı figür tekniği ile süslenmiş olup, mitolojik sahneler içermektedir.', en: 'This vase is one of the rare artifacts bearing the characteristic features of the Classical Greek period. It is decorated with red-figure technique and contains mythological scenes.' },
            images: [
              {
                url: '/images/artifacts/artifact-001-main.jpg',
                alt: { tr: 'Antik vazonun ana görünümü', en: 'Main view of the ancient vase' },
                caption: { tr: 'Vazonun ön yüzü', en: 'Front view of the vase' },
                type: 'image'
              }
            ],
            modelUrl: '/models/artifacts/artifact-001.glb',
            dimensions: { width: 25.5, height: 35.2, depth: 25.5, weight: 2.1 },
            position: {
              room: 'test',
              coordinates: new THREE.Vector3(3, 1, 0),
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['seramik', 'klasik', 'yunan', 'mitoloji'],
            hotspotConfig: {
              position: new THREE.Vector3(3, 1, 0),
              scale: 1,
              visible: true,
              interactionRadius: 5
            }
          };

          // Test hotspot 2 - Solda
          const testArtifact2 = {
            id: 'test-hotspot-2',
            name: { tr: 'Test Eser 2', en: 'Test Artifact 2' },
            period: 'Test',
            dateRange: '2024',
            foundLocation: 'Test',
            materials: ['Test'],
            shortDescription: { tr: 'İkinci test eseri', en: 'Second test artifact' },
            longDescription: { tr: 'Bu ikinci test eseridir', en: 'This is the second test artifact' },
            images: [],
            dimensions: { width: 1, height: 1, depth: 1 },
            position: {
              room: 'test',
              coordinates: new THREE.Vector3(-3, 1, 0),
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['test'],
            hotspotConfig: {
              position: new THREE.Vector3(-3, 1, 0),
              scale: 1,
              visible: true,
              interactionRadius: 5
            }
          };

          // Test hotspot 3 - Önde
          const testArtifact3 = {
            id: 'test-hotspot-3',
            name: { tr: 'Test Eser 3', en: 'Test Artifact 3' },
            period: 'Test',
            dateRange: '2024',
            foundLocation: 'Test',
            materials: ['Test'],
            shortDescription: { tr: 'Üçüncü test eseri', en: 'Third test artifact' },
            longDescription: { tr: 'Bu üçüncü test eseridir', en: 'This is the third test artifact' },
            images: [],
            dimensions: { width: 1, height: 1, depth: 1 },
            position: {
              room: 'test',
              coordinates: new THREE.Vector3(0, 1, -3),
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['test'],
            hotspotConfig: {
              position: new THREE.Vector3(0, 1, -3),
              scale: 1,
              visible: true,
              interactionRadius: 5
            }
          };

          hotspotSystem.createHotspot(testArtifact1);
          hotspotSystem.createHotspot(testArtifact2);
          hotspotSystem.createHotspot(testArtifact3);
          console.log('🧪 3 test hotspot oluşturuldu: sağ (3,1,0), sol (-3,1,0), ön (0,1,-3)');

          setIsLoading(false);
        })
        .catch((err) => {
          console.error('Failed to load entrance hall:', err);
          // Don't show error, just continue with test cube
          setIsLoading(false);
        });

      console.log('Setup complete');

      // Cleanup
      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        if (navigationControllerRef.current) {
          navigationControllerRef.current.dispose();
        }
        if (sceneManagerRef.current) {
          sceneManagerRef.current.dispose();
        }
      };

    } catch (err) {
      console.error('Failed to initialize SceneManager:', err);
      setError(`Failed to initialize 3D scene: ${err}`);
      setIsLoading(false);
    }
  }, []);

  const handleNavigationModeChange = (mode: 'free' | 'teleport') => {
    if (navigationControllerRef.current) {
      if (mode === 'free') {
        navigationControllerRef.current.enableFreeMovement();
      } else {
        navigationControllerRef.current.enableTeleportMode();
      }
      setNavigationMode(mode);
      console.log(`Navigation mode changed to: ${mode}`);
    }
  };

  // Mobile control handlers
  const handleMobileMove = (x: number, y: number) => {
    if (navigationControllerRef.current) {
      navigationControllerRef.current.setMobileMovement(x, y);
    }
  };

  const handleMobileMoveEnd = () => {
    if (navigationControllerRef.current) {
      navigationControllerRef.current.stopMobileMovement();
    }
  };

  const handleMobileLook = (deltaX: number, deltaY: number) => {
    if (navigationControllerRef.current) {
      navigationControllerRef.current.setMobileLook(deltaX, deltaY);
    }
  };

  const handleMobileTeleportToggle = () => {
    const newMode = navigationMode === 'free' ? 'teleport' : 'free';
    handleNavigationModeChange(newMode);
  };

  const handleClosePanel = () => {
    setIsPanelVisible(false);
    setSelectedArtifact(null);
    console.log('📋 Artifact info panel closed');
  };

  if (error) {
    return (
      <div className={`scene-3d-error ${className}`}>
        <div className="error-message">
          <h3>3D Scene Error</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`scene-3d-container ${className}`}>
      <FPSCounter />

      {/* Crosshair */}
      <div className="crosshair"></div>

      {/* Test Button for Media System */}
      <button
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          padding: '10px 15px',
          background: '#00ff88',
          color: '#000',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          zIndex: 1000,
          fontWeight: 'bold'
        }}
        onClick={() => {
          // Test artifact with media
          const testArtifact = {
            id: 'test-artifact',
            name: { tr: 'Test Eseri', en: 'Test Artifact' },
            period: 'Test Dönemi',
            dateRange: '2024',
            foundLocation: 'Test Lokasyonu',
            materials: ['Test Malzeme'],
            shortDescription: {
              tr: 'Bu bir test eseridir.',
              en: 'This is a test artifact.'
            },
            longDescription: {
              tr: 'Bu test eseri medya sistemini test etmek için oluşturulmuştur. Görsel, video ve ses özelliklerini test edebilirsiniz.',
              en: 'This test artifact was created to test the media system. You can test image, video and audio features.'
            },
            images: [
              {
                url: 'https://picsum.photos/400/300?random=1',
                alt: { tr: 'Test Görseli 1', en: 'Test Image 1' },
                caption: { tr: 'İlk test görseli', en: 'First test image' },
                type: 'image' as const
              },
              {
                url: 'https://picsum.photos/400/300?random=2',
                alt: { tr: 'Test Görseli 2', en: 'Test Image 2' },
                caption: { tr: 'İkinci test görseli', en: 'Second test image' },
                type: 'image' as const
              }
            ],
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            audioNarrationUrl: {
              tr: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
              en: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'
            },
            modelUrl: '',
            dimensions: { width: 10, height: 15, depth: 5 },
            position: {
              room: 'test',
              coordinates: { x: 0, y: 0, z: 0 },
              rotation: { x: 0, y: 0, z: 0 },
              scale: { x: 1, y: 1, z: 1 }
            },
            tags: ['test', 'medya'],
            hotspotConfig: {
              position: { x: 0, y: 0, z: 0 },
              scale: 1,
              visible: true,
              interactionRadius: 5
            }
          };
          setSelectedArtifact(testArtifact);
          setIsPanelVisible(true);
        }}
      >
        Test Medya
      </button>

      {/* Navigation Controls */}
      {!isMobile && (
        <div className="navigation-info">
          <NavigationModeToggle
            currentMode={navigationMode}
            onModeChange={handleNavigationModeChange}
            disabled={isLoading}
          />

          {/* Language Toggle */}
          <div className="language-toggle">
            <button
              className={`lang-button ${currentLanguage === 'tr' ? 'active' : ''}`}
              onClick={() => setCurrentLanguage('tr')}
            >
              TR
            </button>
            <button
              className={`lang-button ${currentLanguage === 'en' ? 'active' : ''}`}
              onClick={() => setCurrentLanguage('en')}
            >
              EN
            </button>
          </div>
        </div>
      )}

      {/* Mobile Controls */}
      {isMobile && (
        <MobileControls
          onMove={handleMobileMove}
          onMoveEnd={handleMobileMoveEnd}
          onLook={handleMobileLook}
          onTeleportToggle={handleMobileTeleportToggle}
          isTeleportMode={navigationMode === 'teleport'}
          disabled={isLoading}
        />
      )}

      {/* Hotspot Indicator */}
      <HotspotIndicator
        isVisible={!!hoveredHotspot}
        hotspotId={hoveredHotspot?.hotspotId || null}
        artifactId={hoveredHotspot?.artifactId || null}
      />

      {/* Artifact Info Panel */}
      <ArtifactInfoPanel
        artifact={selectedArtifact}
        isVisible={isPanelVisible}
        onClose={handleClosePanel}
        language={currentLanguage}
      />

      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Loading 3D Scene...</p>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="scene-3d-canvas"
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          outline: 'none'
        }}
      />
    </div>
  );
};