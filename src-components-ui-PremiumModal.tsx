import { motion, AnimatePresence } from 'framer-motion';
import { X, Crown, CheckCircle2, Sparkles, CalendarHeart } from 'lucide-react';
import Button from './Button';

import { useAuthStore } from '../../store/authStore';
import { useState } from 'react';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PremiumModal({ isOpen, onClose }: PremiumModalProps) {
  const features = [
    { icon: <Sparkles className="w-5 h-5 text-violet-400" />, text: 'Unlimited AIRA access with priority responses' },
    { icon: <CalendarHeart className="w-5 h-5 text-pink-400" />, text: 'Exclusive tailored date plans & reservations' },
    { icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />, text: 'Unlimited memory timeline storage & high-res media' },
    { icon: <Crown className="w-5 h-5 text-yellow-400" />, text: 'Sponsored experiences (restaurants, events)' },
  ];

  const { checkoutPremium } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleRazorpayCheckout = async () => {
    setLoading(true);
    try {
      await checkoutPremium();
      onClose();
    } catch (err) {
      console.error("Payment failed or cancelled", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            className="relative w-full max-w-sm bg-[var(--color-bg-secondary)] border border-yellow-500/30 rounded-[var(--radius-xl)] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="relative pt-12 pb-6 px-6 text-center overflow-hidden">
              {/* Background gradient effect */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-yellow-500/20 rounded-full blur-[50px]" />
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-pink-500/20 rounded-full blur-[50px]" />
              
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] hover:bg-[var(--color-bg-elevated)] transition-colors z-10"
              >
                <X className="w-4 h-4 text-[var(--color-text-muted)]" />
              </button>

              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.4)] mb-4 relative z-10">
                <Crown className="w-8 h-8 text-black" fill="currentColor" />
              </div>

              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-600 relative z-10">
                Love Link Premium
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] mt-2 relative z-10">
                Elevate your relationship with our most advanced AI tools.
              </p>
            </div>

            {/* Features */}
            <div className="px-6 pb-6 space-y-4">
              <div className="space-y-3">
                {features.map((feat, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.1 }}
                    key={i} 
                    className="flex items-start gap-3"
                  >
                    <div className="mt-0.5 shrink-0 bg-[var(--color-bg-elevated)] p-1.5 rounded-full border border-[var(--color-border)]">
                      {feat.icon}
                    </div>
                    <p className="text-sm text-[var(--color-text-secondary)]">{feat.text}</p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-3xl font-bold text-white">$9.99</span>
                  <span className="text-sm text-[var(--color-text-muted)] mt-2">/ month</span>
                </div>
                <Button 
                  onClick={handleRazorpayCheckout}
                  loading={loading}
                  disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black border-none font-bold text-lg shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:shadow-[0_0_30px_rgba(234,179,8,0.5)] transition-all"
                >
                  Upgrade Now
                </Button>
                <p className="text-center text-[10px] text-[var(--color-text-muted)] mt-4">
                  Cancel anytime. Billed to your linked account.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
