'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls } from '@react-three/drei';
import { ARObject, DetectionResult } from '@/lib/types';
import Model3D from './Model3D';

interface ARSceneProps {
  detections: DetectionResult[];
  arObjects: ARObject[];
  onObjectSelect?: (objectId: string) => void;
}

export default function ARScene({ detections, arObjects, onObjectSelect }: ARSceneProps) {
  const canvasRef = useRef(null);

  return (
    <div className="w-full h-screen bg-black relative">
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 0, 5], fov: 75 }}
        gl={{ alpha: true, antialias: true }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />

        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 10]} intensity={1} />
        <directionalLight position={[-10, -10, 10]} intensity={0.5} />

        {/* Grid background */}
        <gridHelper args={[20, 20]} />

        {/* Render AR objects */}
        {arObjects.map(arObject => (
          <group
            key={arObject.id}
            position={[arObject.anchor.position.x, arObject.anchor.position.y, arObject.anchor.position.z]}
            rotation={[arObject.rotation.x, arObject.rotation.y, arObject.rotation.z]}
            onClick={() => onObjectSelect?.(arObject.id)}
          >
            <Model3D
              modelUrl={arObject.modelUrl}
              scale={arObject.scale}
              name={arObject.name}
            />
          </group>
        ))}

        {/* Camera controls */}
        <OrbitControls
          makeDefault
          maxDistance={20}
          minDistance={2}
          autoRotate
          autoRotateSpeed={2}
        />
      </Canvas>

      {/* Detection overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {detections.map((detection, idx) => (
          <div
            key={idx}
            className="absolute border-2 border-green-500"
            style={{
              left: `${detection.bbox[0]}px`,
              top: `${detection.bbox[1]}px`,
              width: `${detection.bbox[2]}px`,
              height: `${detection.bbox[3]}px`,
            }}
          >
            <div className="bg-green-500 text-white text-xs px-2 py-1">
              {detection.class} ({(detection.score * 100).toFixed(1)}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
