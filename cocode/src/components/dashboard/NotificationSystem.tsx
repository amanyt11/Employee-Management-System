'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PriorityQueue } from '@/lib/dsa/queue';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { NeonInput } from '@/components/ui/NeonInput';
import { sampleEmployees } from '@/data/sampleData';
import { 
  Bell, 
  Send, 
  MessageCircle, 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  X, 
  Users,
  Clock,
  Zap
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
  title: string;
  message: string;
  timestamp: Date;
  priority: number;
  sender: string;
  recipient: string;
  read: boolean;
  actions?: NotificationAction[];
}

interface NotificationAction {
  label: string;
  action: () => void;
  variant: 'primary' | 'secondary' | 'danger';
}

interface Message {
  id: string;
  sender: string;
  recipient: string;
  content: string;
  timestamp: Date;
  type: 'direct' | 'group' | 'announcement';
  status: 'sent' | 'delivered' | 'read';
}

// Advanced notification queue using priority queue and hash table
class NotificationManager {
  private notifications: PriorityQueue<Notification>;
  private notificationMap: Map<string, Notification> = new Map();
  private subscribers: Map<string, (notifications: Notification[]) => void> = new Map();
  private messageHistory: Map<string, Message[]> = new Map();

  constructor() {
    this.notifications = new PriorityQueue<Notification>((a: Notification, b: Notification) => {
      // Higher priority notifications come first
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      // More recent notifications come first for same priority
      return b.timestamp.getTime() - a.timestamp.getTime();
    });
  }

  addNotification(notification: Notification): void {
    this.notifications.enqueue(notification);
    this.notificationMap.set(notification.id, notification);
    this.notifySubscribers();
  }

  markAsRead(notificationId: string): void {
    const notification = this.notificationMap.get(notificationId);
    if (notification) {
      notification.read = true;
      this.notifySubscribers();
    }
  }

  removeNotification(notificationId: string): void {
    this.notificationMap.delete(notificationId);
    // Rebuild priority queue without the removed notification
    const allNotifications = Array.from(this.notificationMap.values());
    this.notifications = new PriorityQueue<Notification>((a: Notification, b: Notification) => {
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      return b.timestamp.getTime() - a.timestamp.getTime();
    });
    allNotifications.forEach(notif => this.notifications.enqueue(notif));
    this.notifySubscribers();
  }

  getNotifications(): Notification[] {
    return Array.from(this.notificationMap.values())
      .sort((a, b) => {
        if (a.priority !== b.priority) {
          return b.priority - a.priority;
        }
        return b.timestamp.getTime() - a.timestamp.getTime();
      });
  }

  getUnreadCount(): number {
    return Array.from(this.notificationMap.values())
      .filter(notif => !notif.read).length;
  }

  subscribe(id: string, callback: (notifications: Notification[]) => void): void {
    this.subscribers.set(id, callback);
  }

  unsubscribe(id: string): void {
    this.subscribers.delete(id);
  }

  private notifySubscribers(): void {
    const notifications = this.getNotifications();
    this.subscribers.forEach(callback => callback(notifications));
  }

  // Message management
  sendMessage(message: Message): void {
    const key = `${message.sender}-${message.recipient}`;
    if (!this.messageHistory.has(key)) {
      this.messageHistory.set(key, []);
    }
    this.messageHistory.get(key)!.push(message);

    // Create notification for recipient
    this.addNotification({
      id: `msg-${message.id}`,
      type: 'info',
      title: 'New Message',
      message: `${message.sender}: ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`,
      timestamp: message.timestamp,
      priority: 3,
      sender: message.sender,
      recipient: message.recipient,
      read: false
    });
  }

  getMessageHistory(user1: string, user2: string): Message[] {
    const key1 = `${user1}-${user2}`;
    const key2 = `${user2}-${user1}`;
    const messages1 = this.messageHistory.get(key1) || [];
    const messages2 = this.messageHistory.get(key2) || [];
    
    return [...messages1, ...messages2]
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
}

export const NotificationSystem: React.FC = () => {
  const [notificationManager] = useState(() => new NotificationManager());
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [messageContent, setMessageContent] = useState('');
  const [currentUser] = useState('Alice Johnson'); // Current logged-in user
  const [messageHistory, setMessageHistory] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Subscribe to notification updates
    notificationManager.subscribe('main', setNotifications);

    // Generate sample notifications
    const sampleNotifications: Notification[] = [
      {
        id: 'notif-1',
        type: 'urgent',
        title: 'System Maintenance',
        message: 'Scheduled maintenance will begin in 30 minutes. Please save your work.',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        priority: 5,
        sender: 'System',
        recipient: currentUser,
        read: false,
        actions: [
          {
            label: 'Remind Later',
            action: () => console.log('Remind later'),
            variant: 'secondary'
          }
        ]
      },
      {
        id: 'notif-2',
        type: 'success',
        title: 'Task Completed',
        message: 'Your task "Update Employee Database" has been marked as completed.',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        priority: 2,
        sender: 'Task Manager',
        recipient: currentUser,
        read: false
      },
      {
        id: 'notif-3',
        type: 'info',
        title: 'New Team Member',
        message: 'Sarah Wilson has joined the Design team. Welcome her aboard!',
        timestamp: new Date(Date.now() - 60 * 60 * 1000),
        priority: 1,
        sender: 'HR System',
        recipient: currentUser,
        read: true
      },
      {
        id: 'notif-4',
        type: 'warning',
        title: 'Meeting Reminder',
        message: 'Team standup meeting starts in 15 minutes in Conference Room A.',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        priority: 4,
        sender: 'Calendar',
        recipient: currentUser,
        read: false
      }
    ];

    sampleNotifications.forEach(notif => {
      notificationManager.addNotification(notif);
    });

    return () => {
      notificationManager.unsubscribe('main');
    };
  }, [notificationManager, currentUser]);

  useEffect(() => {
    if (selectedUser && showChat) {
      const history = notificationManager.getMessageHistory(currentUser, selectedUser);
      setMessageHistory(history);
    }
  }, [selectedUser, showChat, notificationManager, currentUser]);

  useEffect(() => {
    // Auto scroll to bottom of messages
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messageHistory]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'urgent': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'info': return <Info className="w-4 h-4 text-blue-400" />;
      default: return <Bell className="w-4 h-4 text-gray-400" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'urgent': return 'border-red-400/50 bg-red-400/10';
      case 'warning': return 'border-yellow-400/50 bg-yellow-400/10';
      case 'success': return 'border-green-400/50 bg-green-400/10';
      case 'info': return 'border-blue-400/50 bg-blue-400/10';
      default: return 'border-gray-400/50 bg-gray-400/10';
    }
  };

  const sendMessage = () => {
    if (!messageContent.trim() || !selectedUser) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      sender: currentUser,
      recipient: selectedUser,
      content: messageContent,
      timestamp: new Date(),
      type: 'direct',
      status: 'sent'
    };

    notificationManager.sendMessage(message);
    setMessageContent('');
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notificationManager.getUnreadCount();

  return (
    <div className="space-y-6">
      {/* Notification Bar */}
      <div className="fixed top-4 right-4 z-50 flex items-center space-x-4">
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <GlassButton
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold text-white"
              >
                {unreadCount}
              </motion.div>
            )}
          </GlassButton>
        </motion.div>

        <GlassButton
          onClick={() => setShowChat(!showChat)}
          variant={showChat ? 'neon' : 'ghost'}
        >
          <MessageCircle className="w-5 h-5" />
        </GlassButton>
      </div>

      {/* Notifications Panel */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-16 right-4 w-96 max-h-96 z-40"
          >
            <GlassCard className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center">
                  <Bell className="w-5 h-5 mr-2 text-cyan-400" />
                  Notifications
                </h3>
                <GlassButton
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowNotifications(false)}
                >
                  <X className="w-4 h-4" />
                </GlassButton>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto">
                <AnimatePresence>
                  {notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${getNotificationColor(notification.type)} ${
                        !notification.read ? 'border-l-4' : ''
                      }`}
                      onClick={() => notificationManager.markAsRead(notification.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1">
                            <div className="font-semibold text-white text-sm">
                              {notification.title}
                            </div>
                            <div className="text-gray-300 text-xs mt-1">
                              {notification.message}
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-gray-400 text-xs">
                                {formatTime(notification.timestamp)}
                              </span>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <GlassButton
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            notificationManager.removeNotification(notification.id);
                          }}
                        >
                          <X className="w-3 h-3" />
                        </GlassButton>
                      </div>

                      {notification.actions && (
                        <div className="flex space-x-2 mt-3">
                          {notification.actions.map((action, index) => (
                            <GlassButton
                              key={index}
                              size="sm"
                              variant={action.variant === 'primary' ? 'neon' : 'ghost'}
                              onClick={() => {
                                action.action();
                              }}
                            >
                              {action.label}
                            </GlassButton>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {notifications.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <div>No notifications</div>
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ opacity: 0, y: 300 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 300 }}
            className="fixed bottom-4 right-4 w-80 h-96 z-40"
          >
            <GlassCard className="p-4 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2 text-purple-400" />
                  Chat
                </h3>
                <GlassButton
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowChat(false)}
                >
                  <X className="w-4 h-4" />
                </GlassButton>
              </div>

              {!selectedUser ? (
                <div className="flex-1 flex flex-col">
                  <div className="text-sm text-gray-400 mb-3">Select a colleague to chat:</div>
                  <div className="space-y-2 flex-1 overflow-y-auto">
                    {sampleEmployees
                      .filter(emp => `${emp.firstName} ${emp.lastName}` !== currentUser)
                      .map((employee) => (
                      <motion.div
                        key={employee.id}
                        className="flex items-center space-x-3 p-2 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
                        onClick={() => setSelectedUser(`${employee.firstName} ${employee.lastName}`)}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="text-white text-sm font-medium">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="text-gray-400 text-xs">{employee.position}</div>
                        </div>
                        <div className="w-2 h-2 bg-green-400 rounded-full" />
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {selectedUser.split(' ').map(n => n.charAt(0)).join('')}
                      </div>
                      <span className="text-white text-sm font-medium">{selectedUser}</span>
                    </div>
                    <GlassButton
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedUser('')}
                    >
                      <X className="w-3 h-3" />
                    </GlassButton>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 mb-3">
                    {messageHistory.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${message.sender === currentUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                          message.sender === currentUser 
                            ? 'bg-cyan-500 text-white' 
                            : 'bg-white/10 text-gray-200'
                        }`}>
                          <div>{message.content}</div>
                          <div className={`text-xs mt-1 ${
                            message.sender === currentUser ? 'text-cyan-100' : 'text-gray-400'
                          }`}>
                            {formatTime(message.timestamp)}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="flex space-x-2">
                    <NeonInput
                      type="text"
                      placeholder="Type a message..."
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      className="flex-1"
                    />
                    <GlassButton onClick={sendMessage} disabled={!messageContent.trim()}>
                      <Send className="w-4 h-4" />
                    </GlassButton>
                  </div>
                </div>
              )}
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Dashboard Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h3 className="text-xl font-bold text-white">Real-time Activity</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-sm text-white">System Online</span>
              </div>
              <Clock className="w-4 h-4 text-gray-400" />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                <span className="text-sm text-white">Active Users: {sampleEmployees.length}</span>
              </div>
              <Users className="w-4 h-4 text-gray-400" />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
                <span className="text-sm text-white">Messages Today: {messageHistory.length}</span>
              </div>
              <MessageCircle className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-400 mb-2">{unreadCount}</div>
            <div className="text-sm text-gray-400">Unread Notifications</div>
            <div className="mt-4">
              <GlassButton
                onClick={() => setShowNotifications(true)}
                variant="neon"
                size="sm"
              >
                View All
              </GlassButton>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400 mb-2">
              {Array.from(notificationManager['messageHistory'].values())
                .reduce((total, messages) => total + messages.length, 0)}
            </div>
            <div className="text-sm text-gray-400">Total Messages</div>
            <div className="mt-4">
              <GlassButton
                onClick={() => setShowChat(true)}
                variant="neon"
                size="sm"
              >
                Open Chat
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};