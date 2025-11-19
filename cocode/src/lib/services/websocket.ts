/**
 * WebSocket service for real-time communication
 */

// Types for our WebSocket messages
export interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: number;
}

export interface EmployeeUpdateMessage {
  type: 'employee_update';
  payload: {
    employeeId: string;
    field: string;
    value: unknown;
  };
}

export interface NotificationMessage {
  type: 'notification';
  payload: {
    id: string;
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
  };
}

export interface CollaborationMessage {
  type: 'collaboration';
  payload: {
    userId: string;
    userName: string;
    message: string;
    timestamp: number;
  };
}

// WebSocket service class
export class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval: number = 3000;
  private maxReconnectAttempts: number = 5;
  private reconnectAttempts: number = 0;
  private listeners: Map<string, Set<(data: unknown) => void>> = new Map();
  private _isConnected: boolean = false;

  constructor(url: string) {
    this.url = url;
  }

  // Connect to WebSocket server
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
        resolve();
        return;
      }

      try {
        this.ws = new WebSocket(this.url);
        
        this.ws.onopen = () => {
          this._isConnected = true;
          this.reconnectAttempts = 0;
          console.log('WebSocket connected');
          this.emit('connected', {});
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.ws.onclose = () => {
          this._isConnected = false;
          console.log('WebSocket disconnected');
          this.emit('disconnected', {});
          
          // Attempt to reconnect
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
              this.connect().catch(err => {
                console.error('WebSocket reconnection failed:', err);
              });
            }, this.reconnectInterval);
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.emit('error', error);
          reject(error);
        };
      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  // Handle incoming messages
  private handleMessage(message: WebSocketMessage): void {
    this.emit(message.type, message.payload);
    
    // Emit a general message event
    this.emit('message', message);
  }

  // Send a message to the server
  send(type: string, payload: unknown): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket is not connected. Message not sent:', type);
      return;
    }

    const message: WebSocketMessage = {
      type,
      payload,
      timestamp: Date.now()
    };

    this.ws.send(JSON.stringify(message));
  }

  // Subscribe to message types
  subscribe(type: string, callback: (data: unknown) => void): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }

    this.listeners.get(type)!.add(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.listeners.get(type);
      if (listeners) {
        listeners.delete(callback);
        if (listeners.size === 0) {
          this.listeners.delete(type);
        }
      }
    };
  }

  // Emit events to subscribers
  private emit(type: string, data: unknown): void {
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in WebSocket listener:', error);
        }
      });
    }

    // Also emit to wildcard listeners
    const wildcardListeners = this.listeners.get('*');
    if (wildcardListeners) {
      wildcardListeners.forEach(callback => {
        try {
          callback({ type, data });
        } catch (error) {
          console.error('Error in WebSocket wildcard listener:', error);
        }
      });
    }
  }

  // Disconnect from WebSocket server
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this._isConnected = false;
  }

  // Check if connected
  isConnected(): boolean {
    return this._isConnected && this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  // Get connection status
  getStatus(): 'connected' | 'connecting' | 'disconnected' {
    if (!this.ws) return 'disconnected';
    
    switch (this.ws.readyState) {
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CONNECTING:
        return 'connecting';
      default:
        return 'disconnected';
    }
  }
}

// Create a singleton instance for the application
// In a real application, you would use environment variables for the URL
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080';
export const websocketService = new WebSocketService(WS_URL);