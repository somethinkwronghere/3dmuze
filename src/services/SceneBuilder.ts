import * as THREE from 'three';
import type { Scene } from '../types';

export class SceneBuilder {

  /**
   * Creates a basic entrance hall scene with placeholder geometry
   */
  static createEntranceHall(): Scene {
    return {
      id: 'entrance-hall',
      name: {
        tr: 'Giriş Holü',
        en: 'Entrance Hall'
      },
      modelUrl: '', // We'll create geometry procedurally for now
      lightingConfig: {
        ambientLight: {
          color: '#404040',
          intensity: 0.6
        },
        directionalLight: {
          color: '#ffffff',
          intensity: 1.2,
          position: new THREE.Vector3(10, 15, 5),
          castShadow: true
        }
      },
      artifacts: [
        {
          id: 'artifact-001',
          name: {
            tr: 'Antik Vazo',
            en: 'Ancient Vase'
          },
          period: 'Klasik Dönem',
          dateRange: 'M.Ö. 5. yüzyıl',
          foundLocation: 'Efes Antik Kenti',
          materials: ['Seramik', 'Kil'],
          shortDescription: {
            tr: 'Klasik dönemden kalma güzel işçilikli antik vazo',
            en: 'Beautifully crafted ancient vase from the Classical period'
          },
          longDescription: {
            tr: 'Bu vazo, Klasik Yunan döneminin karakteristik özelliklerini taşıyan nadir eserlerden biridir. Kırmızı figür tekniği ile süslenmiş olup, mitolojik sahneler içermektedir.',
            en: 'This vase is one of the rare artifacts bearing the characteristic features of the Classical Greek period. It is decorated with red-figure technique and contains mythological scenes.'
          },
          images: [
            {
              url: '/images/artifacts/artifact-001-main.jpg',
              alt: { tr: 'Antik vazonun ana görünümü', en: 'Main view of the ancient vase' },
              caption: { tr: 'Vazonun ön yüzü', en: 'Front view of the vase' },
              type: 'image'
            }
          ],
          modelUrl: '/models/artifacts/artifact-001.glb',
          dimensions: {
            width: 25.5,
            height: 35.2,
            depth: 25.5,
            weight: 2.1
          },
          position: {
            room: 'entrance-hall',
            coordinates: new THREE.Vector3(-3, 0, 0),
            rotation: new THREE.Vector3(0, 0, 0),
            scale: new THREE.Vector3(0.05, 0.05, 0.05) // Küçült
          },
          tags: ['seramik', 'klasik', 'yunan', 'mitoloji'],
          hotspotConfig: {
            position: new THREE.Vector3(-3, 2.5, 0),
            scale: 1,
            visible: true,
            interactionRadius: 3
          }
        },
        {
          id: 'artifact-002',
          name: {
            tr: 'Roma Heykeli',
            en: 'Roman Sculpture'
          },
          period: 'Roma Dönemi',
          dateRange: 'M.S. 2. yüzyıl',
          foundLocation: 'Perge Antik Kenti',
          materials: ['Mermer'],
          shortDescription: {
            tr: 'Roma döneminden kalma mermer heykel',
            en: 'Marble sculpture from the Roman period'
          },
          longDescription: {
            tr: 'Bu heykel, Roma İmparatorluğu döneminin sanat anlayışını yansıtan önemli eserlerden biridir. Beyaz mermerden yontulmuş olup, dönemin portrecilik sanatının en güzel örneklerindendir.',
            en: 'This sculpture is one of the important works reflecting the artistic understanding of the Roman Empire period. Carved from white marble, it is one of the finest examples of portraiture art of the period.'
          },
          images: [
            {
              url: '/images/artifacts/artifact-002-main.jpg',
              alt: { tr: 'Roma heykelinin ana görünümü', en: 'Main view of the Roman sculpture' },
              type: 'image'
            }
          ],
          modelUrl: '/models/artifacts/artifact-002.glb',
          dimensions: {
            width: 1,
            height: 1,
            depth: 1
          },
          position: {
            room: 'entrance-hall',
            coordinates: new THREE.Vector3(3, 0, 0),
            rotation: new THREE.Vector3(0, Math.PI / 4, 0),
            scale: new THREE.Vector3(1.2, 1.2, 1.2)
          },
          tags: ['test'],
          hotspotConfig: {
            position: new THREE.Vector3(3, 2.5, 0), // Daha yüksek - artifact'ın üstünde
            scale: 1,
            visible: true,
            interactionRadius: 3
          }
        }
      ],
      navigationPoints: [
        {
          id: 'entrance-spawn',
          position: new THREE.Vector3(0, 1.6, 6), // Daha yakın başlangıç pozisyonu
          lookAt: new THREE.Vector3(0, 1.5, 0), // Artifact seviyesine bak
          name: {
            tr: 'Giriş Noktası',
            en: 'Entrance Point'
          },
          accessible: true
        }
      ]
    };
  }

  /**
   * Creates basic room geometry (floor, walls, ceiling)
   */
  static createRoomGeometry(width: number = 20, height: number = 6, depth: number = 15): THREE.Group {
    const roomGroup = new THREE.Group();
    roomGroup.name = 'room-geometry';

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(width, depth);
    const floorMaterial = new THREE.MeshLambertMaterial({
      color: 0x8B7355,
      side: THREE.DoubleSide
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    floor.name = 'floor';
    roomGroup.add(floor);

    // Ceiling
    const ceilingGeometry = new THREE.PlaneGeometry(width, depth);
    const ceilingMaterial = new THREE.MeshLambertMaterial({
      color: 0xF5F5F5,
      side: THREE.DoubleSide
    });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = height;
    ceiling.name = 'ceiling';
    roomGroup.add(ceiling);

    // Walls
    const wallMaterial = new THREE.MeshLambertMaterial({
      color: 0xE6E6E6,
      side: THREE.DoubleSide
    });

    // Back wall
    const backWallGeometry = new THREE.PlaneGeometry(width, height);
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.set(0, height / 2, -depth / 2);
    backWall.name = 'back-wall';
    roomGroup.add(backWall);

    // Front wall (with opening for entrance)
    const frontWallGeometry = new THREE.PlaneGeometry(width, height);
    const frontWall = new THREE.Mesh(frontWallGeometry, wallMaterial);
    frontWall.position.set(0, height / 2, depth / 2);
    frontWall.rotation.y = Math.PI;
    frontWall.name = 'front-wall';
    roomGroup.add(frontWall);

    // Left wall
    const leftWallGeometry = new THREE.PlaneGeometry(depth, height);
    const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    leftWall.position.set(-width / 2, height / 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.name = 'left-wall';
    roomGroup.add(leftWall);

    // Right wall
    const rightWallGeometry = new THREE.PlaneGeometry(depth, height);
    const rightWall = new THREE.Mesh(rightWallGeometry, wallMaterial);
    rightWall.position.set(width / 2, height / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.name = 'right-wall';
    roomGroup.add(rightWall);

    return roomGroup;
  }

  /**
   * Creates placeholder pedestals for artifacts
   */
  static createPedestal(position: THREE.Vector3, height: number = 1): THREE.Group {
    const pedestalGroup = new THREE.Group();

    // Base
    const baseGeometry = new THREE.CylinderGeometry(0.8, 1, 0.2, 8);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.1;
    base.castShadow = true;
    base.receiveShadow = true;

    // Column
    const columnGeometry = new THREE.CylinderGeometry(0.6, 0.6, height - 0.4, 8);
    const columnMaterial = new THREE.MeshLambertMaterial({ color: 0xD2B48C });
    const column = new THREE.Mesh(columnGeometry, columnMaterial);
    column.position.y = height / 2;
    column.castShadow = true;
    column.receiveShadow = true;

    // Top
    const topGeometry = new THREE.CylinderGeometry(0.8, 0.6, 0.2, 8);
    const topMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
    const top = new THREE.Mesh(topGeometry, topMaterial);
    top.position.y = height - 0.1;
    top.castShadow = true;
    top.receiveShadow = true;

    pedestalGroup.add(base, column, top);
    pedestalGroup.position.copy(position);
    pedestalGroup.name = 'pedestal';

    return pedestalGroup;
  }

  /**
   * Creates simple placeholder artifacts (geometric shapes)
   */
  static createPlaceholderArtifact(type: 'vase' | 'statue' | 'tablet' = 'vase'): THREE.Group {
    const artifactGroup = new THREE.Group();

    switch (type) {
      case 'vase':
        const vaseGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.8, 12);
        const vaseMaterial = new THREE.MeshPhongMaterial({
          color: 0x8B4513,
          shininess: 30
        });
        const vase = new THREE.Mesh(vaseGeometry, vaseMaterial);
        vase.position.y = 0.4;
        vase.castShadow = true;
        artifactGroup.add(vase);
        break;

      case 'statue':
        const statueGeometry = new THREE.BoxGeometry(0.4, 1.2, 0.3);
        const statueMaterial = new THREE.MeshPhongMaterial({
          color: 0xF5F5DC,
          shininess: 10
        });
        const statue = new THREE.Mesh(statueGeometry, statueMaterial);
        statue.position.y = 0.6;
        statue.castShadow = true;
        artifactGroup.add(statue);
        break;

      case 'tablet':
        const tabletGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.1);
        const tabletMaterial = new THREE.MeshPhongMaterial({
          color: 0x696969,
          shininess: 5
        });
        const tablet = new THREE.Mesh(tabletGeometry, tabletMaterial);
        tablet.position.y = 0.4;
        tablet.rotation.x = -Math.PI / 8;
        tablet.castShadow = true;
        artifactGroup.add(tablet);
        break;
    }

    artifactGroup.name = `placeholder-${type}`;
    return artifactGroup;
  }
}