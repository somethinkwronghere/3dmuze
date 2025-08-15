# 3D Virtual Museum Test Content

This directory contains the test content for the 3D Virtual Museum application.

## Content Structure

### Artifacts (artifacts.json)
The museum contains **15 artifacts** representing various periods of history:

1. **artifact-001**: Antik Vazo (Ancient Vase) - Classical Period
2. **artifact-002**: Roma Heykeli (Roman Sculpture) - Roman Period  
3. **artifact-003**: Bizans Mozaiği (Byzantine Mosaic) - Byzantine Period
4. **artifact-004**: Hitit Kabartması (Hittite Relief) - Hittite Period
5. **artifact-005**: Osmanlı Kaftanı (Ottoman Caftan) - Ottoman Period
6. **artifact-006**: Selçuklu Çinisi (Seljuk Tile) - Seljuk Period
7. **artifact-007**: Neolitik Çanak (Neolithic Bowl) - Neolithic Period
8. **artifact-008**: Frig Tümülüsü Buluntusu (Phrygian Tumulus Find) - Phrygian Period
9. **artifact-009**: Lidya Sikkesi (Lydian Coin) - Lydian Period
10. **artifact-010**: Urartu Kemeri (Urartian Belt) - Urartian Period
11. **artifact-011**: Helenistik Dönem Takısı (Hellenistic Period Jewelry) - Hellenistic Period
12. **artifact-012**: Anadolu Kilim Parçası (Anatolian Kilim Fragment) - Traditional Period
13. **artifact-013**: Çanak Çömlek Seti (Pottery Set) - Early Bronze Age
14. **artifact-014**: Antik Kandil (Ancient Oil Lamp) - Roman Period
15. **artifact-015**: Geç Antik Çağ Mücevheri (Late Antique Jewelry) - Late Antique Period

### Scenes (scenes.json)
The museum contains **9 exhibition halls**:

1. **entrance-hall**: Giriş Holü (Entrance Hall)
2. **classical-hall**: Klasik Dönem Salonu (Classical Period Hall)
3. **roman-hall**: Roma Dönemi Salonu (Roman Period Hall)
4. **byzantine-hall**: Bizans Dönemi Salonu (Byzantine Period Hall)
5. **ancient-hall**: Antik Uygarlıklar Salonu (Ancient Civilizations Hall)
6. **ottoman-hall**: Osmanlı Dönemi Salonu (Ottoman Period Hall)
7. **islamic-hall**: İslam Sanatı Salonu (Islamic Art Hall)
8. **prehistoric-hall**: Tarih Öncesi Salonu (Prehistoric Hall)
9. **ethnographic-hall**: Etnografya Salonu (Ethnographic Hall)

## Multilingual Support

All content is available in **Turkish (tr)** and **English (en)** languages:

- Artifact names and descriptions
- Scene names
- UI elements and navigation
- Audio narration (where available)

## Media Files Structure

### Images
- Location: `/public/images/artifacts/`
- Format: JPG/PNG
- Naming: `artifact-XXX-main.jpg`, `artifact-XXX-detail.jpg`

### Videos
- Location: `/public/videos/artifacts/`
- Format: MP4
- Content: 360-degree rotation videos, detail examinations

### Audio
- Location: `/public/audio/narration/`
- Format: MP3
- Languages: Turkish (`-tr.mp3`) and English (`-en.mp3`)
- Ambient audio: `/public/audio/ambient/` for scene background sounds

### 3D Models
- Location: `/public/models/artifacts/` and `/public/models/scenes/`
- Format: GLB (optimized for web)
- Compression: Draco geometry compression
- Textures: KTX2/Basis Universal when possible

## Performance Considerations

- **Artifact models**: Under 150k triangles (300k for hero pieces)
- **Scene models**: Optimized for web performance
- **Total scene budget**: Under 3 million triangles
- **Texture optimization**: Compressed formats for faster loading
- **Lazy loading**: Content loaded on-demand per scene

## Content Validation

All content is validated for:
- Required fields presence
- Localized string structure (tr/en)
- Media file path consistency
- 3D model references
- Hotspot configuration validity

## Usage

The content is loaded dynamically by the ContentManager service:

```typescript
import { contentManager } from '../services/ContentManager';

// Load all artifacts
const artifacts = await contentManager.loadArtifacts();

// Load all scenes
const scenes = await contentManager.loadScenes();

// Get specific artifact
const artifact = contentManager.getArtifact('artifact-001');
```

## Future Enhancements

- Additional artifacts and scenes
- More detailed media content
- Enhanced audio narrations
- Interactive 3D models
- Virtual reality support
- Advanced search and filtering capabilities