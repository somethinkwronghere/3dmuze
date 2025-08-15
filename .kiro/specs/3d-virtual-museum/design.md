# 3D Sanal Müze Tasarım Dokümanı

## Genel Bakış

3D Sanal Müze, web tarayıcılarında çalışan, WebGL/WebGPU tabanlı interaktif bir müze deneyimi sunar. Sistem, Blender'dan dışa aktarılan .glb formatındaki 3D modelleri kullanarak ziyaretçilere serbest gezinti imkanı sağlar. Proje, performans optimizasyonu, erişilebilirlik ve çok dilli destek odaklı modern web teknolojileri kullanır.

## Mimari

### Üst Düzey Mimari

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Web Browser   │    │   Content CDN    │    │  Analytics API  │
│                 │    │                  │    │                 │
│  ┌───────────┐  │    │  ┌─────────────┐ │    │  ┌───────────┐  │
│  │    UI     │  │    │  │ 3D Models   │ │    │  │ Tracking  │  │
│  │ Framework │  │◄───┤  │ (.glb)      │ │    │  │ Service   │  │
│  └───────────┘  │    │  └─────────────┘ │    │  └───────────┘  │
│                 │    │                  │    │                 │
│  ┌───────────┐  │    │  ┌─────────────┐ │    └─────────────────┘
│  │3D Engine  │  │    │  │   Media     │ │
│  │(Three.js) │  │◄───┤  │ (Images,    │ │
│  └───────────┘  │    │  │ Audio, etc) │ │
│                 │    │  └─────────────┘ │
│  ┌───────────┐  │    │                  │
│  │Navigation │  │    │  ┌─────────────┐ │
│  │ System    │  │◄───┤  │   Content   │ │
│  └───────────┘  │    │  │    JSON     │ │
│                 │    │  └─────────────┘ │
└─────────────────┘    └──────────────────┘
```

### Teknoloji Yığını

- **3D Rendering**: Three.js (WebGL/WebGPU desteği)
- **UI Framework**: React/Vue.js (component-based UI)
- **State Management**: Zustand/Pinia (lightweight state management)
- **Routing**: React Router/Vue Router (scene navigation)
- **Build Tool**: Vite (fast development and optimized builds)
- **3D Model Loading**: Three.js GLTFLoader + Draco decoder
- **Texture Compression**: KTX2/Basis Universal
- **Audio**: Web Audio API
- **Internationalization**: i18next/Vue I18n
- **Analytics**: Custom lightweight tracking
- **Caching**: Service Worker API

## Bileşenler ve Arayüzler

### Ana Bileşenler

#### 1. Scene Manager (Sahne Yöneticisi)
```typescript
interface SceneManager {
  loadScene(sceneId: string): Promise<void>
  unloadScene(sceneId: string): void
  getCurrentScene(): Scene
  preloadScene(sceneId: string): Promise<void>
}
```

**Sorumluluklar:**
- 3D sahnelerin yüklenmesi ve boşaltılması
- Sahne geçişlerinin yönetimi
- Lazy loading implementasyonu
- Memory management

#### 2. Navigation Controller (Gezinti Kontrolcüsü)
```typescript
interface NavigationController {
  enableFreeMovement(): void
  enableTeleportMode(): void
  setMobileControls(): void
  getCurrentPosition(): Vector3
  teleportTo(position: Vector3): void
}
```

**Sorumluluklar:**
- WASD + mouse kontrolü (masaüstü)
- Touch + virtual joystick (mobil)
- Teleport sistemi
- Collision detection
- Camera constraints

#### 3. Hotspot System (Etkileşim Noktaları)
```typescript
interface HotspotSystem {
  createHotspot(artifact: Artifact): Hotspot
  showHotspotInfo(hotspotId: string): void
  hideHotspotInfo(): void
  getVisibleHotspots(): Hotspot[]
}
```

**Sorumluluklar:**
- Hotspot görsellerinin yönetimi
- Mesafe bazlı görünürlük
- Tıklama/dokunma algılama
- Bilgi paneli tetikleme

#### 4. Content Manager (İçerik Yöneticisi)
```typescript
interface ContentManager {
  loadArtifacts(): Promise<Artifact[]>
  getArtifact(id: string): Artifact
  getLocalizedContent(key: string, locale: string): string
  updateContent(): Promise<void>
}
```

**Sorumluluklar:**
- JSON içerik yükleme
- Çok dilli içerik yönetimi
- Runtime içerik güncellemeleri
- Content validation

#### 5. Tour Guide (Tur Rehberi)
```typescript
interface TourGuide {
  startGuidedTour(): void
  startQuickTour(): void
  nextStop(): void
  pauseTour(): void
  exitTour(): void
  getCurrentStop(): TourStop
}
```

**Sorumluluklar:**
- Önceden tanımlı tur rotaları
- Otomatik navigasyon
- Audio narration kontrolü
- Tur durumu yönetimi

#### 6. Performance Monitor (Performans İzleyici)
```typescript
interface PerformanceMonitor {
  getCurrentFPS(): number
  getMemoryUsage(): MemoryInfo
  adjustQualitySettings(): void
  enableLOD(): void
}
```

**Sorumluluklar:**
- FPS monitoring
- Memory usage tracking
- Automatic quality adjustment
- LOD (Level of Detail) management

### UI Bileşenleri

#### 1. Main Interface
- **Header Bar**: Logo, dil seçimi, ses kontrolü, ayarlar
- **Side Panels**: Salon listesi, arama/filtre, eser bilgileri
- **Navigation HUD**: Mini-map, breadcrumb, kontrol ipuçları

#### 2. Artifact Info Panel
- **Tabs**: Özet, Detay, Medya, Kaynakça
- **Media Viewer**: Resim galerisi, video player, audio controls
- **Accessibility**: Keyboard navigation, screen reader support

#### 3. Tour Interface
- **Tour Controls**: Başlat/durdur, sonraki/önceki, çık
- **Progress Indicator**: Mevcut durak, kalan süre
- **Audio Controls**: Ses seviyesi, transcript toggle

## Veri Modelleri

### Artifact (Eser) Modeli
```typescript
interface Artifact {
  id: string
  name: LocalizedString
  period: string
  dateRange: string
  foundLocation: string
  materials: string[]
  shortDescription: LocalizedString
  longDescription: LocalizedString
  images: MediaFile[]
  videoUrl?: string
  audioNarrationUrl?: LocalizedString
  modelUrl: string
  dimensions: {
    width: number
    height: number
    depth: number
    weight?: number
  }
  position: {
    room: string
    coordinates: Vector3
    rotation: Vector3
    scale: Vector3
  }
  tags: string[]
  hotspotConfig: HotspotConfig
}
```

### Scene (Sahne) Modeli
```typescript
interface Scene {
  id: string
  name: LocalizedString
  modelUrl: string
  lightingConfig: LightingConfig
  artifacts: Artifact[]
  navigationPoints: NavigationPoint[]
  ambientAudio?: string
  hdriEnvironment?: string
}
```

### Tour (Tur) Modeli
```typescript
interface Tour {
  id: string
  name: LocalizedString
  description: LocalizedString
  type: 'guided' | 'quick'
  estimatedDuration: number
  stops: TourStop[]
}

interface TourStop {
  artifactId: string
  position: Vector3
  lookAt: Vector3
  narration: LocalizedString
  duration: number
  autoAdvance: boolean
}
```

## Hata Yönetimi

### 3D Model Loading Errors
- **Fallback Strategy**: Düşük çözünürlüklü placeholder modeller
- **Progressive Loading**: Temel geometri önce, detaylar sonra
- **Error Reporting**: Kullanıcı dostu hata mesajları

### Network Connectivity Issues
- **Offline Support**: Service Worker ile kritik içerik cache
- **Retry Logic**: Exponential backoff ile yeniden deneme
- **Graceful Degradation**: Düşük bant genişliğinde kalite azaltma

### Performance Issues
- **Automatic Quality Adjustment**: FPS düştüğünde otomatik optimizasyon
- **Memory Management**: Unused assets'lerin temizlenmesi
- **Device Detection**: Cihaz kapasitesine göre preset seçimi

### Browser Compatibility
- **WebGL Fallback**: WebGPU desteklenmiyorsa WebGL kullanımı
- **Feature Detection**: Desteklenmeyen özellikler için alternatifler
- **Polyfills**: Eski tarayıcılar için gerekli polyfill'ler

## Test Stratejisi

### Unit Testing
- **Component Tests**: React/Vue bileşenleri için isolated testler
- **Service Tests**: Content manager, navigation controller testleri
- **Utility Tests**: Helper functions ve utilities testleri

### Integration Testing
- **3D Scene Loading**: Model yükleme ve sahne oluşturma testleri
- **Navigation Flow**: Sahne geçişleri ve navigation testleri
- **Hotspot Interaction**: Etkileşim noktaları ve bilgi paneli testleri

### Performance Testing
- **Load Testing**: Farklı cihazlarda performans ölçümü
- **Memory Leak Testing**: Uzun süreli kullanımda memory leak kontrolü
- **Network Testing**: Farklı bağlantı hızlarında test

### Accessibility Testing
- **Keyboard Navigation**: Tüm UI elementlerine klavye ile erişim
- **Screen Reader**: ARIA labels ve semantic markup testleri
- **Color Contrast**: WCAG guidelines uyumluluğu

### Cross-Platform Testing
- **Desktop Browsers**: Chrome, Firefox, Safari, Edge
- **Mobile Devices**: iOS Safari, Android Chrome
- **Different Screen Sizes**: Responsive design testleri

## Performans Optimizasyonları

### 3D Rendering Optimizations
- **LOD System**: Mesafe bazlı detay seviyesi
- **Frustum Culling**: Görüş alanı dışındaki objeler render edilmez
- **Occlusion Culling**: Gizli objeler render edilmez
- **Instancing**: Aynı modelin multiple instance'ları için optimization

### Asset Optimization
- **Texture Compression**: KTX2/Basis Universal formatları
- **Model Compression**: Draco geometry compression
- **Progressive Loading**: Temel içerik önce, detaylar sonra
- **CDN Distribution**: Global content delivery network

### Memory Management
- **Asset Pooling**: Frequently used assets için object pooling
- **Garbage Collection**: Unused resources'ların temizlenmesi
- **Streaming**: Large scenes için streaming architecture
- **Cache Management**: Intelligent caching strategies

### Network Optimization
- **Bundle Splitting**: Code splitting ile lazy loading
- **Resource Preloading**: Critical resources için preloading
- **Compression**: Gzip/Brotli compression
- **HTTP/2**: Multiplexing ve server push kullanımı