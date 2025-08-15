/**
 * Test Content Verification Script
 * Verifies that all test content files are properly created and structured
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying test content for 3D Virtual Museum...\n');

// Load and verify artifacts.json
try {
  const artifactsPath = path.join(__dirname, '../public/data/artifacts.json');
  const artifactsData = JSON.parse(fs.readFileSync(artifactsPath, 'utf8'));
  
  console.log(`✅ Artifacts loaded: ${artifactsData.artifacts.length} artifacts`);
  
  if (artifactsData.artifacts.length >= 15) {
    console.log(`✅ Minimum artifact requirement met (15+)`);
  } else {
    console.log(`❌ Insufficient artifacts: ${artifactsData.artifacts.length} (need 15+)`);
  }

  // Check for required fields
  let validArtifacts = 0;
  let missingFields = [];

  artifactsData.artifacts.forEach((artifact, index) => {
    const required = ['id', 'name', 'period', 'dateRange', 'foundLocation', 'materials', 
                     'shortDescription', 'longDescription', 'images', 'modelUrl', 
                     'dimensions', 'position', 'tags', 'hotspotConfig'];
    
    let isValid = true;
    required.forEach(field => {
      if (!artifact[field]) {
        isValid = false;
        missingFields.push(`Artifact ${artifact.id || index}: missing ${field}`);
      }
    });

    // Check localized strings
    if (artifact.name && (!artifact.name.tr || !artifact.name.en)) {
      isValid = false;
      missingFields.push(`Artifact ${artifact.id || index}: incomplete name localization`);
    }

    if (isValid) validArtifacts++;
  });

  console.log(`✅ Valid artifacts: ${validArtifacts}/${artifactsData.artifacts.length}`);
  
  if (missingFields.length > 0) {
    console.log(`⚠️  Found ${missingFields.length} missing fields:`);
    missingFields.slice(0, 5).forEach(field => console.log(`   - ${field}`));
    if (missingFields.length > 5) {
      console.log(`   ... and ${missingFields.length - 5} more`);
    }
  }

} catch (error) {
  console.log(`❌ Error loading artifacts.json: ${error.message}`);
}

// Load and verify scenes.json
try {
  const scenesPath = path.join(__dirname, '../public/data/scenes.json');
  const scenesData = JSON.parse(fs.readFileSync(scenesPath, 'utf8'));
  
  console.log(`\n✅ Scenes loaded: ${scenesData.scenes.length} scenes`);
  
  const requiredScenes = [
    'entrance-hall', 'classical-hall', 'roman-hall', 'byzantine-hall',
    'ancient-hall', 'ottoman-hall', 'islamic-hall', 'prehistoric-hall', 'ethnographic-hall'
  ];
  
  const sceneIds = scenesData.scenes.map(scene => scene.id);
  const missingScenes = requiredScenes.filter(id => !sceneIds.includes(id));
  
  if (missingScenes.length === 0) {
    console.log(`✅ All required scenes present`);
  } else {
    console.log(`❌ Missing scenes: ${missingScenes.join(', ')}`);
  }

} catch (error) {
  console.log(`❌ Error loading scenes.json: ${error.message}`);
}

// Verify media file structure
console.log('\n🎨 Checking media file structure...');

const mediaChecks = [
  { dir: 'public/images/artifacts', pattern: /artifact-\d{3}-main\.jpg$/, name: 'Main images' },
  { dir: 'public/models/artifacts', pattern: /artifact-\d{3}\.glb$/, name: '3D models' },
  { dir: 'public/audio/narration', pattern: /artifact-\d{3}-(tr|en)\.mp3$/, name: 'Audio narration' },
  { dir: 'public/videos/artifacts', pattern: /artifact-\d{3}-.+\.mp4$/, name: 'Videos' }
];

mediaChecks.forEach(check => {
  try {
    const files = fs.readdirSync(path.join(__dirname, '..', check.dir));
    const matchingFiles = files.filter(file => check.pattern.test(file));
    console.log(`✅ ${check.name}: ${matchingFiles.length} files found`);
  } catch (error) {
    console.log(`❌ ${check.name}: Directory not accessible`);
  }
});

// Check for placeholder info files
console.log('\n📋 Checking documentation...');

const docFiles = [
  'public/images/artifacts/placeholder-info.md',
  'public/audio/narration/placeholder-info.md',
  'public/videos/artifacts/placeholder-info.md',
  'public/models/artifacts/placeholder-info.md',
  'public/data/test-content-overview.md'
];

docFiles.forEach(docFile => {
  const fullPath = path.join(__dirname, '..', docFile);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${docFile}`);
  } else {
    console.log(`❌ Missing: ${docFile}`);
  }
});

console.log('\n🎯 Content verification complete!');
console.log('\nNext steps:');
console.log('1. Replace placeholder media files with actual content');
console.log('2. Test 3D model loading and rendering');
console.log('3. Verify audio playback functionality');
console.log('4. Test multilingual content switching');
console.log('5. Validate hotspot interactions in 3D scenes');