export * from './employee';

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Color {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface ThemeConfig {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  error: string;
  success: string;
  warning: string;
}

export interface AnimationConfig {
  duration: number;
  easing: string;
  delay?: number;
}

export interface Node3D {
  id: string;
  position: Vector3D;
  color: Color;
  size: number;
  label: string;
  connections: string[];
  data?: unknown;
}

export interface Graph3D {
  nodes: Node3D[];
  edges: Edge3D[];
}

export interface Edge3D {
  from: string;
  to: string;
  weight?: number;
  color?: Color;
  animated?: boolean;
}