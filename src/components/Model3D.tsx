'use client';

import React, { Suspense } from 'react';
import * as THREE from 'three';

interface Model3DProps {
  modelUrl: string;
  scale?: number;
  name?: string;
}

// Fallback mesh while loading
function LoadingMesh() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={0x888888} />
    </mesh>
  );
}

// Error fallback
function ErrorMesh() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={0xff0000} />
    </mesh>
  );
}

export default function Model3D({ modelUrl, scale = 1, name }: Model3DProps) {
  // For now, return a placeholder mesh
  // In production, you would dynamically load and render GLTF models
  // This requires additional setup with loaders
  
  return (
    <mesh scale={scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={0x3b82f6} />
    </mesh>
  );
}
