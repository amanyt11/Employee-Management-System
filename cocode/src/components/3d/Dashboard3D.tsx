'use client';

import React, { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Sphere, Box, Plane, useTexture } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { Employee } from '@/types';

interface DashboardSceneProps {
  employees: Employee[];
  selectedEmployee: string | null;
  onEmployeeSelect: (id: string) => void;
}

// Floating data nodes representing employees
const EmployeeNode: React.FC<{
  employee: Employee;
  position: [number, number, number];
  isSelected: boolean;
  onClick: () => void;
}> = ({ employee, position, isSelected, onClick }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.2;
      
      // Rotation animation
      meshRef.current.rotation.y += 0.01;
      
      // Scale animation on hover
      const targetScale = hovered || isSelected ? 1.3 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  const nodeColor = isSelected 
    ? '#00D9FF' 
    : hovered 
    ? '#B800FF' 
    : employee.performance.overall > 80 
    ? '#00FF9F' 
    : employee.performance.overall > 60 
    ? '#FFFF00' 
    : '#FF0080';

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[0.5, 32, 32]}
        onClick={onClick}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <meshStandardMaterial 
          color={nodeColor}
          emissive={nodeColor}
          emissiveIntensity={hovered || isSelected ? 0.3 : 0.1}
          transparent
          opacity={0.8}
        />
      </Sphere>
      
      {/* Glow effect */}
      <Sphere args={[0.6, 16, 16]}>
        <meshBasicMaterial 
          color={nodeColor}
          transparent
          opacity={hovered || isSelected ? 0.2 : 0.05}
        />
      </Sphere>
      
      {/* Employee name label */}
      {(hovered || isSelected) && (
        <Text
          position={[0, 1, 0]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {`${employee.firstName} ${employee.lastName}`}
        </Text>
      )}
    </group>
  );
};

// Animated connection lines between employees
const ConnectionLine: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  animated?: boolean;
}> = ({ start, end, animated = true }) => {
  const lineRef = useRef<THREE.BufferGeometry>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (materialRef.current && animated) {
      materialRef.current.uniforms.time.value = state.clock.elapsedTime;
    }
  });

  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)];

  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform float time;
    varying vec2 vUv;
    
    void main() {
      float alpha = sin(vUv.x * 10.0 - time * 3.0) * 0.5 + 0.5;
      gl_FragColor = vec4(0.0, 0.85, 1.0, alpha * 0.6);
    }
  `;

  return (
    <line>
      <bufferGeometry ref={lineRef}>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(points.flatMap(p => [p.x, p.y, p.z])), 3]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          time: { value: 0 }
        }}
        transparent
      />
    </line>
  );
};

// Holographic information panel
const InfoPanel: React.FC<{
  employee: Employee | null;
  position: [number, number, number];
}> = ({ employee, position }) => {
  if (!employee) return null;

  return (
    <group position={position}>
      <Plane args={[3, 2]}>
        <meshBasicMaterial 
          color="#000033"
          transparent
          opacity={0.7}
        />
      </Plane>
      
      <Text
        position={[0, 0.5, 0.01]}
        fontSize={0.15}
        color="#00D9FF"
        anchorX="center"
        anchorY="middle"
      >
        {`${employee.firstName} ${employee.lastName}`}
      </Text>
      
      <Text
        position={[0, 0.2, 0.01]}
        fontSize={0.1}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {employee.position}
      </Text>
      
      <Text
        position={[0, -0.1, 0.01]}
        fontSize={0.08}
        color="#00FF9F"
        anchorX="center"
        anchorY="middle"
      >
        {`Performance: ${employee.performance.overall}%`}
      </Text>
      
      <Text
        position={[0, -0.3, 0.01]}
        fontSize={0.08}
        color="#B800FF"
        anchorX="center"
        anchorY="middle"
      >
        {`Department: ${employee.department}`}
      </Text>
    </group>
  );
};

// Background grid and effects
const BackgroundGrid: React.FC = () => {
  const gridRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={gridRef}>
      {/* Grid lines */}
      {Array.from({ length: 21 }, (_, i) => (
        <React.Fragment key={i}>
          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[new Float32Array([
                  -10 + i, 0, -10,
                  -10 + i, 0, 10
                ]), 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#00D9FF" opacity={0.1} transparent />
          </line>
          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[new Float32Array([
                  -10, 0, -10 + i,
                  10, 0, -10 + i
                ]), 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#00D9FF" opacity={0.1} transparent />
          </line>
        </React.Fragment>
      ))}
    </group>
  );
};

// Main 3D scene component
const DashboardScene: React.FC<DashboardSceneProps> = ({ 
  employees, 
  selectedEmployee, 
  onEmployeeSelect 
}) => {
  const { camera } = useThree();
  
  // Position employees in 3D space using a spiral pattern
  const employeePositions = employees.map((_, index) => {
    const radius = 5 + (index % 3) * 2;
    const angle = (index * 0.8) % (Math.PI * 2);
    const height = Math.sin(index * 0.5) * 3;
    return [
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius
    ] as [number, number, number];
  });

  // Find connections based on reporting relationships
  const connections = employees.flatMap((employee, index) => {
    if (!employee.managerId) return [];
    
    const managerIndex = employees.findIndex(e => e.id === employee.managerId);
    if (managerIndex === -1) return [];
    
    return [{
      start: employeePositions[index],
      end: employeePositions[managerIndex]
    }];
  });

  const selectedEmployeeData = employees.find(e => e.id === selectedEmployee);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} color="#00D9FF" intensity={0.5} />
      <pointLight position={[-10, -10, -10]} color="#B800FF" intensity={0.3} />
      
      {/* Background effects */}
      <BackgroundGrid />
      
      {/* Employee nodes */}
      {employees.map((employee, index) => (
        <EmployeeNode
          key={employee.id}
          employee={employee}
          position={employeePositions[index]}
          isSelected={employee.id === selectedEmployee}
          onClick={() => onEmployeeSelect(employee.id)}
        />
      ))}
      
      {/* Connection lines */}
      {connections.map((connection, index) => (
        <ConnectionLine
          key={index}
          start={connection.start}
          end={connection.end}
        />
      ))}
      
      {/* Information panel */}
      <InfoPanel
        employee={selectedEmployeeData || null}
        position={[8, 3, 0]}
      />
      
      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={50}
      />
    </>
  );
};

// Main 3D Dashboard component
export const Dashboard3D: React.FC<{
  employees: Employee[];
  className?: string;
}> = ({ employees, className }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Loading fallback */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 bg-matrix-bg opacity-30" />
      </div>
      
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [15, 10, 15], fov: 60 }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <DashboardScene
            employees={employees}
            selectedEmployee={selectedEmployee}
            onEmployeeSelect={setSelectedEmployee}
          />
        </Suspense>
      </Canvas>
      
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 z-10">
        <motion.div 
          className="glass-strong rounded-xl p-4"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-neon-blue font-bold mb-2">3D Organization View</h3>
          <p className="text-white/70 text-sm">
            Click on nodes to view employee details
          </p>
          <p className="text-white/50 text-xs mt-1">
            Total Employees: {employees.length}
          </p>
        </motion.div>
      </div>
      
      {/* Controls */}
      <div className="absolute bottom-4 right-4 z-10">
        <motion.div 
          className="glass rounded-xl p-3 space-y-2"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="text-white/70 text-xs">Controls:</div>
          <div className="text-white/50 text-xs">• Drag to rotate</div>
          <div className="text-white/50 text-xs">• Scroll to zoom</div>
          <div className="text-white/50 text-xs">• Click nodes to select</div>
        </motion.div>
      </div>
    </div>
  );
};