import React from 'react';
import { Message } from '../types';
import { Bot, User, AlertTriangle } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm
          ${isUser ? 'bg-indigo-100' : isError ? 'bg-red-100' : 'bg-white border border-gray-200'}
        `}>
          {isUser ? (
            <User className="w-5 h-5 text-primary" />
          ) : isError ? (
            <AlertTriangle className="w-5 h-5 text-red-500" />
          ) : (
            <Bot className="w-5 h-5 text-emerald-600" />
          )}
        </div>

        {/* Bubble */}
        <div className={`
          flex flex-col
          ${isUser ? 'items-end' : 'items-start'}
        `}>
          <div className={`
            px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap
            ${isUser 
              ? 'bg-primary text-white rounded-tr-none' 
              : isError 
                ? 'bg-red-50 text-red-800 border border-red-100 rounded-tl-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
            }
          `}>
            {message.text}
          </div>
          <span className="text-[10px] text-gray-400 mt-1 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

      </div>
    </div>
  );
};