# Hızlı Başlangıç - Gerçek İçerik Ekleme

## 🚀 İlk 3 Artifact İçin Hızlı Test

### 1. Artifact-001 (Antik Vazo) için:

**Fotoğraf**:
- Google'da ara: "ancient greek vase red figure pottery"
- İndir ve `artifact-001-main.jpg` olarak kaydet
- Boyut: 1920x1080'e ayarla

**3D Model**:
- Sketchfab'a git: https://sketchfab.com/search?q=ancient+greek+vase
- Ücretsiz model indir (GLB formatında)
- `artifact-001.glb` olarak kaydet

**Ses**:
- Bu metni oku: "Bu vazo, Klasik Yunan döneminin karakteristik özelliklerini taşıyan nadir eserlerden biridir."
- Audacity ile kaydet veya online TTS kullan
- `artifact-001-tr.mp3` olarak kaydet

### 2. Test Et:
```bash
npm run dev
# Tarayıcıda aç ve classical-hall'a git
# Vazo hotspot'ına tıkla
# Fotoğraf, 3D model ve ses çalışıyor mu kontrol et
```

## 📁 Dosya Yapısı Kontrolü:

Şu dosyalar olmalı:
```
public/
├── images/artifacts/artifact-001-main.jpg ✅
├── models/artifacts/artifact-001.glb ✅
├── audio/narration/artifact-001-tr.mp3 ✅
└── audio/narration/artifact-001-en.mp3 ✅
```

## 🔍 Hata Ayıklama:

**3D Model Yüklenmiyor**:
- GLB formatında mı?
- Dosya boyutu <10MB mı?
- Dosya adı doğru mu?

**Fotoğraf Görünmüyor**:
- JPG formatında mı?
- Dosya yolu doğru mu?
- Boyut çok büyük değil mi?

**Ses Çalmıyor**:
- MP3 formatında mı?
- Dosya bozuk değil mi?
- Tarayıcı ses iznini verdi mi?

## 🎯 Öncelik Sırası:

1. **İlk 5 artifact** için fotoğraf ekle
2. **İlk 3 artifact** için 3D model ekle  
3. **İlk 2 artifact** için ses ekle
4. Test et ve çalışıyor mu kontrol et
5. Kalan 15 artifact için devam et

Bu şekilde adım adım ilerleyerek tüm içeriği tamamlayabilirsin!