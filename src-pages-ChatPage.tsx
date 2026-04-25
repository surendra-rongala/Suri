import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import Input from '../components/ui/Input';

export default function ChatPage() {
  const [text, setText] = useState('');
  
  const { user, profile } = useAuthStore();
  const { messages, loading, initialize, sendMessage, cleanup } = useChatStore();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const partnerId = profile?.partnerId;

  useEffect(() => {
    if (user && partnerId) {
      initialize(user.uid, partnerId);
    }
    return () => {
      cleanup();
    };
  }, [user, partnerId, initialize, cleanup]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user || !partnerId) return;
    
    const msg = text;
    setText('');
    
    await sendMessage(user.uid, partnerId, msg);
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, 'h:mm a');
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-[var(--color-bg-primary)] w-full items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--color-border)] border-t-[var(--color-accent-primary)] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-[var(--color-bg-primary)] w-full relative">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-[var(--color-bg-glass)] backdrop-blur-md border-b border-[var(--color-border)] sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 rounded-full hover:bg-[var(--color-bg-card)] transition-colors cursor-pointer text-[var(--color-text-secondary)]">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-semibold text-[var(--color-text-primary)]">Partner Chat</h2>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center px-6">
            <p className="text-[var(--color-text-secondary)] text-sm">
              No messages yet. Send a message to start!
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const isMe = msg.senderId === user?.uid;
            const showTime = idx === 0 || 
              (msg.timestamp && messages[idx-1]?.timestamp && 
              msg.timestamp.toMillis() - messages[idx-1].timestamp.toMillis() > 300000);

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                layout
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                {showTime && (
                  <span className="text-[10px] text-[var(--color-text-muted)] mb-2 px-2">
                    {formatTime(msg.timestamp)}
                  </span>
                )}
                
                <div className={`
                  max-w-[80%] rounded-[var(--radius-lg)] px-4 py-2.5 shadow-sm
                  ${isMe 
                    ? 'bg-gradient-to-br from-[var(--color-accent-gradient-start)] to-[var(--color-accent-gradient-end)] text-white rounded-br-sm' 
                    : 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] border border-[var(--color-border)] rounded-bl-sm'}
                `}>
                  <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">{msg.text}</p>
                </div>
              </motion.div>
            );
          })}
          </AnimatePresence>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Zone */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[var(--color-bg-primary)] p-4 border-t border-[var(--color-border)] z-20 pb-safe">
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <div className="flex-1 relative">
            <Input
              value={text}
              onChange={handleTextChange}
              placeholder="Message..."
              className="bg-[var(--color-bg-card)] rounded-full py-3"
            />
          </div>
          <button
            type="submit"
            disabled={!text.trim()}
            className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:scale-105 cursor-pointer bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)]"
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
