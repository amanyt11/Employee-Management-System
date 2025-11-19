/**
 * A generic Heap implementation that can be used as a min-heap or max-heap
 * @template T The type of elements stored in the heap
 */
export class Heap<T> {
  private heap: T[] = [];
  private comparator: (a: T, b: T) => boolean;

  /**
   * Create a new Heap
   * @param comparator Function to compare elements (a, b) => a < b for min-heap, (a, b) => a > b for max-heap
   */
  constructor(comparator: (a: T, b: T) => boolean) {
    this.comparator = comparator;
  }

  /**
   * Get the number of elements in the heap
   */
  size(): number {
    return this.heap.length;
  }

  /**
   * Check if the heap is empty
   */
  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  /**
   * Get the root element without removing it
   */
  peek(): T | undefined {
    return this.heap[0];
  }

  /**
   * Add an element to the heap
   * @param value The element to add
   */
  push(value: T): void {
    this.heap.push(value);
    this.heapifyUp(this.heap.length - 1);
  }

  /**
   * Remove and return the root element
   */
  pop(): T | undefined {
    if (this.heap.length === 0) return undefined;
    if (this.heap.length === 1) return this.heap.pop();

    const root = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.heapifyDown(0);
    return root;
  }

  /**
   * Move an element up the heap until the heap property is satisfied
   * @param index The index of the element to move up
   */
  private heapifyUp(index: number): void {
    if (index === 0) return;

    const parentIndex = Math.floor((index - 1) / 2);
    if (this.comparator(this.heap[index], this.heap[parentIndex])) {
      [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
      this.heapifyUp(parentIndex);
    }
  }

  /**
   * Move an element down the heap until the heap property is satisfied
   * @param index The index of the element to move down
   */
  private heapifyDown(index: number): void {
    const leftChildIndex = 2 * index + 1;
    const rightChildIndex = 2 * index + 2;
    let smallestOrLargest = index;

    if (
      leftChildIndex < this.heap.length &&
      this.comparator(this.heap[leftChildIndex], this.heap[smallestOrLargest])
    ) {
      smallestOrLargest = leftChildIndex;
    }

    if (
      rightChildIndex < this.heap.length &&
      this.comparator(this.heap[rightChildIndex], this.heap[smallestOrLargest])
    ) {
      smallestOrLargest = rightChildIndex;
    }

    if (smallestOrLargest !== index) {
      [this.heap[index], this.heap[smallestOrLargest]] = [this.heap[smallestOrLargest], this.heap[index]];
      this.heapifyDown(smallestOrLargest);
    }
  }
}

/**
 * A Min-Heap implementation
 * @template T The type of elements stored in the heap
 */
export class MinHeap<T> extends Heap<T> {
  constructor(compareValue?: (item: T) => number) {
    if (compareValue) {
      super((a, b) => compareValue(a) < compareValue(b));
    } else {
      super((a, b) => (a as unknown as number) < (b as unknown as number));
    }
  }
}

/**
 * A Max-Heap implementation
 * @template T The type of elements stored in the heap
 */
export class MaxHeap<T> extends Heap<T> {
  constructor(compareValue?: (item: T) => number) {
    if (compareValue) {
      super((a, b) => compareValue(a) > compareValue(b));
    } else {
      super((a, b) => (a as unknown as number) > (b as unknown as number));
    }
  }
}