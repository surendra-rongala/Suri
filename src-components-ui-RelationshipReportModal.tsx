import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, TrendingUp, Heart, MessageCircle } from 'lucide-react';
import Button from './Button';

interface RelationshipReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export default function RelationshipReportModal({ isOpen, onClose, onUpgrade }: RelationshipReportModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-sm bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 p-6 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <Sparkles className="w-24 h-24" />
              </div>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5" />
                <span className="font-semibold text-sm uppercase tracking-wider">AIRA Insight</span>
              </div>
              <h2 className="text-2xl font-bold">Weekly Relationship Report</h2>
              <p className="text-white/80 text-sm mt-1">Generated based on your check-ins & chats.</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="bg-[var(--color-bg-elevated)] p-4 rounded-[var(--radius-lg)] flex items-start gap-3">
                <Heart className="w-5 h-5 text-pink-500 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-sm">Emotional Resonance: High</h4>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">Both of you reported positive moods for 5 consecutive days this week. You are in sync!</p>
                </div>
              </div>

              <div className="bg-[var(--color-bg-elevated)] p-4 rounded-[var(--radius-lg)] flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-sm">Communication Volume: Steady</h4>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">You exchanged 120 messages this week. Most active time: 8:00 PM.</p>
                </div>
              </div>

              <div className="bg-[var(--color-bg-elevated)] p-4 rounded-[var(--radius-lg)] flex items-start gap-3 relative overflow-hidden group">
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-4 text-center">
                  <TrendingUp className="w-6 h-6 text-yellow-400 mb-2" />
                  <p className="text-sm font-bold text-white mb-2">Unlock Deep Insights</p>
                  <Button size="sm" className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black border-none text-xs h-8" onClick={() => { onClose(); onUpgrade(); }}>
                    Upgrade to Premium
                  </Button>
                </div>
                <TrendingUp className="w-5 h-5 text-yellow-500 mt-0.5 shrink-0 opacity-20" />
                <div className="opacity-20 blur-[2px]">
                  <h4 className="font-semibold text-sm">Conflict Prediction</h4>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">Analysis of tone suggests potential friction regarding schedule alignment...</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
