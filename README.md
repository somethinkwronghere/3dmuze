# 3D Sanal Müze (3D Virtual Museum)

Bu proje, web tarayıcılarında çalışan interaktif bir 3D müze deneyimi sunar. Ziyaretçiler müze salonlarında serbestçe gezinebilir, eserlerle etkileşime geçebilir ve rehberli turlar alabilir.

## Proje Yapısı

```
src/
├── components/          # React bileşenleri
│   ├── App.tsx         # Ana uygulama bileşeni
│   └── index.ts        # Bileşen export'ları
├── services/           # Servis sınıfları ve yardımcılar
│   └── interfaces.ts   # Servis interface'leri
├── types/              # TypeScript tip tanımları
│   └── index.ts        # Ana tip tanımları
├── assets/             # Statik dosyalar (3D modeller, resimler, ses)
└── main.tsx           # Uygulama giriş noktası
```

## Teknoloji Yığını

- **React 19** + **TypeScript** - UI framework ve tip güvenliği
- **Vite** - Hızlı geliştirme ve build aracı
- **Three.js** - 3D rendering ve WebGL
- **@react-three/fiber** - React için Three.js entegrasyonu
- **@react-three/drei** - Three.js yardımcı bileşenleri
- **Zustand** - Hafif state management
- **i18next** - Çok dilli destek

## Kurulum ve Çalıştırma

### Gereksinimler
- Node.js 18+ 
- npm veya yarn

### Kurulum
```bash
npm install
```

### Geliştirme Sunucusu
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Linting
```bash
npm run lint
```

## Ana Özellikler

- ✅ **Proje Yapısı**: Vite + React/TypeScript kurulumu tamamlandı
- ✅ **Klasör Organizasyonu**: Components, services, types, assets klasörleri oluşturuldu
- ✅ **Bağımlılıklar**: Three.js ve gerekli paketler yüklendi
- ✅ **TypeScript Interface'leri**: Artifact, Scene, Tour ve diğer temel tipler tanımlandı

## Sonraki Adımlar

1. 3D sahne yönetimi ve rendering sistemi
2. Navigasyon kontrolcüleri (WASD, teleport, mobil)
3. Hotspot sistemi ve etkileşimler
4. İçerik yönetimi ve çok dilli destek
5. UI bileşenleri ve arayüz
6. Tur sistemi ve rehberli gezinti
7. Erişilebilirlik özellikleri
8. Performans optimizasyonları

## Geliştirme Notları

- Tüm interface'ler `src/types/index.ts` dosyasında tanımlanmıştır
- Servis interface'leri `src/services/interfaces.ts` dosyasında bulunur
- Proje TypeScript strict mode kullanır
- ESLint konfigürasyonu aktiftir