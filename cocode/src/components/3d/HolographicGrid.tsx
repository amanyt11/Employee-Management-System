'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HolographicGridProps {
  size?: number;
  divisions?: number;
  color?: string;
  opacity?: number;
  animationSpeed?: number;
}

export const HolographicGrid: React.FC<HolographicGridProps> = ({
  size = 100,
  divisions = 20,
  color = '#00D9FF',
  opacity = 0.3,
  animationSpeed = 0.5,
}) => {
  const gridRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  
  // Create grid points
  const points = useMemo(() => {
    const pts = [];
    const step = size / divisions;
    
    // Horizontal lines
    for (let i = 0; i <= divisions; i++) {
      const z = (i - divisions / 2) * step;
      pts.push(-size / 2, 0, z);
      pts.push(size / 2, 0, z);
    }
    
    // Vertical lines
    for (let i = 0; i <= divisions; i++) {
      const x = (i - divisions / 2) * step;
      pts.push(x, 0, -size / 2);
      pts.push(x, 0, size / 2);
    }
    
    return new Float32Array(pts);
  }, [size, divisions]);
  
  useFrame((state) => {
    if (gridRef.current) {
      // Rotate the grid slowly
      gridRef.current.rotation.y = state.clock.elapsedTime * animationSpeed * 0.1;
      
      // Subtle vertical movement
      gridRef.current.position.y = Math.sin(state.clock.elapsedTime * animationSpeed) * 0.2;
    }
    
    if (lineRef.current) {
      // Animate opacity for a pulsing effect
      const material = lineRef.current.material as THREE.LineBasicMaterial;
      material.opacity = opacity + Math.sin(state.clock.elapsedTime * animationSpeed * 2) * 0.1;
    }
  });
  
  return (
    <group ref={gridRef} position={[0, -5, 0]}>
      <lineSegments ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={points}
            count={points.length / 3}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      
      {/* Central point */ }
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.8}
        />
      </mesh>
    </group>
  );
};

// Floating data nodes that represent employees or data points
export const DataNode: React.FC<{
  position: [number, number, number];
  size?: number;
  color?: string;
  pulse?: boolean;
  label?: string;
}> = ({ 
  position, 
  size = 0.3, 
  color = '#00D9FF', 
  pulse = true,
  label 
}) => {
  const nodeRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (nodeRef.current) {
      if (pulse) {
        // Pulsing animation
        const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
        nodeRef.current.scale.setScalar(scale);
      }
      
      // Gentle rotation
      nodeRef.current.rotation.y += 0.01;
      nodeRef.current.rotation.x += 0.005;
    }
    
    if (glowRef.current) {
      // Glow effect
      const glowScale = 1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
      glowRef.current.scale.setScalar(glowScale);
    }
  });
  
  return (
    <group position={position}>
      {/* Main node */ }
      <mesh ref={nodeRef}>
        <icosahedronGeometry args={[size, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.9}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      
      {/* Glow effect */ }
      <mesh ref={glowRef}>
        <icosahedronGeometry args={[size, 1]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Connection points */ }
      {Array.from({ length: 5 }).map((_, i) => {
        const angle = (i / 5) * Math.PI * 2;
        const radius = size * 2;
        return (
          <mesh 
            key={i}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
          >
            <sphereGeometry args={[size * 0.3, 8, 8]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.6}
            />
          </mesh>
        );
      })}
      
      {/* Label */ }
      {label && (
        <mesh position={[0, size + 0.5, 0]}>
          <planeGeometry args={[2, 0.5]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </group>
  );
};

// Energy beam connecting nodes
export const EnergyBeam: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  thickness?: number;
  animationSpeed?: number;
}> = ({ 
  start, 
  end, 
  color = '#00FF9F', 
  thickness = 0.05,
  animationSpeed = 1
}) => {
  const beamRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  
  // Calculate direction and distance
  const direction = useMemo(() => {
    return new THREE.Vector3()
      .subVectors(new THREE.Vector3(...end), new THREE.Vector3(...start))
      .normalize();
  }, [start, end]);
  
  const distance = useMemo(() => {
    return new THREE.Vector3(...start).distanceTo(new THREE.Vector3(...end));
  }, [start, end]);
  
  // Create particle positions along the beam
  const particlePositions = useMemo(() => {
    const count = 50;
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      positions[i * 3] = start[0] + (end[0] - start[0]) * t;
      positions[i * 3 + 1] = start[1] + (end[1] - start[1]) * t;
      positions[i * 3 + 2] = start[2] + (end[2] - start[2]) * t;
    }
    
    return positions;
  }, [start, end]);
  
  useFrame((state) => {
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      const time = state.clock.elapsedTime * animationSpeed;
      
      // Animate particles along the beam
      for (let i = 0; i < positions.length; i += 3) {
        const t = i / (positions.length - 3);
        const offset = Math.sin(time + t * 10) * 0.2;
        
        positions[i] = start[0] + (end[0] - start[0]) * t + offset;
        positions[i + 1] = start[1] + (end[1] - start[1]) * t + offset;
        positions[i + 2] = start[2] + (end[2] - start[2]) * t + offset;
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });
  
  return (
    <group>
      {/* Main beam */ }
      <mesh
        ref={beamRef}
        position={[
          (start[0] + end[0]) / 2,
          (start[1] + end[1]) / 2,
          (start[2] + end[2]) / 2,
        ]}
      >
        <cylinderGeometry args={[thickness, thickness, distance, 8]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Animated particles */ }
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={particlePositions}
            count={particlePositions.length / 3}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={color}
          size={0.1}
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};