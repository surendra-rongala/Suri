import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Mic, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useAiraStore } from '../../store/airaStore';
import { useAuthStore } from '../../store/authStore';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { useCheckInStore } from '../../store/checkInStore';
import { db } from '../../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import PremiumModal from './PremiumModal';

export default function AiraDrawer() {
  const { isOpen, isTyping, messages, closeDrawer, sendMessage, continueFree, trackClick } = useAiraStore();
  const { user, profile, checkoutPremium } = useAuthStore();
  const { userCheckIn } = useCheckInStore();
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [streak, setStreak] = useState(0);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);

  // Web Speech API
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = useRef<any>(null);

  useEffect(() => {
    if (SpeechRecognition) {
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.interimResults = false;
      recognition.current.lang = 'en-US';

      recognition.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText(transcript);
        setIsListening(false);
      };

      recognition.current.onerror = () => {
        setIsListening(false);
      };

      recognition.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [SpeechRecognition]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      
      // Fetch streak when drawer opens
      if (profile?.relationshipId) {
        getDoc(doc(db, 'relationships', profile.relationshipId)).then(snap => {
          if (snap.exists()) setStreak(snap.data().streak || 0);
        });
      }
    }
  }, [messages, isOpen, isTyping, profile?.relationshipId]);

  const toggleListen = () => {
    if (isListening) {
      recognition.current?.stop();
    } else {
      setText('');
      recognition.current?.start();
      setIsListening(true);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    const msg = text;
    setText('');
    
    const context = {
      mood: userCheckIn?.mood,
      streak: streak
    };

    await sendMessage(msg, profile, context);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 lg:hidden"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 z-50 h-[85dvh] lg:h-[100dvh] lg:w-[400px] lg:right-0 lg:left-auto lg:top-0 lg:bottom-auto bg-[var(--color-bg-secondary)] border-t lg:border-t-0 lg:border-l border-[var(--color-border)] shadow-2xl flex flex-col rounded-t-[var(--radius-xl)] lg:rounded-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">AIRA</h2>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {profile?.plan === 'premium' ? 'Premium Assistant' : 'Free Assistant (3/day)'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {profile?.plan === 'free' && (
                  <button 
                    onClick={() => setIsPremiumOpen(true)}
                    className="text-[10px] font-bold px-2 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 hover:bg-violet-500 hover:text-white transition-all cursor-pointer"
                  >
                    UPGRADE
                  </button>
                )}
                <button onClick={closeDrawer} className="p-2 rounded-full hover:bg-[var(--color-bg-card)] text-[var(--color-text-muted)] transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isPaywall = msg.id.startsWith('paywall-');
                
                return (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-[var(--radius-lg)] p-3 ${
                    msg.sender === 'user' 
                      ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] rounded-br-sm border border-[var(--color-border)]' 
                      : isPaywall 
                        ? 'bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border-2 border-violet-500/30 text-[var(--color-text-primary)] rounded-bl-sm shadow-[0_0_20px_rgba(139,92,246,0.1)]'
                        : 'bg-violet-500/10 border border-violet-500/20 text-[var(--color-text-primary)] rounded-bl-sm'
                  }`}>
                    {/* Title */}
                    {msg.title && (
                      <h4 className={`font-bold mb-1 ${isPaywall ? 'text-lg text-white' : 'text-violet-400'}`}>{msg.title}</h4>
                    )}

                    {/* Text */}
                    {!isPaywall && <p className="text-[15px] whitespace-pre-wrap leading-relaxed">{msg.text}</p>}
                    
                    {/* Paywall Content */}
                    {isPaywall && (
                      <div className="mt-3 space-y-4">
                        <ul className="space-y-2.5">
                          {[
                            'Personalized by mood & history',
                            'High-conversion picks (fast delivery)',
                            'Unlimited suggestions'
                          ].map((bullet, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                              {bullet}
                            </li>
                          ))}
                        </ul>

                        <div className="pt-2 flex flex-col gap-2">
                          <button 
                            onClick={checkoutPremium}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold text-sm shadow-lg hover:shadow-xl transition-all active:scale-[0.98] cursor-pointer"
                          >
                            Unlock Premium ₹99/month
                          </button>
                          <button 
                            onClick={() => {
                              const lastUserMsg = [...messages].reverse().find(m => m.sender === 'user');
                              if (lastUserMsg) continueFree(lastUserMsg.text, profile);
                            }}
                            className="w-full py-2.5 rounded-xl border border-white/10 text-[var(--color-text-muted)] font-medium text-xs hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            Continue Free (limited)
                          </button>
                        </div>
                        
                        <p className="text-[10px] text-center text-orange-400 font-bold uppercase tracking-wider mt-2">
                          Best ideas are prioritized for premium users
                        </p>
                      </div>
                    )}
                    
                    {/* Items List */}
                    {msg.items && msg.items.length > 0 && (
                      <div className="mt-4 space-y-4">
                        {msg.items.map((item, idx) => (
                          <div key={idx} className="bg-[var(--color-bg-card)] rounded-[var(--radius-md)] border border-[var(--color-border)] overflow-hidden shadow-sm">
                            {item.image && (
                              <img src={item.image} alt={item.name} className="w-full h-32 object-cover" />
                            )}
                            <div className="p-4">
                              <h5 className="font-bold text-base text-[var(--color-text-primary)] leading-tight">{item.name}</h5>
                              
                              {item.reason && (
                                <p className="text-[13px] text-[var(--color-text-secondary)] mt-2 leading-relaxed opacity-90">
                                  {item.reason}
                                </p>
                              )}

                              {item.urgency && (
                                <div className="mt-4 flex items-center gap-1.5 text-[11px] font-bold text-orange-400 uppercase tracking-widest bg-orange-500/10 w-fit px-2 py-0.5 rounded-sm">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  {item.urgency}
                                </div>
                              )}

                              {item.link && (
                                <a 
                                  href={item.link} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  onClick={() => user && trackClick(user.uid, item.name)}
                                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-sm font-bold shadow-[0_4px_15px_rgba(124,58,237,0.3)] hover:shadow-[0_6px_20px_rgba(124,58,237,0.4)] transition-all active:scale-95 group"
                                >
                                  View Gift <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    

                  </div>
                </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-[var(--radius-lg)] rounded-bl-sm p-4 bg-violet-500/10 border border-violet-500/20 flex gap-1.5 items-center">
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2 h-2 rounded-full bg-violet-400" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 rounded-full bg-violet-400" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 rounded-full bg-violet-400" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)] shrink-0 pb-safe">
              <form onSubmit={handleSend} className="flex items-end gap-2">
                {SpeechRecognition && (
                  <button
                    type="button"
                    onClick={toggleListen}
                    className={`w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isListening 
                        ? 'bg-red-500/20 text-red-500 animate-pulse border border-red-500/50' 
                        : 'bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-violet-400'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                )}
                <div className="flex-1 relative">
                  <Input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={isListening ? "Listening..." : "Ask AIRA..."}
                    className={`bg-[var(--color-bg-card)] rounded-full py-3 ${isListening ? 'placeholder-red-400' : ''}`}
                    disabled={isTyping}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!text.trim() || isTyping}
                  className="w-12 h-12 flex-shrink-0 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:scale-105 cursor-pointer"
                >
                  <Send className="w-5 h-5 ml-1" />
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
      <PremiumModal isOpen={isPremiumOpen} onClose={() => setIsPremiumOpen(false)} />
    </AnimatePresence>
  );
}
