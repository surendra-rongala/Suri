import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import Button from './Button';
import { useAuthStore } from '../../store/authStore';
import { useCheckInStore } from '../../store/checkInStore';

const MOODS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '❤️', label: 'Loved' },
  { emoji: '😐', label: 'Okay' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😡', label: 'Angry' },
];

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CheckInModal({ isOpen, onClose }: CheckInModalProps) {
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { user, profile } = useAuthStore();
  const { submitCheckIn } = useCheckInStore();

  const handleSubmit = async () => {
    if (!selectedMood || !user || !profile?.partnerId || !profile?.relationshipId) return;
    
    setSubmitting(true);
    try {
      await submitCheckIn(user.uid, profile.partnerId, profile.relationshipId, selectedMood, note);
      onClose();
    } catch (error) {
      console.error('Failed to submit check-in', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed z-50 inset-0 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="w-full max-w-sm bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-6 shadow-[var(--shadow-elevated)] pointer-events-auto">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Daily Check-in</h3>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-[var(--color-bg-card)] text-[var(--color-text-muted)] transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mood Selection */}
              <p className="text-sm text-[var(--color-text-secondary)] mb-3">How are you feeling today?</p>
              <div className="flex justify-between mb-6">
                {MOODS.map((mood) => (
                  <button
                    key={mood.emoji}
                    onClick={() => setSelectedMood(mood.emoji)}
                    className={`text-3xl p-2 rounded-full transition-all cursor-pointer hover:scale-110 ${
                      selectedMood === mood.emoji 
                        ? 'bg-[rgba(232,67,147,0.2)] ring-2 ring-[var(--color-accent-primary)] scale-110' 
                        : 'opacity-50 hover:opacity-100 hover:bg-[var(--color-bg-card)]'
                    }`}
                  >
                    {mood.emoji}
                  </button>
                ))}
              </div>

              {/* Note Input */}
              <p className="text-sm text-[var(--color-text-secondary)] mb-2">Anything to add? <span className="text-xs opacity-50">(optional)</span></p>
              <div className="relative mb-6">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Just a quick thought..."
                  maxLength={100}
                  className="w-full bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-3 text-[15px] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] resize-none focus:outline-none focus:border-[var(--color-border-focus)] transition-colors min-h-[80px]"
                />
                <span className="absolute bottom-2 right-3 text-xs text-[var(--color-text-muted)]">
                  {note.length}/100
                </span>
              </div>

              <Button
                fullWidth
                size="lg"
                onClick={handleSubmit}
                disabled={!selectedMood || submitting}
                loading={submitting}
                icon={<Send className="w-4 h-4" />}
              >
                Share Check-in
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
