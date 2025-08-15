/**
 * GLB dosyasından texture'ları çıkarma ve yüksek kalite texture ekleme rehberi
 */

console.log('🎨 GLB Texture Extraction Guide');
console.log('');
console.log('GLB dosyasından texture çıkarmak için:');
console.log('');
console.log('1. Blender Yöntemi:');
console.log('   - Blender\'ı aç');
console.log('   - File → Import → glTF 2.0');
console.log('   - artifact-001.glb dosyasını seç');
console.log('   - Shading workspace\'e geç');
console.log('   - Material\'ı seç');
console.log('   - Image Texture node\'unu bul');
console.log('   - Texture\'ı kaydet: Image → Save As');
console.log('');
console.log('2. Online Tool:');
console.log('   - https://gltf-viewer.donmccurdy.com/');
console.log('   - GLB dosyasını yükle');
console.log('   - Texture\'ları görüntüle ve indir');
console.log('');
console.log('3. Yüksek Kalite Texture Ekleme:');
console.log('   - Blender\'da material\'ı düzenle');
console.log('   - Yeni yüksek çözünürlük texture ekle');
console.log('   - File → Export → glTF 2.0 → GLB');
console.log('');
console.log('4. Önerilen Texture Boyutları:');
console.log('   - Ana texture: 2048x2048 px');
console.log('   - Normal map: 2048x2048 px');
console.log('   - Roughness: 1024x1024 px');
console.log('');
console.log('5. Texture Kaynakları:');
console.log('   - Polyhaven.com (ücretsiz PBR)');
console.log('   - Freepbr.com');
console.log('   - 3dtextures.me');
console.log('   - AI upscaling: Real-ESRGAN, Waifu2x');