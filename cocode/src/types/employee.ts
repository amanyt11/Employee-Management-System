export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  position: string;
  department: string;
  managerId?: string;
  avatar?: string;
  hireDate: Date;
  salary: number;
  performance: PerformanceMetrics;
  skills: Skill[];
  location: OfficeLocation;
  status: EmployeeStatus;
  projects: string[];
}

export interface PerformanceMetrics {
  overall: number; // 0-100
  productivity: number;
  teamwork: number;
  innovation: number;
  leadership: number;
  communication: number;
  lastReviewDate: Date;
  goals: Goal[];
}

export interface Skill {
  name: string;
  level: number; // 1-10
  category: SkillCategory;
  verified: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  progress: number; // 0-100
  deadline: Date;
  priority: Priority;
}

export interface OfficeLocation {
  floor: number;
  section: string;
  deskNumber?: string;
  coordinates: {
    x: number;
    y: number;
    z: number;
  };
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string[];
  deadline: Date;
  priority: Priority;
  status: TaskStatus;
  estimatedHours: number;
  actualHours?: number;
  dependencies: string[];
  tags: string[];
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  budget: number;
  location: string;
  employees: string[];
  performance: DepartmentMetrics;
}

export interface DepartmentMetrics {
  productivity: number;
  satisfaction: number;
  retention: number;
  growth: number;
}

export enum EmployeeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ON_LEAVE = 'on_leave',
  TERMINATED = 'terminated'
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  REVIEW = 'review',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum SkillCategory {
  TECHNICAL = 'technical',
  SOFT_SKILLS = 'soft_skills',
  LEADERSHIP = 'leadership',
  DOMAIN_EXPERTISE = 'domain_expertise'
}

export interface SearchFilters {
  department?: string;
  position?: string;
  skills?: string[];
  performanceRange?: [number, number];
  salaryRange?: [number, number];
  location?: string;
  status?: EmployeeStatus;
}

export interface AnalyticsData {
  departmentPerformance: DepartmentMetrics[];
  employeeTrends: TrendData[];
  taskMetrics: TaskMetrics;
  organizationHealth: OrganizationHealth;
}

export interface TrendData {
  period: string;
  productivity: number;
  satisfaction: number;
  turnover: number;
}

export interface TaskMetrics {
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  averageCompletionTime: number;
  tasksByPriority: Record<Priority, number>;
}

export interface OrganizationHealth {
  overallScore: number;
  indicators: {
    productivity: number;
    satisfaction: number;
    retention: number;
    growth: number;
    communication: number;
  };
}