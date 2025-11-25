import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { InputArea } from './components/InputArea';
import { MessageBubble } from './components/MessageBubble';
import { Message } from './types';
import { Chat } from '@google/genai';
import { createChatSession, sendMessageToGemini } from './services/geminiService';
import { HeartHandshake, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [initError, setInitError] = useState<boolean>(false);
  
  // Use a Ref to persist the chat session across re-renders without triggering them
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat session on mount
  useEffect(() => {
    const initChat = () => {
      try {
        chatSessionRef.current = createChatSession();
        setInitError(false);
      } catch (e) {
        console.error("Failed to initialize chat session", e);
        setInitError(true);
      }
    };
    initChat();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    // Try to re-initialize if it failed previously or is missing
    if (!chatSessionRef.current) {
        try {
            chatSessionRef.current = createChatSession();
            setInitError(false);
        } catch (e) {
            console.error("Re-initialization failed", e);
            setInitError(true);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'model',
                text: "I'm having trouble connecting to my brain. Please check your internet connection or API configuration.",
                timestamp: new Date(),
                isError: true
            }]);
            return;
        }
    }

    setHasStarted(true);
    const userMsgId = Date.now().toString();
    const newUserMsg: Message = {
      id: userMsgId,
      role: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(chatSessionRef.current, text);
      
      const botMsgId = (Date.now() + 1).toString();
      const newBotMsg: Message = {
        id: botMsgId,
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, newBotMsg]);
    } catch (error) {
      const errorMsgId = (Date.now() + 1).toString();
      const errorMsg: Message = {
        id: errorMsgId,
        role: 'model',
        text: "I'm having trouble connecting right now. Please check your connection and try again.",
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans">
      <Header />

      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth w-full max-w-3xl mx-auto p-4 pb-32">
        {initError && !hasStarted && (
           <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4 flex items-center gap-3">
             <AlertCircle size={24} />
             <div>
               <p className="font-medium">Connection Error</p>
               <p className="text-sm">Unable to initialize the AI service. Please check your API key configuration.</p>
             </div>
           </div>
        )}

        {!hasStarted && messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6 animate-fade-in">
            <div className="bg-teal-100 p-6 rounded-full mb-6 text-teal-600 shadow-inner">
              <HeartHandshake size={48} />
            </div>
            <h2 className="text-2xl font-semibold text-slate-800 mb-3">Hello, I'm Serene.</h2>
            <p className="text-slate-500 max-w-md leading-relaxed">
              I'm here to provide a safe, non-judgmental space for you. Whether you're feeling anxious, overwhelmed, or just need to talk, I'm ready to listen.
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
              <button 
                onClick={() => handleSend("I'm feeling really anxious today.")}
                className="p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-teal-400 hover:text-teal-700 hover:shadow-md transition-all text-left"
              >
                "I'm feeling really anxious today."
              </button>
              <button 
                onClick={() => handleSend("Can you help me with a breathing exercise?")}
                className="p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-teal-400 hover:text-teal-700 hover:shadow-md transition-all text-left"
              >
                "Help me with a breathing exercise."
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 pt-4">
             {messages.map(msg => (
               <MessageBubble key={msg.id} message={msg} />
             ))}
             {isLoading && (
               <div className="flex justify-start w-full animate-pulse">
                 <div className="bg-teal-600/10 p-4 rounded-2xl rounded-bl-none flex gap-1.5 items-center">
                    <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 </div>
               </div>
             )}
             <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <InputArea onSend={handleSend} isLoading={isLoading} />
    </div>
  );
};

export default App;