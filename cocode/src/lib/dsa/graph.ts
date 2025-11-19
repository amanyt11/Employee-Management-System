import { Employee, Department, Task, TaskStatus, Priority } from '@/types';

export class GraphNode<T> {
  id: string;
  data: T;
  edges: Map<string, GraphEdge<T>> = new Map();
  visited: boolean = false;
  distance: number = Infinity;
  previous: GraphNode<T> | null = null;

  constructor(id: string, data: T) {
    this.id = id;
    this.data = data;
  }

  addEdge(to: GraphNode<T>, weight: number = 1, bidirectional: boolean = false): void {
    this.edges.set(to.id, new GraphEdge(this, to, weight));
    if (bidirectional) {
      to.edges.set(this.id, new GraphEdge(to, this, weight));
    }
  }

  removeEdge(toId: string): void {
    this.edges.delete(toId);
  }

  getNeighbors(): GraphNode<T>[] {
    return Array.from(this.edges.values()).map(edge => edge.to);
  }

  getEdgeWeight(toId: string): number | null {
    const edge = this.edges.get(toId);
    return edge ? edge.weight : null;
  }

  reset(): void {
    this.visited = false;
    this.distance = Infinity;
    this.previous = null;
  }
}

export class GraphEdge<T> {
  from: GraphNode<T>;
  to: GraphNode<T>;
  weight: number;

  constructor(from: GraphNode<T>, to: GraphNode<T>, weight: number = 1) {
    this.from = from;
    this.to = to;
    this.weight = weight;
  }
}

export class Graph<T> {
  nodes: Map<string, GraphNode<T>> = new Map();

  addNode(id: string, data: T): GraphNode<T> {
    const node = new GraphNode(id, data);
    this.nodes.set(id, node);
    return node;
  }

  getNode(id: string): GraphNode<T> | undefined {
    return this.nodes.get(id);
  }

  addEdge(fromId: string, toId: string, weight: number = 1, bidirectional: boolean = false): void {
    const fromNode = this.nodes.get(fromId);
    const toNode = this.nodes.get(toId);

    if (fromNode && toNode) {
      fromNode.addEdge(toNode, weight, bidirectional);
    }
  }

  removeNode(id: string): void {
    const node = this.nodes.get(id);
    if (!node) return;

    // Remove all edges pointing to this node
    this.nodes.forEach(otherNode => {
      otherNode.removeEdge(id);
    });

    // Remove the node itself
    this.nodes.delete(id);
  }

  // Dijkstra's algorithm for shortest path
  dijkstra(startId: string, endId: string): GraphNode<T>[] {
    this.resetNodes();
    
    const startNode = this.nodes.get(startId);
    const endNode = this.nodes.get(endId);
    
    if (!startNode || !endNode) return [];

    startNode.distance = 0;
    const unvisited = new Set(this.nodes.values());

    while (unvisited.size > 0) {
      // Find unvisited node with minimum distance
      let current: GraphNode<T> | null = null;
      for (const node of unvisited) {
        if (!current || node.distance < current.distance) {
          current = node;
        }
      }

      if (!current || current.distance === Infinity) break;

      unvisited.delete(current);
      current.visited = true;

      if (current === endNode) break;

      // Update distances to neighbors
      for (const edge of current.edges.values()) {
        const neighbor = edge.to;
        if (!neighbor.visited) {
          const newDistance = current.distance + edge.weight;
          if (newDistance < neighbor.distance) {
            neighbor.distance = newDistance;
            neighbor.previous = current;
          }
        }
      }
    }

    // Reconstruct path
    const path: GraphNode<T>[] = [];
    let current: GraphNode<T> | null = endNode;
    
    while (current) {
      path.unshift(current);
      current = current.previous;
    }

    return path.length > 1 ? path : [];
  }

  // Breadth-First Search
  bfs(startId: string, callback: (node: GraphNode<T>) => void): void {
    this.resetNodes();
    
    const startNode = this.nodes.get(startId);
    if (!startNode) return;

    const queue: GraphNode<T>[] = [startNode];
    startNode.visited = true;

    while (queue.length > 0) {
      const current = queue.shift()!;
      callback(current);

      for (const neighbor of current.getNeighbors()) {
        if (!neighbor.visited) {
          neighbor.visited = true;
          queue.push(neighbor);
        }
      }
    }
  }

  // Depth-First Search
  dfs(startId: string, callback: (node: GraphNode<T>) => void): void {
    this.resetNodes();
    const startNode = this.nodes.get(startId);
    if (startNode) {
      this.dfsRecursive(startNode, callback);
    }
  }

  private dfsRecursive(node: GraphNode<T>, callback: (node: GraphNode<T>) => void): void {
    node.visited = true;
    callback(node);

    for (const neighbor of node.getNeighbors()) {
      if (!neighbor.visited) {
        this.dfsRecursive(neighbor, callback);
      }
    }
  }

  // Detect cycles using DFS
  hasCycle(): boolean {
    this.resetNodes();
    const visiting = new Set<string>();

    for (const node of this.nodes.values()) {
      if (!node.visited && this.hasCycleDFS(node, visiting)) {
        return true;
      }
    }
    return false;
  }

  private hasCycleDFS(node: GraphNode<T>, visiting: Set<string>): boolean {
    if (visiting.has(node.id)) return true;
    if (node.visited) return false;

    visiting.add(node.id);
    for (const neighbor of node.getNeighbors()) {
      if (this.hasCycleDFS(neighbor, visiting)) return true;
    }
    visiting.delete(node.id);
    node.visited = true;
    return false;
  }

  // Topological sort for dependency resolution
  topologicalSort(): GraphNode<T>[] {
    this.resetNodes();
    const stack: GraphNode<T>[] = [];
    
    for (const node of this.nodes.values()) {
      if (!node.visited) {
        this.topologicalSortDFS(node, stack);
      }
    }

    return stack.reverse();
  }

  private topologicalSortDFS(node: GraphNode<T>, stack: GraphNode<T>[]): void {
    node.visited = true;

    for (const neighbor of node.getNeighbors()) {
      if (!neighbor.visited) {
        this.topologicalSortDFS(neighbor, stack);
      }
    }

    stack.push(node);
  }

  // Get strongly connected components using Kosaraju's algorithm
  getStronglyConnectedComponents(): GraphNode<T>[][] {
    this.resetNodes();
    const stack: GraphNode<T>[] = [];
    
    // First DFS to fill stack
    for (const node of this.nodes.values()) {
      if (!node.visited) {
        this.fillOrder(node, stack);
      }
    }

    // Create transpose graph
    const transpose = this.getTranspose();
    
    // Second DFS on transpose
    const components: GraphNode<T>[][] = [];
    while (stack.length > 0) {
      const node = stack.pop()!;
      const originalNode = this.nodes.get(node.id);
      if (originalNode && !originalNode.visited) {
        const component: GraphNode<T>[] = [];
        this.dfsForSCC(originalNode, component);
        components.push(component);
      }
    }

    return components;
  }

  private fillOrder(node: GraphNode<T>, stack: GraphNode<T>[]): void {
    node.visited = true;
    for (const neighbor of node.getNeighbors()) {
      if (!neighbor.visited) {
        this.fillOrder(neighbor, stack);
      }
    }
    stack.push(node);
  }

  private getTranspose(): Graph<T> {
    const transpose = new Graph<T>();
    
    // Add all nodes
    for (const [id, node] of this.nodes) {
      transpose.addNode(id, node.data);
    }

    // Add reversed edges
    for (const node of this.nodes.values()) {
      for (const edge of node.edges.values()) {
        transpose.addEdge(edge.to.id, edge.from.id, edge.weight);
      }
    }

    return transpose;
  }

  private dfsForSCC(node: GraphNode<T>, component: GraphNode<T>[]): void {
    node.visited = true;
    component.push(node);

    for (const neighbor of node.getNeighbors()) {
      if (!neighbor.visited) {
        this.dfsForSCC(neighbor, component);
      }
    }
  }

  resetNodes(): void {
    this.nodes.forEach(node => node.reset());
  }

  getNodesArray(): GraphNode<T>[] {
    return Array.from(this.nodes.values());
  }

  getEdgesArray(): GraphEdge<T>[] {
    const edges: GraphEdge<T>[] = [];
    this.nodes.forEach(node => {
      node.edges.forEach(edge => edges.push(edge));
    });
    return edges;
  }
}

// Specialized graph for organization structure
export class OrganizationGraph extends Graph<Employee> {
  findTeamCollaborations(employeeId: string): Employee[] {
    const collaborators: Employee[] = [];
    this.bfs(employeeId, (node) => {
      if (node.id !== employeeId) {
        collaborators.push(node.data);
      }
    });
    return collaborators;
  }

  getReportingChain(employeeId: string): Employee[] {
    const chain: Employee[] = [];
    let current: GraphNode<Employee> | undefined = this.getNode(employeeId);
    
    while (current) {
      chain.push(current.data);
      // Find manager (assuming manager relationship is stored as edges)
      const manager = Array.from(current.edges.values())
        .find(edge => edge.to.data.id === current!.data.managerId);
      current = manager?.to;
    }

    return chain;
  }

  optimizeTeamAssignment(projectRequirements: string[]): Employee[] {
    // Use graph algorithms to find optimal team composition
    const candidates: Employee[] = [];
    
    this.nodes.forEach(node => {
      const employee = node.data;
      const skillMatch = employee.skills.filter(skill => 
        projectRequirements.includes(skill.name)
      ).length;
      
      if (skillMatch > 0) {
        candidates.push(employee);
      }
    });

    // Sort by skill relevance and availability
    return candidates.sort((a, b) => {
      const aScore = a.skills.length + a.performance.overall;
      const bScore = b.skills.length + b.performance.overall;
      return bScore - aScore;
    });
  }
}

// Task dependency graph for project management
export class TaskDependencyGraph extends Graph<Task> {
  addTask(taskId: string, task?: Task): void {
    // If task data is provided, use it; otherwise create a minimal task object
    const taskData = task || {
      id: taskId,
      title: '',
      description: '',
      assignedTo: [],
      deadline: new Date(),
      priority: Priority.LOW,
      status: TaskStatus.TODO,
      estimatedHours: 0,
      dependencies: [],
      tags: []
    };
    this.addNode(taskId, taskData);
  }

  addTaskDependency(taskId: string, dependsOnId: string): void {
    this.addEdge(dependsOnId, taskId, 1);
  }

  getExecutionOrder(): Task[] {
    const sorted = this.topologicalSort();
    return sorted.map(node => node.data);
  }

  findCriticalPath(): Task[] {
    // Implementation of critical path method
    const sorted = this.topologicalSort();
    const criticalPath: Task[] = [];
    
    // Calculate earliest start times
    const earlyStart = new Map<string, number>();
    sorted.forEach(node => {
      let maxPredecessorTime = 0;
      this.nodes.forEach(otherNode => {
        if (otherNode.edges.has(node.id)) {
          const predTime = earlyStart.get(otherNode.id) || 0;
          maxPredecessorTime = Math.max(maxPredecessorTime, predTime + otherNode.data.estimatedHours);
        }
      });
      earlyStart.set(node.id, maxPredecessorTime);
    });

    // Find critical path (simplified version)
    const projectEnd = Math.max(...Array.from(earlyStart.values()));
    let current = sorted.find(node => {
      const startTime = earlyStart.get(node.id) || 0;
      return startTime + node.data.estimatedHours === projectEnd;
    });

    while (current) {
      criticalPath.unshift(current.data);
      // Find predecessor on critical path
      current = sorted.find(node => {
        if (node.edges.has(current!.id)) {
          const nodeEndTime = (earlyStart.get(node.id) || 0) + node.data.estimatedHours;
          const currentStartTime = earlyStart.get(current!.id) || 0;
          return nodeEndTime === currentStartTime;
        }
        return false;
      });
    }

    return criticalPath;
  }

  detectCircularDependencies(): Task[] {
    if (this.hasCycle()) {
      // Return tasks involved in cycle (simplified)
      return Array.from(this.nodes.values()).map(node => node.data);
    }
    return [];
  }

  getReadyTasks(): Task[] {
    const readyTasks: Task[] = [];
    
    this.nodes.forEach(node => {
      const task = node.data;
      if (task.status === TaskStatus.TODO) {
        // Check if all dependencies are completed
        const hasUncompletedDependencies = Array.from(this.nodes.values()).some(depNode => {
          return depNode.edges.has(node.id) && depNode.data.status !== TaskStatus.COMPLETED;
        });
        
        if (!hasUncompletedDependencies) {
          readyTasks.push(task);
        }
      }
    });
    
    return readyTasks;
  }
}