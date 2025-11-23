import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Github, Menu } from 'lucide-react';
import { FileUploader } from './components/FileUploader';
import { ChatMessage } from './components/ChatMessage';
import { Button } from './components/Button';
import { Message, FileData, UploadStatus } from './types';
import { WELCOME_MESSAGE } from './constants';
import { generateDocumentResponse } from './services/geminiService';

export default function App() {
  const [file, setFile] = useState<FileData | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>(UploadStatus.IDLE);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'model', text: WELCOME_MESSAGE, timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileSelect = (fileData: FileData) => {
    setFile(fileData);
    setUploadStatus(UploadStatus.READY);
    setMessages(prev => [
      ...prev,
      { 
        id: Date.now().toString(), 
        role: 'model', 
        text: `I've processed "${fileData.name}". What would you like to know about it?`, 
        timestamp: Date.now() 
      }
    ]);
  };

  const handleReset = () => {
    setFile(null);
    setUploadStatus(UploadStatus.IDLE);
    setMessages([{ id: 'welcome', role: 'model', text: WELCOME_MESSAGE, timestamp: Date.now() }]);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!input.trim() || isLoading || !file) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Filter out the welcome message and any error messages for the API history context if needed
    // But for simplicity in our service, we just pass all valid conversation turns.
    // The service helper reconstructs the prompt with the file at the top.
    const conversationHistory = messages.filter(m => m.id !== 'welcome' && !m.isError);

    try {
      const responseText = await generateDocumentResponse(
        process.env.API_KEY || '',
        file.base64,
        conversationHistory,
        userMessage.text
      );

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I encountered an error while processing your request. Please check your API key or try again.",
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-80 flex-col bg-white border-r border-gray-200 z-10">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-2 text-primary">
            <Sparkles className="w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight text-gray-900">DocuMind</h1>
          </div>
          <p className="mt-2 text-xs text-gray-500">Powered by Gemini 2.5 Flash</p>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Active Document</h2>
          <FileUploader 
            onFileSelect={handleFileSelect} 
            onReset={handleReset}
            status={uploadStatus}
            file={file}
          />
          
          {file && (
            <div className="mt-8">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">About</h2>
              <div className="bg-indigo-50 rounded-lg p-4 text-sm text-indigo-900">
                <p className="leading-relaxed">
                  Your document is securely processed in the browser's memory. 
                  Gemini's 1M+ token context window allows for comprehensive analysis of the entire file.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <a 
            href="#" 
            className="flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            <Github className="w-4 h-4 mr-2" />
            <span>View Source</span>
          </a>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative w-full max-w-full">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200 z-20">
          <div className="flex items-center space-x-2 text-primary">
            <Sparkles className="w-5 h-5" />
            <span className="font-bold text-gray-900">DocuMind</span>
          </div>
          {/* In a real app, this would toggle a mobile drawer for the file uploader */}
          <Button variant="ghost" size="sm">
            <Menu className="w-5 h-5" />
          </Button>
        </header>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 scrollbar-hide">
           {/* Mobile File Uploader (visible only if no file selected on mobile) */}
           <div className="md:hidden mb-6">
            {!file && (
               <FileUploader 
               onFileSelect={handleFileSelect} 
               onReset={handleReset}
               status={uploadStatus}
               file={file}
             />
            )}
           </div>

           <div className="max-w-3xl mx-auto w-full pb-4">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            
            {isLoading && (
              <div className="flex items-center space-x-2 text-gray-400 text-sm ml-12 animate-pulse">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                <span>Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
           </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="max-w-3xl mx-auto w-full">
            <form onSubmit={handleSendMessage} className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={file ? "Ask a question about the document..." : "Please upload a document first..."}
                disabled={!file || isLoading}
                className="w-full pl-4 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 placeholder-gray-400"
              />
              <div className="absolute right-2">
                <Button 
                  type="submit" 
                  disabled={!input.trim() || !file || isLoading}
                  variant="primary"
                  className="rounded-lg !p-2"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </form>
            <p className="text-center text-xs text-gray-400 mt-3">
              Gemini 2.5 Flash can make mistakes. Please review important information.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}