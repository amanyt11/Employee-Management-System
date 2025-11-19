'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard, GlassButton } from '@/components/ui';
import { Users, MessageCircle, Bell, Send, MoreHorizontal } from 'lucide-react';
import { Employee } from '@/types';

interface Message {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: Date;
  avatarColor: string;
}

interface OnlineUser {
  id: string;
  name: string;
  avatarColor: string;
  lastActive: Date;
}

interface CollaborationPanelProps {
  currentUser: Employee;
  employees: Employee[];
}

export const CollaborationPanel: React.FC<CollaborationPanelProps> = ({ currentUser, employees }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      userId: 'user2',
      userName: 'Alex Johnson',
      content: 'Hey team, don\'t forget about the meeting today at 3 PM',
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      avatarColor: 'bg-neon-blue'
    },
    {
      id: '2',
      userId: 'user3',
      userName: 'Sarah Williams',
      content: 'I\'ve finished the performance reports. Will share them shortly.',
      timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
      avatarColor: 'bg-neon-purple'
    }
  ]);
  
  const [onlineUsers] = useState<OnlineUser[]>([
    {
      id: 'user1',
      name: currentUser.firstName + ' ' + currentUser.lastName,
      avatarColor: 'bg-neon-green',
      lastActive: new Date()
    },
    {
      id: 'user2',
      name: 'Alex Johnson',
      avatarColor: 'bg-neon-blue',
      lastActive: new Date(Date.now() - 300000) // 5 minutes ago
    },
    {
      id: 'user4',
      name: 'Michael Chen',
      avatarColor: 'bg-neon-orange',
      lastActive: new Date(Date.now() - 600000) // 10 minutes ago
    }
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;
    
    const message: Message = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.firstName + ' ' + currentUser.lastName,
      content: newMessage,
      timestamp: new Date(),
      avatarColor: 'bg-neon-green'
    };
    
    setMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${isExpanded ? 'w-96' : 'w-12 h-12'}`}>
      {!isExpanded ? (
        <GlassButton
          variant="neon"
          className="w-12 h-12 rounded-full p-0 flex items-center justify-center"
          onClick={() => setIsExpanded(true)}
        >
          <MessageCircle className="w-6 h-6" />
          {messages.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {messages.length}
            </span>
          )}
        </GlassButton>
      ) : (
        <GlassCard className="p-0">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-neon-blue" />
              <h3 className="font-semibold">Team Collaboration</h3>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Users className="w-5 h-5 text-white/70" />
                <span className="absolute -top-1 -right-1 bg-neon-green text-slate-900 text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {onlineUsers.length}
                </span>
              </div>
              <GlassButton 
                variant="ghost" 
                size="sm"
                onClick={() => setIsExpanded(false)}
                className="p-1"
              >
                <MoreHorizontal className="w-4 h-4" />
              </GlassButton>
            </div>
          </div>
          
          {/* Online Users */}
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-white/80">Online Users</h4>
              <span className="text-xs text-neon-green">{onlineUsers.length} online</span>
            </div>
            <div className="flex gap-2">
              {onlineUsers.map(user => (
                <div key={user.id} className="relative" title={user.name}>
                  <div className={`w-8 h-8 rounded-full ${user.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="absolute bottom-0 right-0 w-2 h-2 bg-neon-green rounded-full border-2 border-slate-900"></div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Messages */}
          <div className="max-h-64 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-white/50">
                <MessageCircle className="w-8 h-8 mx-auto mb-2" />
                <p>No messages yet</p>
                <p className="text-sm">Be the first to start a conversation!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map(message => (
                  <div 
                    key={message.id} 
                    className={`flex gap-3 ${message.userId === currentUser.id ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-full ${message.avatarColor} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                      {message.userName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className={`max-w-[70%] ${message.userId === currentUser.id ? 'text-right' : ''}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-white/80">
                          {message.userName}
                        </span>
                        <span className="text-xs text-white/50">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      <div 
                        className={`rounded-lg px-3 py-2 ${
                          message.userId === currentUser.id 
                            ? 'bg-neon-blue/20 text-white ml-auto' 
                            : 'bg-white/10 text-white'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Message Input */}
          <div className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-blue text-sm"
              />
              <GlassButton
                variant="neon"
                size="sm"
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
              >
                <Send className="w-4 h-4" />
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};