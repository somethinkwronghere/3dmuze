# Uygulama Planı

- [x] 1. Proje yapısını ve temel arayüzleri oluştur





  - Vite + React/TypeScript proje yapısını kur
  - Temel klasör organizasyonunu oluştur (components, services, types, assets)
  - Three.js ve gerekli bağımlılıkları yükle
  - Temel TypeScript interface'lerini tanımla (Artifact, Scene, Tour)
  - _Gereksinimler: 1.1, 7.1_

- [x] 2. 3D sahne yönetimi ve temel rendering'i uygula




  - [x] 2.1 Scene Manager servisini oluştur


    - Three.js scene, camera, renderer kurulumunu yap
    - Temel lighting sistemi ekle (ambient + directional lights)
    - Scene loading/unloading metodlarını implement et
    - _Gereksinimler: 1.1, 6.2_

  - [x] 2.2 GLTF model yükleme sistemini implement et


    - GLTFLoader ile .glb dosya yükleme fonksiyonunu yaz
    - Draco decoder desteği ekle
    - Model positioning ve scaling sistemini oluştur
    - Temel hata yönetimi ekle (model yüklenemezse fallback)
    - _Gereksinimler: 7.4, 6.3_

  - [x] 2.3 Temel sahne oluştur ve test et


    - Basit giriş holü sahnesi oluştur
    - Test için placeholder 3D modeller ekle
    - Sahne render döngüsünü başlat
    - FPS counter ekle
    - _Gereksinimler: 1.1, 6.1_

- [x] 3. Navigasyon sistemini implement et





  - [x] 3.1 Masaüstü navigasyon kontrollerini oluştur


    - WASD hareket kontrollerini implement et
    - Mouse ile kamera rotasyonunu ekle
    - Collision detection için temel raycasting ekle
    - Movement constraints (duvarlar, sınırlar) uygula
    - _Gereksinimler: 1.2, 1.3_

  - [x] 3.2 Teleport sistemini ekle


    - Click-to-teleport fonksiyonalitesini implement et
    - Teleport hedef noktalarını görselleştir
    - Smooth camera transition animasyonları ekle
    - _Gereksinimler: 1.3_

  - [x] 3.3 Mobil navigasyon kontrollerini oluştur


    - Virtual joystick component'ini implement et
    - Touch gesture'lar ile kamera kontrolü ekle
    - Mobile-specific UI adjustments yap
    - _Gereksinimler: 1.4_

- [-] 4. Hotspot sistemini ve etkileşimleri oluştur


  - [x] 4.1 Hotspot görsellerini ve algılamayı implement et



    - 3D sahne içinde hotspot marker'ları oluştur
    - Raycasting ile hotspot tıklama algılaması ekle
    - Mesafe bazlı hotspot görünürlük sistemi yap
    - Hover effects ve visual feedback ekle
    - _Gereksinimler: 2.1, 2.2_

  - [x] 4.2 Artifact bilgi panelini oluştur



    - Modal/panel component'ini tasarla ve implement et
    - Tab sistemi oluştur (Özet, Detay, Medya, Kaynakça)
    - Artifact metadata'sını görüntüleme sistemini yap
    - Panel açma/kapama animasyonları ekle
    - _Gereksinimler: 2.3, 2.4_

  - [x] 4.3 Medya görüntüleme sistemini ekle






    - Image gallery component'ini implement et
    - Video player integration ekle
    - Audio player ve controls oluştur
    - Media loading states ve error handling ekle
    - _Gereksinimler: 2.5_

- [x] 5. İçerik yönetimi ve çok dilli desteği implement et





  - [x] 5.1 Content Manager servisini oluştur


    - JSON dosyalarından artifact verilerini yükleme sistemi yap
    - Content validation ve error handling ekle
    - Runtime content update mekanizması implement et
    - _Gereksinimler: 7.1, 7.2, 7.3_



  - [x] 5.2 Çok dilli destek sistemini ekle




    - i18next konfigürasyonunu yap
    - Dil değiştirme UI component'ini oluştur
    - Localized content loading sistemini implement et
    - Dil değişiminde instant update mekanizması ekle


    - _Gereksinimler: 3.1, 3.2, 3.3_

  - [x] 5.3 Test içeriği oluştur





    - En az 15 artifact için JSON data oluştur
    - Placeholder medya dosyaları ekle
    - TR/EN çevirileri hazırla
    - Test 3D modelleri organize et
    - _Gereksinimler: 2.6, 3.4_

- [ ] 6. UI bileşenlerini ve arayüzü tamamla
  - [ ] 6.1 Ana arayüz bileşenlerini oluştur
    - Header bar component'ini implement et (logo, dil seçimi, ayarlar)
    - Side panel component'lerini oluştur (salon listesi, arama)
    - Mini-map veya breadcrumb navigation ekle
    - _Gereksinimler: 1.7, 3.2_

  - [ ] 6.2 Arama ve filtreleme sistemini ekle
    - Artifact arama fonksiyonalitesi implement et
    - Dönem, malzeme, etiket bazlı filtreleme ekle
    - Search results görüntüleme sistemi oluştur
    - _Gereksinimler: 8.2_

  - [ ] 6.3 Responsive design ve mobile optimization
    - Mobile-first responsive layout implement et
    - Touch-friendly UI elements oluştur
    - Screen size adaptations ekle
    - _Gereksinimler: 1.4, 6.4_

- [ ] 7. Tur sistemi ve rehberli gezintiyi implement et
  - [ ] 7.1 Tour Guide servisini oluştur
    - Predefined tour routes tanımlama sistemi yap
    - Otomatik navigasyon between tour stops implement et
    - Tour state management (başlat, durdur, çık) ekle
    - _Gereksinimler: 4.1, 4.5_

  - [ ] 7.2 Audio narration sistemini ekle
    - Web Audio API integration yap
    - Audio playback controls oluştur
    - Audio transcript görüntüleme sistemi ekle
    - _Gereksinimler: 4.2, 4.6, 6.4_

  - [ ] 7.3 Tur UI ve kontrollerini oluştur
    - Tour başlatma interface'ini implement et
    - Progress indicator ve tour controls ekle
    - Quick tour (5 dakika) seçeneği ekle
    - _Gereksinimler: 4.3, 4.4_

- [ ] 8. Erişilebilirlik özelliklerini implement et
  - [ ] 8.1 Keyboard navigation desteği ekle
    - Tüm UI elementleri için keyboard accessibility implement et
    - Focus management ve tab order optimize et
    - Keyboard shortcuts ekle (ESC, Enter, Space)
    - _Gereksinimler: 5.2, 2.7_

  - [ ] 8.2 Screen reader desteği ve ARIA labels ekle
    - Semantic HTML ve ARIA attributes implement et
    - Alt text'ler ve descriptions ekle
    - Screen reader announcements sistemi oluştur
    - _Gereksinimler: 5.4, 5.5_

  - [ ] 8.3 Visual accessibility features ekle
    - High contrast mode implement et
    - Font size adjustment options ekle
    - Color blind friendly design ensure et
    - _Gereksinimler: 5.1_

- [ ] 9. Performans optimizasyonları ve monitoring
  - [ ] 9.1 Performance monitoring sistemi ekle
    - FPS tracking ve display implement et
    - Memory usage monitoring ekle
    - Performance metrics collection sistemi oluştur
    - _Gereksinimler: 6.1, 6.2_

  - [ ] 9.2 Automatic quality adjustment implement et
    - Device capability detection ekle
    - Dynamic quality settings (Low/Medium/High) implement et
    - LOD (Level of Detail) sistemi oluştur
    - _Gereksinimler: 6.4_

  - [ ] 9.3 Asset optimization ve lazy loading
    - Scene-based lazy loading implement et
    - Asset preloading stratejisi oluştur
    - Texture compression (KTX2/Basis) desteği ekle
    - _Gereksinimler: 6.5, 7.5_

- [ ] 10. Caching ve offline support
  - [ ] 10.1 Service Worker implement et
    - Critical assets için caching stratejisi oluştur
    - Offline fallback pages ekle
    - Cache update mekanizması implement et
    - _Gereksinimler: 6.6_

  - [ ] 10.2 Progressive loading sistemi ekle
    - Initial load optimization (6 saniye hedefi)
    - Progressive enhancement stratejisi implement et
    - Loading states ve progress indicators ekle
    - _Gereksinimler: 6.1_

- [ ] 11. Analytics ve feedback sistemi
  - [ ] 11.1 Anonymous analytics tracking ekle
    - Visit duration tracking implement et
    - Room exploration patterns kaydet
    - Most viewed artifacts tracking ekle
    - _Gereksinimler: 8.1, 8.2_

  - [ ] 11.2 User feedback sistemi oluştur
    - Error reporting form implement et
    - User experience feedback collection ekle
    - Privacy-compliant data collection ensure et
    - _Gereksinimler: 8.3, 8.4_

- [ ] 12. Content attribution ve copyright compliance
  - [ ] 12.1 Attribution display sistemi ekle
    - Artifact source credits görüntüleme implement et
    - Copyright information display ekle
    - Bibliographic references sistemi oluştur
    - _Gereksinimler: 9.1, 9.2, 9.5_

  - [ ] 12.2 Content protection measures ekle
    - Right-click context menu restrictions implement et
    - Basic download protection ekle
    - Usage rights compliance ensure et
    - _Gereksinimler: 9.3, 9.4_

- [ ] 13. Testing ve quality assurance
  - [ ] 13.1 Unit testleri yaz
    - Component testleri oluştur
    - Service layer testleri implement et
    - Utility functions testleri ekle
    - _Gereksinimler: Tüm gereksinimler_

  - [ ] 13.2 Integration testleri implement et
    - 3D scene loading testleri yaz
    - Navigation flow testleri oluştur
    - Hotspot interaction testleri ekle
    - _Gereksinimler: 1.1, 1.2, 2.1_

  - [ ] 13.3 Cross-platform testing yap
    - Desktop browser compatibility test et
    - Mobile device testing yap
    - Performance testing farklı cihazlarda yap
    - _Gereksinimler: 6.1, 6.4_

- [ ] 14. Production deployment hazırlığı
  - [ ] 14.1 Build optimization ve bundling
    - Production build konfigürasyonu optimize et
    - Code splitting ve tree shaking implement et
    - Asset compression ve minification ekle
    - _Gereksinimler: 6.1, 6.5_

  - [ ] 14.2 Final testing ve acceptance criteria validation
    - Tüm acceptance criteria'ları test et
    - Performance benchmarks doğrula (60/45 FPS)
    - Loading time requirements test et (6 saniye)
    - Accessibility compliance doğrula
    - _Gereksinimler: Tüm gereksinimler_