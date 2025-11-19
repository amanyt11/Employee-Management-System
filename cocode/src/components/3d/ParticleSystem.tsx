'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleSystemProps {
  count?: number;
  color?: string;
  size?: number;
  speed?: number;
  opacity?: number;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({
  count = 1000,
  color = '#00D9FF',
  size = 0.02,
  speed = 0.5,
  opacity = 0.6,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);

  // Generate random particle positions
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;     // x
      pos[i * 3 + 1] = (Math.random() - 0.5) * 100; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100; // z
    }
    return pos;
  }, [count]);

  // Generate random velocities for particle movement
  const velocities = useMemo(() => {
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      vel[i * 3] = (Math.random() - 0.5) * speed;     // vx
      vel[i * 3 + 1] = (Math.random() - 0.5) * speed; // vy
      vel[i * 3 + 2] = (Math.random() - 0.5) * speed; // vz
    }
    return vel;
  }, [count, speed]);

  useFrame((state) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < count; i++) {
        // Update particle positions
        positions[i * 3] += velocities[i * 3] * 0.01;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * 0.01;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * 0.01;
        
        // Wrap particles around the boundaries
        if (Math.abs(positions[i * 3]) > 50) {
          positions[i * 3] *= -1;
        }
        if (Math.abs(positions[i * 3 + 1]) > 50) {
          positions[i * 3 + 1] *= -1;
        }
        if (Math.abs(positions[i * 3 + 2]) > 50) {
          positions[i * 3 + 2] *= -1;
        }
      }
      
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
    
    // Animate material properties
    if (materialRef.current) {
      materialRef.current.opacity = opacity + Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        color={color}
        size={size}
        transparent
        opacity={opacity}
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// Data visualization orb that pulses with activity
export const DataOrb: React.FC<{
  position: [number, number, number];
  data: number; // 0-100 representing some metric
  label: string;
  color?: string;
}> = ({ position, data, label, color = '#00D9FF' }) => {
  const orbRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (orbRef.current && glowRef.current) {
      // Pulse based on data value
      const scale = 1 + (data / 100) * 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      orbRef.current.scale.setScalar(scale);
      
      // Glow effect
      const glowScale = scale * 1.5;
      glowRef.current.scale.setScalar(glowScale);
      
      // Rotation
      orbRef.current.rotation.y += 0.01;
      orbRef.current.rotation.x += 0.005;
    }
  });

  const intensity = data / 100;

  return (
    <group position={position}>
      {/* Main orb */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity * 0.3}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Glow effect */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={intensity * 0.2}
        />
      </mesh>
      
      {/* Data visualization rings */}
      {Array.from({ length: 3 }, (_, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <ringGeometry args={[1 + i * 0.3, 1.1 + i * 0.3, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={intensity * 0.3 - i * 0.1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      
      {/* Label */}
      <mesh position={[0, 1.5, 0]}>
        <planeGeometry args={[2, 0.5]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

// Animated data streams connecting different points
export const DataStream: React.FC<{
  startPos: [number, number, number];
  endPos: [number, number, number];
  color?: string;
  speed?: number;
}> = ({ startPos, endPos, color = '#00FF9F', speed = 1 }) => {
  const streamRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.time.value = state.clock.elapsedTime * speed;
    }
  });

  const direction = new THREE.Vector3()
    .subVectors(new THREE.Vector3(...endPos), new THREE.Vector3(...startPos))
    .normalize();
  
  const distance = new THREE.Vector3(...startPos).distanceTo(new THREE.Vector3(...endPos));

  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform float time;
    uniform vec3 color;
    varying vec2 vUv;
    
    void main() {
      float flow = sin(vUv.x * 20.0 - time * 5.0) * 0.5 + 0.5;
      float alpha = flow * (1.0 - vUv.x) * vUv.x * 2.0;
      gl_FragColor = vec4(color, alpha);
    }
  `;

  return (
    <group>
      <mesh
        ref={streamRef}
        position={[
          (startPos[0] + endPos[0]) / 2,
          (startPos[1] + endPos[1]) / 2,
          (startPos[2] + endPos[2]) / 2,
        ]}
        lookAt={new THREE.Vector3(...endPos)}
      >
        <cylinderGeometry args={[0.01, 0.01, distance, 8]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{
            time: { value: 0 },
            color: { value: new THREE.Color(color) },
          }}
          transparent
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

// Holographic UI panel in 3D space
export const HolographicPanel: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  children: React.ReactNode;
}> = ({ 
  position, 
  rotation = [0, 0, 0], 
  width = 4, 
  height = 3, 
  children 
}) => {
  const panelRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (panelRef.current) {
      // Subtle floating animation
      panelRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={panelRef} position={position} rotation={rotation}>
      {/* Panel background */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          color="#000033"
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* Holographic border */}
      <lineSegments>
        <edgesGeometry args={[new THREE.PlaneGeometry(width, height)]} />
        <lineBasicMaterial color="#00D9FF" />
      </lineSegments>
      
      {/* Corner markers */}
      {[
        [-width/2, height/2, 0],
        [width/2, height/2, 0],
        [width/2, -height/2, 0],
        [-width/2, -height/2, 0],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#00D9FF" />
        </mesh>
      ))}
      
      {/* Content area */}
      <group position={[0, 0, 0.01]}>
        {children}
      </group>
    </group>
  );
};