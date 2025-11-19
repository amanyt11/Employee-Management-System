import { Employee } from '@/types';

export class TreeNode<T> {
  data: T;
  left: TreeNode<T> | null = null;
  right: TreeNode<T> | null = null;
  parent: TreeNode<T> | null = null;
  height: number = 1;

  constructor(data: T) {
    this.data = data;
  }

  getHeight(): number {
    return this.height;
  }

  getBalance(): number {
    const leftHeight = this.left ? this.left.height : 0;
    const rightHeight = this.right ? this.right.height : 0;
    return leftHeight - rightHeight;
  }

  updateHeight(): void {
    const leftHeight = this.left ? this.left.height : 0;
    const rightHeight = this.right ? this.right.height : 0;
    this.height = Math.max(leftHeight, rightHeight) + 1;
  }
}

export class AVLTree<T> {
  root: TreeNode<T> | null = null;
  private compareFunction: (a: T, b: T) => number;

  constructor(compareFunction: (a: T, b: T) => number) {
    this.compareFunction = compareFunction;
  }

  insert(data: T): void {
    this.root = this.insertNode(this.root, data);
  }

  private insertNode(node: TreeNode<T> | null, data: T): TreeNode<T> {
    // Standard BST insertion
    if (!node) {
      return new TreeNode(data);
    }

    if (this.compareFunction(data, node.data) < 0) {
      node.left = this.insertNode(node.left, data);
      if (node.left) node.left.parent = node;
    } else {
      node.right = this.insertNode(node.right, data);
      if (node.right) node.right.parent = node;
    }

    // Update height
    node.updateHeight();

    // Get balance factor
    const balance = node.getBalance();

    // Left Left Case
    if (balance > 1 && node.left && this.compareFunction(data, node.left.data) < 0) {
      return this.rotateRight(node);
    }

    // Right Right Case
    if (balance < -1 && node.right && this.compareFunction(data, node.right.data) > 0) {
      return this.rotateLeft(node);
    }

    // Left Right Case
    if (balance > 1 && node.left && this.compareFunction(data, node.left.data) > 0) {
      node.left = this.rotateLeft(node.left);
      return this.rotateRight(node);
    }

    // Right Left Case
    if (balance < -1 && node.right && this.compareFunction(data, node.right.data) < 0) {
      node.right = this.rotateRight(node.right);
      return this.rotateLeft(node);
    }

    return node;
  }

  private rotateRight(node: TreeNode<T>): TreeNode<T> {
    const newRoot = node.left!;
    node.left = newRoot.right;
    if (newRoot.right) newRoot.right.parent = node;
    newRoot.right = node;
    newRoot.parent = node.parent;
    node.parent = newRoot;

    node.updateHeight();
    newRoot.updateHeight();

    return newRoot;
  }

  private rotateLeft(node: TreeNode<T>): TreeNode<T> {
    const newRoot = node.right!;
    node.right = newRoot.left;
    if (newRoot.left) newRoot.left.parent = node;
    newRoot.left = node;
    newRoot.parent = node.parent;
    node.parent = newRoot;

    node.updateHeight();
    newRoot.updateHeight();

    return newRoot;
  }

  search(data: T): TreeNode<T> | null {
    return this.searchNode(this.root, data);
  }

  private searchNode(node: TreeNode<T> | null, data: T): TreeNode<T> | null {
    if (!node) return null;

    const comparison = this.compareFunction(data, node.data);
    if (comparison === 0) return node;
    if (comparison < 0) return this.searchNode(node.left, data);
    return this.searchNode(node.right, data);
  }

  inOrderTraversal(callback: (data: T) => void): void {
    this.inOrder(this.root, callback);
  }

  private inOrder(node: TreeNode<T> | null, callback: (data: T) => void): void {
    if (node) {
      this.inOrder(node.left, callback);
      callback(node.data);
      this.inOrder(node.right, callback);
    }
  }

  getNodesForVisualization(): Array<{ data: T; position: { x: number; y: number; z: number }; connections: string[] }> {
    const nodes: Array<{ data: T; position: { x: number; y: number; z: number }; connections: string[] }> = [];
    this.visualizeNodes(this.root, 0, 0, 100, nodes);
    return nodes;
  }

  private visualizeNodes(
    node: TreeNode<T> | null,
    x: number,
    y: number,
    spread: number,
    nodes: Array<{ data: T; position: { x: number; y: number; z: number }; connections: string[] }>
  ): void {
    if (!node) return;

    const connections: string[] = [];
    if (node.left) connections.push(JSON.stringify(node.left.data));
    if (node.right) connections.push(JSON.stringify(node.right.data));

    nodes.push({
      data: node.data,
      position: { x, y, z: 0 },
      connections
    });

    if (node.left) {
      this.visualizeNodes(node.left, x - spread / 2, y - 50, spread / 2, nodes);
    }
    if (node.right) {
      this.visualizeNodes(node.right, x + spread / 2, y - 50, spread / 2, nodes);
    }
  }

  toArray(): T[] {
    const result: T[] = [];
    this.inOrderTraversal(data => result.push(data));
    return result;
  }
}

// Specialized tree for employee hierarchy
export class EmployeeHierarchyTree extends AVLTree<Employee> {
  constructor() {
    super((a: Employee, b: Employee) => {
      // Compare by position level first, then by ID
      const positionOrder = this.getPositionLevel(a.position) - this.getPositionLevel(b.position);
      return positionOrder !== 0 ? positionOrder : a.id.localeCompare(b.id);
    });
  }

  private getPositionLevel(position: string): number {
    const levels: Record<string, number> = {
      'CEO': 0,
      'CTO': 1,
      'Director': 2,
      'Manager': 3,
      'Senior Developer': 4,
      'Developer': 5,
      'Junior Developer': 6,
      'Intern': 7
    };
    return levels[position] || 5;
  }

  findDirectReports(managerId: string): Employee[] {
    const reports: Employee[] = [];
    this.inOrderTraversal(employee => {
      if (employee.managerId === managerId) {
        reports.push(employee);
      }
    });
    return reports;
  }

  getTeamHierarchy(managerId: string): Employee[] {
    const team: Employee[] = [];
    const queue: string[] = [managerId];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      this.inOrderTraversal(employee => {
        if (employee.managerId === currentId) {
          team.push(employee);
          queue.push(employee.id);
        }
      });
    }

    return team;
  }
}