'use client';

import React, { Suspense, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Text, 
  Sphere, 
  Box, 
  Plane,
  Environment,
  Sparkles,
  Float,
  Html,
  Cylinder,
  Torus
} from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { Employee, Department } from '@/types';
import { ParticleSystem, DataOrb, DataStream, HolographicPanel } from './ParticleSystem';

interface Office3DProps {
  employees: Employee[];
  departments: Department[];
  className?: string;
}

// Enhanced Weather Effect System
const WeatherEffect: React.FC<{
  type: 'rain' | 'snow' | 'none';
  intensity?: number;
}> = ({ type, intensity = 0.3 }) => {
  const particlesRef = useRef<THREE.Points>(null);
  const count = Math.floor(500 * intensity);

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 1] = Math.random() * 50 + 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
      
      if (type === 'rain') {
        vel[i * 3] = (Math.random() - 0.5) * 0.1;
        vel[i * 3 + 1] = -Math.random() * 2 - 1;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
      } else if (type === 'snow') {
        vel[i * 3] = (Math.random() - 0.5) * 0.2;
        vel[i * 3 + 1] = -Math.random() * 0.5 - 0.1;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
      }
    }
    
    return { positions: pos, velocities: vel };
  }, [count, type]);

  useFrame(() => {
    if (particlesRef.current && type !== 'none') {
      const posArray = particlesRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < count; i++) {
        posArray[i * 3] += velocities[i * 3];
        posArray[i * 3 + 1] += velocities[i * 3 + 1];
        posArray[i * 3 + 2] += velocities[i * 3 + 2];
        
        if (posArray[i * 3 + 1] < 0) {
          posArray[i * 3] = (Math.random() - 0.5) * 100;
          posArray[i * 3 + 1] = Math.random() * 10 + 50;
          posArray[i * 3 + 2] = (Math.random() - 0.5) * 100;
        }
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  if (type === 'none') return null;

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={type === 'rain' ? '#87CEEB' : '#FFFFFF'}
        size={type === 'rain' ? 0.1 : 0.2}
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
};

// Camera Controller Component
const CameraController: React.FC<{
  focusPoint: [number, number, number] | null;
}> = ({ focusPoint }) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControls>(null);

  React.useEffect(() => {
    if (focusPoint && controlsRef.current) {
      // Smoothly move camera target to focus point
      controlsRef.current.target.set(...focusPoint);
      controlsRef.current.update();
    } else if (controlsRef.current) {
      // Reset to default target
      controlsRef.current.target.set(0, 2, 0);
      controlsRef.current.update();
    }
  }, [focusPoint]);

  return (
    <OrbitControls 
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={10}
      maxDistance={80}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 8}
      enableDamping={true}
      dampingFactor={0.05}
      autoRotate={false}
      autoRotateSpeed={0.2}
      target={[0, 2, 0]}
      maxAzimuthAngle={Infinity}
      minAzimuthAngle={-Infinity}
      screenSpacePanning={false}
      panSpeed={0.8}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
    />
  );
};
const SmartLighting: React.FC<{
  focusPoint: [number, number, number] | null;
  intensity?: number;
}> = ({ focusPoint, intensity = 1 }) => {
  const lightRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  useFrame(() => {
    if (lightRef.current && targetRef.current) {
      if (focusPoint) {
        targetRef.current.position.lerp(
          new THREE.Vector3(...focusPoint),
          0.05
        );
        lightRef.current.intensity = Math.min(intensity * 2, 3);
      } else {
        lightRef.current.intensity = intensity;
      }
    }
  });

  return (
    <>
      <spotLight
        ref={lightRef}
        position={[20, 30, 20]}
        target={targetRef.current || undefined}
        angle={0.3}
        penumbra={0.2}
        intensity={intensity}
        color="#FFFFFF"
        castShadow
      />
      <object3D ref={targetRef} position={[0, 0, 0]} />
    </>
  );
};

// Scene Bounds Component to prevent infinite expansion
const SceneBounds: React.FC = () => {
  return (
    <>
      {/* Invisible boundary walls to contain the scene */}
      <Box args={[0.1, 20, 80]} position={[40, 10, 0]}>
        <meshBasicMaterial transparent opacity={0} />
      </Box>
      <Box args={[0.1, 20, 80]} position={[-40, 10, 0]}>
        <meshBasicMaterial transparent opacity={0} />
      </Box>
      <Box args={[80, 20, 0.1]} position={[0, 10, 40]}>
        <meshBasicMaterial transparent opacity={0} />
      </Box>
      <Box args={[80, 20, 0.1]} position={[0, 10, -40]}>
        <meshBasicMaterial transparent opacity={0} />
      </Box>
      <Box args={[80, 0.1, 80]} position={[0, 25, 0]}>
        <meshBasicMaterial transparent opacity={0} />
      </Box>
    </>
  );
};

// Enhanced 3D Office Building Component
const OfficeBuilding: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  department: string;
  employeeCount: number;
  onClick: () => void;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (hovered: boolean) => void;
}> = ({ position, size, department, employeeCount, onClick, isHovered, isSelected, onHover }) => {
  const buildingRef = useRef<THREE.Group>(null);
  const [animationPhase] = useState(Math.random() * Math.PI * 2);

  useFrame((state, delta) => {
    if (buildingRef.current) {
      // Enhanced floating animation
      const baseFloat = Math.sin(state.clock.elapsedTime * 0.5 + animationPhase) * 0.1;
      buildingRef.current.position.y = position[1] + baseFloat;
      
      // Dynamic scaling based on interaction
      const targetScale = isSelected ? 1.15 : isHovered ? 1.08 : 1;
      buildingRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
      
      // Rotation animation when selected
      if (isSelected) {
        buildingRef.current.rotation.y += delta * 0.8;
      } else {
        buildingRef.current.rotation.y += delta * 0.1;
      }
    }
  });

  const departmentColors = {
    'Engineering': '#00D9FF',
    'Design': '#B800FF',
    'Marketing': '#00FF9F',
    'HR': '#FFFF00',
    'Sales': '#FF0080',
    'Finance': '#FF6B00',
    'Operations': '#00FFD9',
    'Legal': '#9F00FF',
  };

  const buildingColor = departmentColors[department as keyof typeof departmentColors] || '#FFFFFF';
  const emissiveIntensity = isSelected ? 0.6 : isHovered ? 0.4 : 0.15;

  return (
    <group 
      ref={buildingRef} 
      position={position}
      onClick={onClick}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      {/* Main Building with enhanced visuals */}
      <Box args={size}>
        <meshStandardMaterial
          color={buildingColor}
          emissive={buildingColor}
          emissiveIntensity={emissiveIntensity}
          transparent
          opacity={0.85}
          roughness={isSelected ? 0.1 : 0.4}
          metalness={0.4}
        />
      </Box>
      
      {/* Multiple glow layers for depth */}
      <Box args={[size[0] * 1.05, size[1] * 1.05, size[2] * 1.05]}>
        <meshBasicMaterial
          color={buildingColor}
          transparent
          opacity={isHovered || isSelected ? 0.25 : 0.08}
        />
      </Box>
      
      <Box args={[size[0] * 1.15, size[1] * 1.15, size[2] * 1.15]}>
        <meshBasicMaterial
          color={buildingColor}
          transparent
          opacity={isSelected ? 0.15 : 0.04}
        />
      </Box>
      
      {/* Holographic Department Label */}
      <Text
        position={[0, size[1] / 2 + 0.8, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="bottom"
        outlineWidth={0.02}
        outlineColor={buildingColor}
      >
        {department}
      </Text>
      
      {/* Employee Count */}
      <Text
        position={[0, -size[1] / 2 - 0.4, 0]}
        fontSize={0.25}
        color={buildingColor}
        anchorX="center"
        anchorY="top"
      >
        {employeeCount} employees
      </Text>
      
      {/* Productivity indicator ring */}
      <Torus 
        args={[size[0] * 0.7, 0.05, 8, 20]} 
        position={[0, size[1] / 2 + 0.3, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial
          color={buildingColor}
          emissive={buildingColor}
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </Torus>
      
      {/* Enhanced animated windows */}
      {Array.from({ length: 12 }, (_, i) => {
        const row = Math.floor(i / 4);
        const col = i % 4;
        
        return (
          <Box 
            key={i} 
            args={[0.15, 0.3, 0.05]} 
            position={[
              size[0] / 2 + 0.02,
              -size[1] / 2 + 0.8 + row * 0.8,
              -size[2] / 2 + 0.5 + col * 0.5
            ]}
          >
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FFFFFF"
              emissiveIntensity={Math.random() > 0.7 ? 0.5 : 0.1}
            />
          </Box>
        );
      })}
      
      {/* Data transmission antenna */}
      <Cylinder 
        args={[0.02, 0.02, 0.6]} 
        position={[0, size[1] / 2 + 0.6, 0]}
      >
        <meshStandardMaterial 
          color={buildingColor}
          emissive={buildingColor}
          emissiveIntensity={0.4}
        />
      </Cylinder>
      
      {/* Selection effects */}
      {isSelected && (
        <>
          <Cylinder 
            args={[size[0] * 0.6, size[0] * 0.6, 0.1]} 
            position={[0, -size[1] / 2 - 0.05, 0]}
          >
            <meshBasicMaterial 
              color={buildingColor}
              transparent
              opacity={0.6}
            />
          </Cylinder>
          
          {/* Energy beams */}
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            return (
              <Cylinder
                key={i}
                args={[0.008, 0.008, 6]}
                position={[
                  Math.cos(angle) * size[0] * 0.8,
                  size[1] / 2,
                  Math.sin(angle) * size[2] * 0.8
                ]}
                rotation={[Math.PI / 2, 0, angle]}
              >
                <meshBasicMaterial
                  color={buildingColor}
                  transparent
                  opacity={0.3}
                />
              </Cylinder>
            );
          })}
        </>
      )}
    </group>
  );
};

// Enhanced Employee3D with improved animations
const Employee3D: React.FC<{
  employee: Employee;
  position: [number, number, number];
  isSelected: boolean;
  onClick: () => void;
  department: string;
}> = ({ employee, position, isSelected, onClick, department }) => {
  const avatarRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (avatarRef.current) {
      // Enhanced floating animation based on performance
      const personalityFactor = employee.performance.overall / 100;
      const baseFloat = Math.sin(state.clock.elapsedTime * (1 + personalityFactor) + position[0]) * 0.15;
      
      avatarRef.current.position.y = position[1] + baseFloat;
      
      // Enhanced rotation when selected
      if (isSelected) {
        avatarRef.current.rotation.y += 0.03 * personalityFactor;
      } else {
        avatarRef.current.rotation.y += 0.005;
      }
      
      // Dynamic scaling with smooth transitions
      const targetScale = isSelected ? 1.6 : hovered ? 1.4 : 1;
      avatarRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
    }
  });

  const statusColors = {
    'active': '#00FF9F',
    'inactive': '#FF0080',
    'on_leave': '#FFFF00',
    'terminated': '#666666'
  };

  const statusColor = statusColors[employee.status] || '#FFFFFF';
  const performanceColor = employee.performance.overall > 80 ? '#00FF9F' : 
                          employee.performance.overall > 60 ? '#FFFF00' : '#FF0080';

  return (
    <group 
      ref={avatarRef} 
      position={position}
      onClick={onClick}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Core Avatar Sphere */}
      <Sphere args={[0.35, 32, 32]}>
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={hovered || isSelected ? 0.6 : 0.3}
          transparent
          opacity={0.9}
          roughness={0.3}
          metalness={0.1}
        />
      </Sphere>
      
      {/* Status rings */}
      {[0.5, 0.7, 0.9].map((radius, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius, radius + 0.05, 24]} />
          <meshBasicMaterial
            color={i === 0 ? statusColor : i === 1 ? performanceColor : '#00D9FF'}
            transparent
            opacity={(0.6 - i * 0.15) * (hovered || isSelected ? 1.8 : 1)}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      
      // Skill indicators as orbiting particles
      {employee.skills.slice(0, 4).map((skill, i) => {
        const angle = (i / 4) * Math.PI * 2;
        const radius = 1.2;
        
        return (
          <Sphere 
            key={i}
            args={[0.05]} 
            position={[
              Math.cos(angle) * radius,
              Math.sin(i) * 0.2,
              Math.sin(angle) * radius
            ]}
          >
            <meshStandardMaterial 
              color={performanceColor}
              emissive={performanceColor}
              emissiveIntensity={skill.level / 100}
            />
          </Sphere>
        );
      })}
      
      {/* Enhanced info display */}
      {(hovered || isSelected) && (
        <>
          <Text
            position={[0, 1.2, 0]}
            fontSize={0.18}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.01}
            outlineColor={statusColor}
          >
            {`${employee.firstName} ${employee.lastName}`}
          </Text>
          
          <Text
            position={[0, 0.9, 0]}
            fontSize={0.12}
            color={statusColor}
            anchorX="center"
            anchorY="middle"
          >
            {employee.position}
          </Text>
          
          <Text
            position={[0, 0.6, 0]}
            fontSize={0.1}
            color={performanceColor}
            anchorX="center"
            anchorY="middle"
          >
            {`Performance: ${employee.performance.overall}%`}
          </Text>
        </>
      )}
      
      {/* Performance indicator */}
      <DataOrb
        position={[0, 1.5, 0]}
        data={employee.performance.overall}
        label="Performance"
        color={performanceColor}
      />
      
      {/* Status beacon */}
      <Cylinder args={[0.02, 0.02, 0.4]} position={[0, 2, 0]}>
        <meshStandardMaterial 
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={0.8}
        />
      </Cylinder>
      
      {/* Activity pulses for active employees */}
      {employee.status === 'active' && (
        <>
          <Sphere args={[0.8]} position={[0, 0, 0]}>
            <meshBasicMaterial
              color={statusColor}
              transparent
              opacity={0.1}
            />
          </Sphere>
          <Sphere args={[1.2]} position={[0, 0, 0]}>
            <meshBasicMaterial
              color={statusColor}
              transparent
              opacity={0.05}
            />
          </Sphere>
        </>
      )}
      
      {/* Selection glow and effects */}
      {isSelected && (
        <>
          <Sphere args={[1.8]} position={[0, 0, 0]}>
            <meshBasicMaterial
              color={statusColor}
              transparent
              opacity={0.2}
            />
          </Sphere>
          
          {/* Energy sparks */}
          {Array.from({ length: 6 }, (_, i) => {
            const sparkAngle = (i / 6) * Math.PI * 2;
            const sparkRadius = 2;
            
            return (
              <Sphere
                key={i}
                args={[0.03]}
                position={[
                  Math.cos(sparkAngle) * sparkRadius,
                  Math.sin(i) * 0.5,
                  Math.sin(sparkAngle) * sparkRadius
                ]}
              >
                <meshStandardMaterial
                  color={statusColor}
                  emissive={statusColor}
                  emissiveIntensity={1}
                />
              </Sphere>
            );
          })}
        </>
      )}
    </group>
  );
};

// Holographic UI Overlay
const HolographicUI: React.FC<{
  selectedEmployee: Employee | null;
  selectedDepartment: string | null;
  totalEmployees: number;
  departments: Department[];
}> = ({ selectedEmployee, selectedDepartment, totalEmployees, departments }) => {
  return (
    <group position={[8, 4, 8]}>
      <HolographicPanel
        position={[0, 0, 0]}
        rotation={[0, -Math.PI / 4, 0]}
        width={4}
        height={3}
      >
        {selectedEmployee ? (
          <group>
            <Text position={[0, 1, 0]} fontSize={0.2} color="#00D9FF" anchorX="center">
              {`${selectedEmployee.firstName} ${selectedEmployee.lastName}`}
            </Text>
            <Text position={[0, 0.5, 0]} fontSize={0.15} color="white" anchorX="center">
              {selectedEmployee.position}
            </Text>
            <Text position={[0, 0, 0]} fontSize={0.12} color="#00FF9F" anchorX="center">
              {`Performance: ${selectedEmployee.performance.overall}%`}
            </Text>
          </group>
        ) : (
          <group>
            <Text position={[0, 1, 0]} fontSize={0.2} color="#00D9FF" anchorX="center">
              Office Overview
            </Text>
            <Text position={[0, 0, 0]} fontSize={0.12} color="#00FF9F" anchorX="center">
              {`Total Employees: ${totalEmployees}`}
            </Text>
          </group>
        )}
      </HolographicPanel>
    </group>
  );
};

// Main 3D Office Scene
const Office3DScene: React.FC<{
  employees: Employee[];
  departments: Department[];
  selectedEmployee: string | null;
  selectedDepartment: string | null;
  onEmployeeSelect: (id: string) => void;
  onDepartmentSelect: (name: string) => void;
  weatherType: 'rain' | 'snow' | 'none';
}> = ({ employees, departments, selectedEmployee, selectedDepartment, onEmployeeSelect, onDepartmentSelect, weatherType = 'none' }) => {
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);
  const [focusPoint, setFocusPoint] = useState<[number, number, number] | null>(null);

  // Generate building positions
  const buildingPositions = useMemo(() => {
    return departments.map((dept, index) => {
      const cols = 3;
      const spacing = 6;
      const col = index % cols;
      const row = Math.floor(index / cols);
      const employeeCount = dept.employees.length;
      const buildingHeight = 1.5 + (employeeCount / 8);
      
      return {
        position: [(col - 1) * spacing, buildingHeight / 2, (row - 1) * spacing] as [number, number, number],
        size: [2.2, buildingHeight, 2.2] as [number, number, number],
        department: dept.name,
        employeeCount: employeeCount
      };
    });
  }, [departments]);

  // Position employees around buildings
  const employeePositions = useMemo(() => {
    return employees.map((employee) => {
      const deptBuilding = buildingPositions.find(b => b.department === employee.department);
      if (!deptBuilding) return [0, 1, 0] as [number, number, number];

      const radius = 3.5;
      const angle = Math.random() * Math.PI * 2;
      const offset = Math.random() * radius;
      
      return [
        deptBuilding.position[0] + Math.cos(angle) * offset,
        1.2,
        deptBuilding.position[2] + Math.sin(angle) * offset
      ] as [number, number, number];
    });
  }, [employees, buildingPositions]);

  return (
    <>
      {/* Enhanced Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[15, 15, 15]} color="#00D9FF" intensity={0.8} />
      <pointLight position={[-15, 15, -15]} color="#B800FF" intensity={0.6} />
      <SmartLighting focusPoint={focusPoint} intensity={1.2} />

      <Environment preset="night" />
      <ParticleSystem count={1500} color="#00D9FF" size={0.015} speed={0.4} opacity={0.5} />
      <WeatherEffect type={weatherType} intensity={0.3} />
      <SceneBounds />
      
      {/* Ground */}
      <Plane args={[60, 60]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#000044" transparent opacity={0.4} />
      </Plane>

      {/* Buildings */}
      {buildingPositions.map((building) => (
        <OfficeBuilding
          key={building.department}
          position={building.position}
          size={building.size}
          department={building.department}
          employeeCount={building.employeeCount}
          onClick={() => onDepartmentSelect(building.department)}
          isHovered={hoveredBuilding === building.department}
          isSelected={selectedDepartment === building.department}
          onHover={(hovered) => setHoveredBuilding(hovered ? building.department : null)}
        />
      ))}

      {/* Employees */}
      {employees.map((employee, index) => (
        <Employee3D
          key={employee.id}
          employee={employee}
          position={employeePositions[index]}
          isSelected={employee.id === selectedEmployee}
          onClick={() => onEmployeeSelect(employee.id)}
          department={employee.department}
        />
      ))}

      <HolographicUI
        selectedEmployee={employees.find(e => e.id === selectedEmployee) || null}
        selectedDepartment={selectedDepartment}
        totalEmployees={employees.length}
        departments={departments}
      />

      <Sparkles count={150} scale={[50, 15, 50]} size={3} speed={0.3} color="#00D9FF" />
      <CameraController focusPoint={focusPoint} />
    </>
  );
};

// Main Office3D Component
export const Office3D: React.FC<Office3DProps> = ({ employees, departments, className }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [weatherType, setWeatherType] = useState<'rain' | 'snow' | 'none'>('none');

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center z-50"
          >
            <div className="text-center">
              <div className="text-5xl font-bold text-neon-blue mb-6">Loading Enhanced 3D Office...</div>
              <div className="animate-spin w-20 h-20 border-4 border-neon-blue border-t-transparent rounded-full mx-auto mb-4"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,rgba(0,217,255,0.15),transparent_70%)]" />
      </div>

      <Canvas 
        camera={{ 
          position: [20, 15, 20], 
          fov: 50,
          near: 0.1,
          far: 1000
        }} 
        style={{ background: 'transparent' }} 
        shadows
        gl={{ 
          antialias: true, 
          alpha: true,
          preserveDrawingBuffer: true
        }}
      >
        <Suspense fallback={null}>
          <Office3DScene
            employees={employees}
            departments={departments}
            selectedEmployee={selectedEmployee}
            selectedDepartment={selectedDepartment}
            onEmployeeSelect={setSelectedEmployee}
            onDepartmentSelect={setSelectedDepartment}
            weatherType={weatherType}
          />
        </Suspense>
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-4 left-4 z-10">
        <motion.div 
          className="glass-strong rounded-xl p-4 max-w-sm"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h3 className="text-neon-blue font-bold mb-3 flex items-center text-lg">
            🏢 Enhanced 3D Interactive Office
          </h3>
          <p className="text-white/80 text-sm mb-3">
            Experience advanced 3D visualization with interactive elements
          </p>
          <div className="space-y-2 text-xs">
            <div className="text-neon-green">✨ {employees.length} Interactive Employees</div>
            <div className="text-neon-purple">🏢 {departments.length} Smart Buildings</div>
            <div className="text-cyan-400">⚡ Real-time Animations</div>
            <div className="text-neon-yellow">🌟 Enhanced Effects</div>
          </div>
        </motion.div>
      </div>

      <div className="absolute top-4 right-4 z-10">
        <motion.div 
          className="glass rounded-xl p-3"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="text-white/70 text-xs mb-2">Camera & Weather</div>
          <div className="flex flex-col space-y-2">
            {/* Camera Reset Button */}
            <button
              onClick={() => {
                // Reset camera position by triggering a re-render
                setSelectedEmployee(null);
                setSelectedDepartment(null);
                window.location.reload();
              }}
              className="px-2 py-1 rounded text-xs transition-all bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
              title="Reset camera view"
            >
              🎯 Reset View
            </button>
            {/* Weather Controls */}
            <div className="flex space-x-2">
              {(['none', 'rain', 'snow'] as const).map((weather) => (
                <button
                  key={weather}
                  onClick={() => setWeatherType(weather)}
                  className={`px-2 py-1 rounded text-xs transition-all ${
                    weatherType === weather 
                      ? 'bg-neon-blue text-white' 
                      : 'bg-white/10 text-white/60 hover:bg-white/20'
                  }`}
                >
                  {weather === 'none' ? '☀️' : weather === 'rain' ? '🌧️' : '❄️'}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-4 right-4 z-10">
        <motion.div 
          className="glass rounded-xl p-4 space-y-2"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="text-white/80 text-xs font-semibold mb-2">Enhanced Controls:</div>
          <div className="text-white/60 text-xs">🖱️ Drag to rotate view</div>
          <div className="text-white/60 text-xs">🔍 Scroll to zoom in/out</div>
          <div className="text-white/60 text-xs">🏢 Click buildings to explore</div>
          <div className="text-white/60 text-xs">👤 Click employees for details</div>
          <div className="text-white/60 text-xs">🌦️ Try weather effects above</div>
          <div className="text-white/60 text-xs">🎯 Use Reset View if camera drifts</div>
        </motion.div>
      </div>
    </div>
  );
};
