# Yüksek Kalite Texture Rehberi

## 🎨 Texture Kalitesini Artırma

### 1. **Mevcut GLB'yi İyileştir**
Eğer GLB dosyasında düşük kalite texture'lar varsa:

```bash
# Blender ile GLB'yi aç
# File → Import → glTF 2.0 → artifact-001.glb seç
# Material Properties'e git
# Base Color texture'ını değiştir
# Yüksek çözünürlük texture ekle (2048x2048 veya 4096x4096)
# File → Export → glTF 2.0 → GLB formatında kaydet
```

### 2. **Önerilen Texture Boyutları**
- **Ana Texture (Albedo)**: 2048x2048 px
- **Normal Map**: 2048x2048 px  
- **Roughness Map**: 1024x1024 px
- **Metallic Map**: 1024x1024 px
- **AO Map**: 1024x1024 px

### 3. **Texture Kaynakları**
- **Ücretsiz**: 
  - Polyhaven.com (CC0 lisans)
  - Freepbr.com
  - 3dtextures.me
- **Ücretli**:
  - Substance Source
  - Poliigon
  - Megascans

### 4. **PBR Material Workflow**
Gerçekçi görünüm için PBR (Physically Based Rendering) kullan:

```
artifact-001/
├── artifact-001_albedo.jpg     (Ana renk)
├── artifact-001_normal.jpg     (Yüzey detayları)
├── artifact-001_roughness.jpg  (Pürüzlülük)
├── artifact-001_metallic.jpg   (Metallik)
└── artifact-001_ao.jpg         (Ambient Occlusion)
```

### 5. **Blender'da Texture Ekleme**
1. Material Properties → New Material
2. Principled BSDF node'unu kullan
3. Base Color → Image Texture → Albedo map
4. Normal → Normal Map → Image Texture → Normal map
5. Roughness → Image Texture → Roughness map
6. Metallic → Image Texture → Metallic map

### 6. **Optimizasyon İpuçları**
- **Sıkıştırma**: JPG (albedo), PNG (alpha kanalı gerekirse)
- **Boyut**: Web için 2048x2048 yeterli
- **Format**: sRGB (albedo), Linear (normal, roughness, metallic)

## 🚀 Hızlı İyileştirme

Mevcut GLB'nin texture kalitesini artırmak için:

1. **AI Upscaling**: Real-ESRGAN, Waifu2x ile texture'ları büyüt
2. **Texture Synthesis**: AI ile yeni texture'lar oluştur
3. **Manual Enhancement**: Photoshop/GIMP ile detay ekle

## 📊 Kalite Kontrol

Texture kalitesini kontrol etmek için:
- Yakından bakıldığında pixelleşme var mı?
- Işık altında gerçekçi görünüyor mu?
- Normal map yüzey detaylarını gösteriyor mu?
- Metallic/roughness doğru çalışıyor mu?