import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Translation resources
const resources = {
  tr: {
    translation: {
      // Navigation
      'nav.entrance': 'Giriş Holü',
      'nav.classicalHall': 'Klasik Dönem Salonu',
      'nav.romanHall': 'Roma Dönemi Salonu',
      'nav.teleport': 'Işınlan',
      'nav.freeMovement': 'Serbest Hareket',
      
      // UI Elements
      'ui.loading': 'Yükleniyor...',
      'ui.error': 'Hata',
      'ui.close': 'Kapat',
      'ui.next': 'Sonraki',
      'ui.previous': 'Önceki',
      'ui.play': 'Oynat',
      'ui.pause': 'Duraklat',
      'ui.stop': 'Durdur',
      'ui.volume': 'Ses Seviyesi',
      'ui.settings': 'Ayarlar',
      'ui.language': 'Dil',
      'ui.quality': 'Kalite',
      'ui.help': 'Yardım',
      
      // Artifact Info Panel
      'artifact.summary': 'Özet',
      'artifact.details': 'Detaylar',
      'artifact.media': 'Medya',
      'artifact.references': 'Kaynakça',
      'artifact.period': 'Dönem',
      'artifact.dateRange': 'Tarih Aralığı',
      'artifact.foundLocation': 'Bulunduğu Yer',
      'artifact.materials': 'Malzemeler',
      'artifact.dimensions': 'Boyutlar',
      'artifact.weight': 'Ağırlık',
      'artifact.width': 'Genişlik',
      'artifact.height': 'Yükseklik',
      'artifact.depth': 'Derinlik',
      'artifact.tags': 'Etiketler',
      
      // Tour System
      'tour.guidedTour': 'Rehberli Tur',
      'tour.quickTour': 'Hızlı Tur',
      'tour.startTour': 'Turu Başlat',
      'tour.exitTour': 'Turdan Çık',
      'tour.nextStop': 'Sonraki Durak',
      'tour.previousStop': 'Önceki Durak',
      'tour.pauseTour': 'Turu Duraklat',
      'tour.resumeTour': 'Turu Devam Ettir',
      'tour.tourProgress': 'Tur İlerlemesi',
      'tour.estimatedTime': 'Tahmini Süre',
      'tour.currentStop': 'Mevcut Durak',
      
      // Controls
      'controls.wasd': 'WASD tuşları ile hareket edin',
      'controls.mouse': 'Fare ile kamerayı çevirin',
      'controls.click': 'Tıklayarak ışınlanın',
      'controls.touch': 'Dokunarak hareket edin',
      'controls.joystick': 'Sanal joystick ile hareket edin',
      'controls.keyboard': 'Klavye ile gezinin',
      
      // Quality Settings
      'quality.low': 'Düşük',
      'quality.medium': 'Orta',
      'quality.high': 'Yüksek',
      'quality.auto': 'Otomatik',
      
      // Error Messages
      'error.loadingFailed': 'Yükleme başarısız oldu',
      'error.modelNotFound': '3D model bulunamadı',
      'error.networkError': 'Ağ hatası',
      'error.contentNotAvailable': 'İçerik mevcut değil',
      'error.audioNotSupported': 'Ses desteklenmiyor',
      'error.videoNotSupported': 'Video desteklenmiyor',
      
      // Accessibility
      'a11y.hotspotButton': 'Eser bilgilerini görüntüle',
      'a11y.closePanel': 'Bilgi panelini kapat',
      'a11y.playAudio': 'Ses anlatımını oynat',
      'a11y.pauseAudio': 'Ses anlatımını duraklat',
      'a11y.imageAlt': 'Eser görseli',
      'a11y.videoAlt': 'Eser videosu',
      'a11y.navigationButton': 'Navigasyon düğmesi',
      'a11y.languageSelector': 'Dil seçici',
      'a11y.qualitySelector': 'Kalite seçici',
      
      // Performance
      'performance.fps': 'FPS',
      'performance.memory': 'Bellek Kullanımı',
      'performance.loading': 'Yükleniyor',
      'performance.optimizing': 'Optimize ediliyor',
      
      // Search and Filter
      'search.placeholder': 'Eser ara...',
      'search.noResults': 'Sonuç bulunamadı',
      'search.results': 'sonuç',
      'filter.period': 'Döneme göre filtrele',
      'filter.material': 'Malzemeye göre filtrele',
      'filter.tags': 'Etiketlere göre filtrele',
      'filter.clear': 'Filtreleri temizle',
      
      // Units
      'units.cm': 'cm',
      'units.kg': 'kg',
      'units.minutes': 'dakika',
      'units.seconds': 'saniye'
    }
  },
  en: {
    translation: {
      // Navigation
      'nav.entrance': 'Entrance Hall',
      'nav.classicalHall': 'Classical Period Hall',
      'nav.romanHall': 'Roman Period Hall',
      'nav.teleport': 'Teleport',
      'nav.freeMovement': 'Free Movement',
      
      // UI Elements
      'ui.loading': 'Loading...',
      'ui.error': 'Error',
      'ui.close': 'Close',
      'ui.next': 'Next',
      'ui.previous': 'Previous',
      'ui.play': 'Play',
      'ui.pause': 'Pause',
      'ui.stop': 'Stop',
      'ui.volume': 'Volume',
      'ui.settings': 'Settings',
      'ui.language': 'Language',
      'ui.quality': 'Quality',
      'ui.help': 'Help',
      
      // Artifact Info Panel
      'artifact.summary': 'Summary',
      'artifact.details': 'Details',
      'artifact.media': 'Media',
      'artifact.references': 'References',
      'artifact.period': 'Period',
      'artifact.dateRange': 'Date Range',
      'artifact.foundLocation': 'Found Location',
      'artifact.materials': 'Materials',
      'artifact.dimensions': 'Dimensions',
      'artifact.weight': 'Weight',
      'artifact.width': 'Width',
      'artifact.height': 'Height',
      'artifact.depth': 'Depth',
      'artifact.tags': 'Tags',
      
      // Tour System
      'tour.guidedTour': 'Guided Tour',
      'tour.quickTour': 'Quick Tour',
      'tour.startTour': 'Start Tour',
      'tour.exitTour': 'Exit Tour',
      'tour.nextStop': 'Next Stop',
      'tour.previousStop': 'Previous Stop',
      'tour.pauseTour': 'Pause Tour',
      'tour.resumeTour': 'Resume Tour',
      'tour.tourProgress': 'Tour Progress',
      'tour.estimatedTime': 'Estimated Time',
      'tour.currentStop': 'Current Stop',
      
      // Controls
      'controls.wasd': 'Use WASD keys to move',
      'controls.mouse': 'Use mouse to rotate camera',
      'controls.click': 'Click to teleport',
      'controls.touch': 'Touch to move',
      'controls.joystick': 'Use virtual joystick to move',
      'controls.keyboard': 'Navigate with keyboard',
      
      // Quality Settings
      'quality.low': 'Low',
      'quality.medium': 'Medium',
      'quality.high': 'High',
      'quality.auto': 'Auto',
      
      // Error Messages
      'error.loadingFailed': 'Loading failed',
      'error.modelNotFound': '3D model not found',
      'error.networkError': 'Network error',
      'error.contentNotAvailable': 'Content not available',
      'error.audioNotSupported': 'Audio not supported',
      'error.videoNotSupported': 'Video not supported',
      
      // Accessibility
      'a11y.hotspotButton': 'View artifact information',
      'a11y.closePanel': 'Close information panel',
      'a11y.playAudio': 'Play audio narration',
      'a11y.pauseAudio': 'Pause audio narration',
      'a11y.imageAlt': 'Artifact image',
      'a11y.videoAlt': 'Artifact video',
      'a11y.navigationButton': 'Navigation button',
      'a11y.languageSelector': 'Language selector',
      'a11y.qualitySelector': 'Quality selector',
      
      // Performance
      'performance.fps': 'FPS',
      'performance.memory': 'Memory Usage',
      'performance.loading': 'Loading',
      'performance.optimizing': 'Optimizing',
      
      // Search and Filter
      'search.placeholder': 'Search artifacts...',
      'search.noResults': 'No results found',
      'search.results': 'results',
      'filter.period': 'Filter by period',
      'filter.material': 'Filter by material',
      'filter.tags': 'Filter by tags',
      'filter.clear': 'Clear filters',
      
      // Units
      'units.cm': 'cm',
      'units.kg': 'kg',
      'units.minutes': 'minutes',
      'units.seconds': 'seconds'
    }
  }
};

// Initialize i18next
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'tr', // Default language
    fallbackLng: 'en',
    
    interpolation: {
      escapeValue: false // React already does escaping
    },
    
    // React specific options
    react: {
      useSuspense: false
    },
    
    // Debug mode for development
    debug: process.env.NODE_ENV === 'development'
  });

export default i18n;