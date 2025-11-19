import { Employee, EmployeeStatus, Priority, SkillCategory, Task, TaskStatus, Department } from '@/types';

// Helper function to generate random dates
const getRandomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to generate deterministic performance metrics
const getRandomPerformance = (seed: number) => {
  // Simple deterministic pseudo-random number generator
  const seededRandom = (s: number) => {
    s = Math.sin(s) * 10000;
    return s - Math.floor(s);
  };
  
  return {
    overall: Math.floor(seededRandom(seed) * 40) + 60, // 60-99
    productivity: Math.floor(seededRandom(seed + 1) * 40) + 60,
    teamwork: Math.floor(seededRandom(seed + 2) * 40) + 60,
    innovation: Math.floor(seededRandom(seed + 3) * 40) + 60,
    leadership: Math.floor(seededRandom(seed + 4) * 40) + 60,
    communication: Math.floor(seededRandom(seed + 5) * 40) + 60,
    lastReviewDate: getRandomDate(new Date('2023-01-01'), new Date('2024-06-01')),
    goals: [],
  };
};

// Helper function to generate deterministic skills
const getRandomSkills = (seed: number, count: number = 4) => {
  // Simple deterministic pseudo-random number generator
  const seededRandom = (s: number) => {
    s = Math.sin(s) * 10000;
    return s - Math.floor(s);
  };
  
  const skillNames = [
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'C#', 'PHP',
    'SQL', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes', 'Git', 'Figma',
    'Leadership', 'Communication', 'Problem Solving', 'Teamwork', 'Project Management',
    'Agile', 'Scrum', 'DevOps', 'CI/CD', 'Testing', 'UX Design', 'Data Analysis'
  ];
  
  const categories = [
    SkillCategory.TECHNICAL,
    SkillCategory.SOFT_SKILLS,
    SkillCategory.LEADERSHIP,
    SkillCategory.DOMAIN_EXPERTISE
  ];
  
  const skills = [];
  for (let i = 0; i < count; i++) {
    const randomSkill = skillNames[Math.floor(seededRandom(seed + i) * skillNames.length)];
    const randomCategory = categories[Math.floor(seededRandom(seed + i + 100) * categories.length)];
    skills.push({
      name: randomSkill,
      level: Math.floor(seededRandom(seed + i + 200) * 10) + 1, // 1-10
      category: randomCategory,
      verified: seededRandom(seed + i + 300) > 0.3 // 70% chance of being verified
    });
  }
  return skills;
};

// Helper function to generate deterministic location
const getRandomLocation = (seed: number, floor: number, section: string) => ({
  floor,
  section,
  deskNumber: `${section.charAt(0)}${Math.floor(Math.sin(seed) * 10000) % 100 + 1}`,
  coordinates: {
    x: Math.floor(Math.sin(seed + 1) * 10000) % 20 - 10,
    y: Math.floor(Math.sin(seed + 2) * 10000) % 10,
    z: Math.floor(Math.sin(seed + 3) * 10000) % 20 - 10
  }
});

// Departments and positions
const departments = [
  { name: 'Executive', positions: ['CEO', 'COO', 'CFO', 'CMO', 'CTO'] },
  { name: 'Technology', positions: ['Software Engineer', 'Senior Developer', 'Tech Lead', 'Architect', 'DevOps Engineer', 'QA Engineer'] },
  { name: 'Design', positions: ['UX Designer', 'UI Designer', 'Graphic Designer', 'Design Lead', 'Product Designer'] },
  { name: 'Product', positions: ['Product Manager', 'Product Owner', 'Product Analyst', 'Product Lead'] },
  { name: 'Analytics', positions: ['Data Scientist', 'Data Analyst', 'Business Analyst', 'Analytics Lead'] },
  { name: 'Marketing', positions: ['Marketing Specialist', 'Marketing Manager', 'Content Creator', 'SEO Specialist'] },
  { name: 'Sales', positions: ['Sales Representative', 'Account Manager', 'Sales Manager', 'Business Development'] },
  { name: 'HR', positions: ['HR Specialist', 'HR Manager', 'Recruiter', 'Training Coordinator'] },
  { name: 'Finance', positions: ['Financial Analyst', 'Accountant', 'Finance Manager', 'Controller'] },
  { name: 'Operations', positions: ['Operations Manager', 'Project Manager', 'Process Analyst', 'Operations Lead'] }
];

// First names and last names for generating employees
const firstNames = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth',
  'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen',
  'Christopher', 'Nancy', 'Daniel', 'Lisa', 'Matthew', 'Betty', 'Anthony', 'Helen', 'Mark', 'Sandra',
  'Donald', 'Donna', 'Steven', 'Carol', 'Paul', 'Ruth', 'Andrew', 'Sharon', 'Joshua', 'Michelle'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores'
];

// Generate employees for each department
const generateEmployees = () => {
  const employees: Employee[] = [];
  let idCounter = 1;
  
  // Add the original employees first
  employees.push(
    {
      id: 'emp-001',
      firstName: 'Alex',
      lastName: 'Chen',
      email: 'alex.chen@company.com',
      position: 'CEO',
      department: 'Executive',
      avatar: '',
      hireDate: new Date('2020-01-15'),
      salary: 250000,
      performance: {
        overall: 95,
        productivity: 92,
        teamwork: 98,
        innovation: 96,
        leadership: 99,
        communication: 94,
        lastReviewDate: new Date('2024-06-01'),
        goals: [
          {
            id: 'goal-001',
            title: 'Q4 Revenue Growth',
            description: 'Achieve 25% revenue growth in Q4',
            progress: 78,
            deadline: new Date('2024-12-31'),
            priority: Priority.CRITICAL,
          },
        ],
      },
      skills: [
        { name: 'Leadership', level: 10, category: SkillCategory.LEADERSHIP, verified: true },
        { name: 'Strategic Planning', level: 9, category: SkillCategory.LEADERSHIP, verified: true },
        { name: 'Business Development', level: 9, category: SkillCategory.DOMAIN_EXPERTISE, verified: true },
      ],
      location: {
        floor: 10,
        section: 'Executive',
        deskNumber: 'E001',
        coordinates: { x: 0, y: 0, z: 0 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-001', 'proj-002'],
    },
    {
      id: 'emp-002',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@company.com',
      position: 'CTO',
      department: 'Technology',
      managerId: 'emp-001',
      avatar: '',
      hireDate: new Date('2020-03-01'),
      salary: 200000,
      performance: {
        overall: 92,
        productivity: 94,
        teamwork: 89,
        innovation: 98,
        leadership: 91,
        communication: 87,
        lastReviewDate: new Date('2024-06-01'),
        goals: [
          {
            id: 'goal-002',
            title: 'Tech Stack Modernization',
            description: 'Lead the migration to cloud-native architecture',
            progress: 65,
            deadline: new Date('2024-11-30'),
            priority: Priority.HIGH,
          },
        ],
      },
      skills: [
        { name: 'Cloud Architecture', level: 9, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'DevOps', level: 8, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Team Leadership', level: 8, category: SkillCategory.LEADERSHIP, verified: true },
        { name: 'System Design', level: 9, category: SkillCategory.TECHNICAL, verified: true },
      ],
      location: {
        floor: 8,
        section: 'Technology',
        deskNumber: 'T001',
        coordinates: { x: 5, y: 0, z: 3 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-003', 'proj-004'],
    },
    {
      id: 'emp-003',
      firstName: 'Marcus',
      lastName: 'Rodriguez',
      email: 'marcus.rodriguez@company.com',
      position: 'Senior Developer',
      department: 'Technology',
      managerId: 'emp-002',
      avatar: '',
      hireDate: new Date('2021-06-15'),
      salary: 120000,
      performance: {
        overall: 88,
        productivity: 91,
        teamwork: 85,
        innovation: 89,
        leadership: 82,
        communication: 86,
        lastReviewDate: new Date('2024-05-15'),
        goals: [
          {
            id: 'goal-003',
            title: 'AI Integration',
            description: 'Implement AI features in the main product',
            progress: 45,
            deadline: new Date('2024-10-15'),
            priority: Priority.HIGH,
          },
        ],
      },
      skills: [
        { name: 'React', level: 9, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'TypeScript', level: 8, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Machine Learning', level: 7, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Node.js', level: 8, category: SkillCategory.TECHNICAL, verified: true },
      ],
      location: {
        floor: 7,
        section: 'Development',
        deskNumber: 'D015',
        coordinates: { x: -3, y: 2, z: 5 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-005', 'proj-006'],
    },
    {
      id: 'emp-004',
      firstName: 'Emily',
      lastName: 'Zhang',
      email: 'emily.zhang@company.com',
      position: 'UX Designer',
      department: 'Design',
      managerId: 'emp-002',
      avatar: '',
      hireDate: new Date('2022-01-10'),
      salary: 95000,
      performance: {
        overall: 85,
        productivity: 87,
        teamwork: 92,
        innovation: 88,
        leadership: 78,
        communication: 91,
        lastReviewDate: new Date('2024-05-01'),
        goals: [
          {
            id: 'goal-004',
            title: 'Design System 2.0',
            description: 'Create comprehensive design system',
            progress: 72,
            deadline: new Date('2024-09-30'),
            priority: Priority.MEDIUM,
          },
        ],
      },
      skills: [
        { name: 'Figma', level: 9, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'User Research', level: 8, category: SkillCategory.SOFT_SKILLS, verified: true },
        { name: 'Prototyping', level: 8, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Design Systems', level: 7, category: SkillCategory.TECHNICAL, verified: true },
      ],
      location: {
        floor: 6,
        section: 'Design',
        deskNumber: 'DES08',
        coordinates: { x: 4, y: -1, z: -2 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-007', 'proj-008'],
    },
    {
      id: 'emp-005',
      firstName: 'David',
      lastName: 'Kim',
      email: 'david.kim@company.com',
      position: 'Developer',
      department: 'Technology',
      managerId: 'emp-003',
      avatar: '',
      hireDate: new Date('2023-03-01'),
      salary: 85000,
      performance: {
        overall: 82,
        productivity: 84,
        teamwork: 88,
        innovation: 81,
        leadership: 75,
        communication: 83,
        lastReviewDate: new Date('2024-04-15'),
        goals: [
          {
            id: 'goal-005',
            title: 'Performance Optimization',
            description: 'Improve application performance by 30%',
            progress: 55,
            deadline: new Date('2024-08-31'),
            priority: Priority.MEDIUM,
          },
        ],
      },
      skills: [
        { name: 'Python', level: 8, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Django', level: 7, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'PostgreSQL', level: 7, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'API Development', level: 8, category: SkillCategory.TECHNICAL, verified: true },
      ],
      location: {
        floor: 7,
        section: 'Development',
        deskNumber: 'D022',
        coordinates: { x: -5, y: 1, z: 3 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-009', 'proj-010'],
    },
    {
      id: 'emp-006',
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@company.com',
      position: 'Product Manager',
      department: 'Product',
      managerId: 'emp-001',
      avatar: '',
      hireDate: new Date('2021-09-01'),
      salary: 130000,
      performance: {
        overall: 90,
        productivity: 89,
        teamwork: 94,
        innovation: 87,
        leadership: 88,
        communication: 95,
        lastReviewDate: new Date('2024-06-01'),
        goals: [
          {
            id: 'goal-006',
            title: 'Product Roadmap Q4',
            description: 'Define and execute Q4 product roadmap',
            progress: 68,
            deadline: new Date('2024-12-15'),
            priority: Priority.HIGH,
          },
        ],
      },
      skills: [
        { name: 'Product Strategy', level: 9, category: SkillCategory.DOMAIN_EXPERTISE, verified: true },
        { name: 'Agile Methodology', level: 8, category: SkillCategory.SOFT_SKILLS, verified: true },
        { name: 'Data Analysis', level: 7, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Stakeholder Management', level: 9, category: SkillCategory.SOFT_SKILLS, verified: true },
      ],
      location: {
        floor: 9,
        section: 'Product',
        deskNumber: 'P003',
        coordinates: { x: 2, y: 0, z: -4 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-001', 'proj-011'],
    },
    {
      id: 'emp-007',
      firstName: 'Jordan',
      lastName: 'Taylor',
      email: 'jordan.taylor@company.com',
      position: 'Junior Developer',
      department: 'Technology',
      managerId: 'emp-005',
      avatar: '',
      hireDate: new Date('2024-01-15'),
      salary: 65000,
      performance: {
        overall: 78,
        productivity: 76,
        teamwork: 85,
        innovation: 82,
        leadership: 70,
        communication: 79,
        lastReviewDate: new Date('2024-07-15'),
        goals: [
          {
            id: 'goal-007',
            title: 'Frontend Certification',
            description: 'Complete React certification course',
            progress: 30,
            deadline: new Date('2024-10-01'),
            priority: Priority.LOW,
          },
        ],
      },
      skills: [
        { name: 'JavaScript', level: 6, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'HTML/CSS', level: 7, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Git', level: 6, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Learning Agility', level: 9, category: SkillCategory.SOFT_SKILLS, verified: true },
      ],
      location: {
        floor: 7,
        section: 'Development',
        deskNumber: 'D035',
        coordinates: { x: -6, y: 3, z: 1 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-012'],
    },
    {
      id: 'emp-008',
      firstName: 'Maria',
      lastName: 'Garcia',
      email: 'maria.garcia@company.com',
      position: 'Data Scientist',
      department: 'Analytics',
      managerId: 'emp-002',
      avatar: '',
      hireDate: new Date('2022-08-01'),
      salary: 115000,
      performance: {
        overall: 86,
        productivity: 88,
        teamwork: 82,
        innovation: 92,
        leadership: 79,
        communication: 84,
        lastReviewDate: new Date('2024-05-20'),
        goals: [
          {
            id: 'goal-008',
            title: 'ML Pipeline Automation',
            description: 'Automate machine learning model deployment',
            progress: 60,
            deadline: new Date('2024-11-01'),
            priority: Priority.HIGH,
          },
        ],
      },
      skills: [
        { name: 'Python', level: 9, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'Machine Learning', level: 8, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'SQL', level: 8, category: SkillCategory.TECHNICAL, verified: true },
        { name: 'TensorFlow', level: 7, category: SkillCategory.TECHNICAL, verified: true },
      ],
      location: {
        floor: 8,
        section: 'Analytics',
        deskNumber: 'A012',
        coordinates: { x: 3, y: -2, z: -3 },
      },
      status: EmployeeStatus.ACTIVE,
      projects: ['proj-013', 'proj-014'],
    }
  );
  
  // Update idCounter to continue from the last employee ID
  idCounter = 9;
  
  // Generate 10 employees for each department
  departments.forEach((dept, deptIndex) => {
    const floor = 1 + deptIndex; // Different floor for each department
    
    for (let i = 0; i < 10; i++) {
      // Ensure we don't get undefined values
      const firstNameIndex = Math.abs(Math.floor(Math.sin(idCounter) * 10000)) % firstNames.length;
      const lastNameIndex = Math.abs(Math.floor(Math.sin(idCounter + 100) * 10000)) % lastNames.length;
      const firstName = firstNames[firstNameIndex] || 'Unknown';
      const lastName = lastNames[lastNameIndex] || 'Employee';
      const position = dept.positions[Math.floor(Math.sin(idCounter + 200) * 10000) % dept.positions.length];
      
      // For Technology department, assign managers from existing employees
      let managerId: string | undefined;
      if (dept.name === 'Technology' && i > 0) {
        managerId = Math.sin(idCounter) > 0 ? 'emp-002' : 'emp-003';
      } else if (dept.name === 'Design' && i > 0) {
        managerId = 'emp-004';
      } else if (dept.name === 'Product' && i > 0) {
        managerId = 'emp-006';
      } else if (dept.name === 'Analytics' && i > 0) {
        managerId = 'emp-008';
      }
      
      const employee: Employee = {
        id: `emp-${String(idCounter++).padStart(3, '0')}`,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`,
        position,
        department: dept.name,
        managerId,
        avatar: '',
        hireDate: getRandomDate(new Date('2020-01-01'), new Date('2024-08-01')),
        salary: Math.floor(Math.sin(idCounter + 300) * 10000) % 100000 + 50000, // 50,000 - 150,000
        performance: getRandomPerformance(idCounter),
        skills: getRandomSkills(idCounter),
        location: getRandomLocation(idCounter, floor, dept.name),
        status: EmployeeStatus.ACTIVE,
        projects: [`proj-${Math.floor(Math.sin(idCounter) * 10000) % 20 + 1}`]
      };
      
      employees.push(employee);
    }
  });
  
  return employees;
};

export const sampleEmployees: Employee[] = generateEmployees();

export const sampleTasks: Task[] = [
  {
    id: 'task-001',
    title: 'Implement User Authentication',
    description: 'Build secure JWT-based authentication system',
    assignedTo: ['emp-003', 'emp-005'],
    deadline: new Date('2024-10-15'),
    priority: Priority.HIGH,
    status: TaskStatus.IN_PROGRESS,
    estimatedHours: 40,
    actualHours: 25,
    dependencies: [],
    tags: ['security', 'backend', 'authentication'],
  },
  {
    id: 'task-002',
    title: 'Design Mobile Interface',
    description: 'Create responsive mobile-first design',
    assignedTo: ['emp-004'],
    deadline: new Date('2024-09-30'),
    priority: Priority.MEDIUM,
    status: TaskStatus.TODO,
    estimatedHours: 32,
    dependencies: ['task-001'],
    tags: ['design', 'mobile', 'ui'],
  },
  {
    id: 'task-003',
    title: 'Performance Testing',
    description: 'Conduct comprehensive performance testing',
    assignedTo: ['emp-005', 'emp-007'],
    deadline: new Date('2024-11-01'),
    priority: Priority.MEDIUM,
    status: TaskStatus.TODO,
    estimatedHours: 24,
    dependencies: ['task-001', 'task-002'],
    tags: ['testing', 'performance', 'optimization'],
  },
];

// Helper function to get employee IDs by department
const getEmployeeIdsByDepartment = (employees: Employee[], departmentName: string): string[] => {
  return employees
    .filter(emp => emp.department === departmentName)
    .map(emp => emp.id);
};

// Generate sample departments with updated employee lists
const generateDepartments = (employees: Employee[]): Department[] => {
  // Get all unique department names
  const departmentNames = Array.from(new Set(employees.map(emp => emp.department)));
  
  return departmentNames.map((deptName, index) => {
    const deptEmployees = getEmployeeIdsByDepartment(employees, deptName);
    
    // Set head based on existing leadership structure or first employee
    let headId = deptEmployees[0];
    if (deptName === 'Technology') headId = 'emp-002';
    else if (deptName === 'Design') headId = 'emp-004';
    else if (deptName === 'Product') headId = 'emp-006';
    else if (deptName === 'Analytics') headId = 'emp-008';
    else if (deptName === 'Executive') headId = 'emp-001';
    
    return {
      id: `dept-${String(index + 1).padStart(3, '0')}`,
      name: deptName,
      headId,
      budget: Math.floor(Math.sin(index) * 10000) % 3000000 + 500000, // 500,000 - 3,500,000
      location: `Floor ${index + 1}${deptName === 'Technology' ? `-${index + 2}` : ''}`,
      employees: deptEmployees,
      performance: {
        productivity: Math.floor(Math.sin(index + 1) * 10000) % 40 + 60, // 60-99
        satisfaction: Math.floor(Math.sin(index + 2) * 10000) % 40 + 60,
        retention: Math.floor(Math.sin(index + 3) * 10000) % 40 + 60,
        growth: Math.floor(Math.sin(index + 4) * 10000) % 20 + 5, // 5-24
      },
    };
  });
};

export const sampleDepartments: Department[] = generateDepartments(sampleEmployees);