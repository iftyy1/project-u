"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Float, Torus, MeshDistortMaterial, Environment } from "@react-three/drei";
import * as THREE from "three";

function AnimatedDonut() {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <Torus ref={meshRef} args={[1.8, 0.8, 64, 128]} position={[2, 0, 0]} castShadow receiveShadow>
        <MeshDistortMaterial
          color="#ea580c"
          roughness={0.2}
          metalness={0.1}
          distort={0.1}
          speed={1.5}
        />
      </Torus>
    </Float>
  );
}

export function Hero3D() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none opacity-80 z-0">
      <Canvas shadows camera={{ position: [0, 0, 8], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
        <pointLight position={[-10, -10, -5]} intensity={1} color="#f59e0b" />
        <AnimatedDonut />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
