# 3D Models for Artifacts

This directory contains 3D models (.glb files) for all museum artifacts.

## File Naming Convention
- `artifact-XXX.glb` - Main 3D model file

## Model Specifications
- Format: glTF 2.0 Binary (.glb)
- Polygon Count: 
  - Regular artifacts: <150k triangles
  - Hero pieces: <300k triangles
- Textures: 
  - PBR materials (Albedo, Normal, Roughness, Metallic)
  - Maximum 2048x2048 resolution
  - KTX2/Basis compression when possible
- Compression: Draco geometry compression enabled
- UV Mapping: Proper UV unwrapping for texture application

## Blender Export Settings
- Use glTF 2.0 exporter
- Include materials and textures
- Apply Draco compression
- Optimize for web delivery

## Performance Considerations
- LOD (Level of Detail) versions for distant viewing
- Optimized for real-time rendering
- Proper normal maps for detail without high polygon count