import React, { useState, useRef, useEffect } from 'react';
import { generateChatResponseStream } from '../services/geminiService';
import { ChatMessage } from '../types';
import { MessageSquare, X, Send, Cpu, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

const CommsLink: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "CipherBot Online. How can I assist you today?", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    // Create a placeholder for the model response
    const modelMsgId = Date.now();
    setMessages(prev => [...prev, { role: 'model', text: '', timestamp: modelMsgId }]);

    try {
      const stream = await generateChatResponseStream(
        messages.map(m => ({ role: m.role, text: m.text })), 
        userMsg.text
      );

      let fullText = '';
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        fullText += chunkText;
        
        setMessages(prev => prev.map(msg => 
            msg.timestamp === modelMsgId ? { ...msg, text: fullText } : msg
        ));
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "Connection Error: Unable to reach AI Core.", timestamp: Date.now() }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-80 md:w-96 bg-black/90 border border-neon-cyan shadow-[0_0_20px_rgba(0,243,255,0.2)] rounded-lg overflow-hidden flex flex-col"
            style={{ height: '500px' }}
          >
            {/* Header */}
            <div className="bg-neon-cyan/20 p-3 flex justify-between items-center border-b border-neon-cyan">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-matrix-green rounded-full animate-pulse"></div>
                    <span className="font-mono text-xs text-neon-cyan font-bold">COMMS_LINK // CIPHER_BOT</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-neon-cyan hover:text-white">
                    <Minimize2 size={16} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwMDAwIiBmaWxsLW9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4=')]">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 text-sm rounded ${
                            msg.role === 'user' 
                            ? 'bg-neon-cyan/10 border border-neon-cyan/50 text-white' 
                            : 'bg-gray-800 border border-gray-700 text-gray-300'
                        }`}>
                            {msg.role === 'model' ? (
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                            ) : (
                                msg.text
                            )}
                        </div>
                    </div>
                ))}
                {isThinking && (
                    <div className="flex justify-start">
                        <div className="bg-gray-800 border border-gray-700 p-2 rounded text-xs text-neon-cyan animate-pulse">
                            COMPUTING_RESPONSE...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 bg-black border-t border-gray-800 flex gap-2">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type transmission..."
                    className="flex-1 bg-gray-900 text-white text-sm p-2 border border-gray-700 focus:border-neon-cyan focus:outline-none rounded font-mono"
                />
                <button 
                    onClick={handleSend}
                    disabled={!input.trim() || isThinking}
                    className="bg-neon-cyan text-black p-2 rounded hover:bg-white transition-colors disabled:opacity-50"
                >
                    <Send size={16} />
                </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-black border-2 border-neon-cyan text-neon-cyan p-4 rounded-full shadow-[0_0_15px_rgba(0,243,255,0.5)] hover:bg-neon-cyan hover:text-black transition-all duration-300 group"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} className="group-hover:animate-bounce" />}
      </button>

    </div>
  );
};

export default CommsLink;