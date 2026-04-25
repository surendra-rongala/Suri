import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Camera, CalendarHeart } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuthStore } from '../store/authStore';

const AVATAR_COLORS = [
  'from-pink-500 to-purple-600',
  'from-blue-500 to-cyan-400',
  'from-emerald-500 to-teal-400',
  'from-orange-500 to-red-500',
  'from-violet-500 to-fuchsia-500',
  'from-amber-500 to-yellow-400',
];

export default function OnboardingPage() {
  const [displayName, setDisplayName] = useState('');
  const [selectedColor, setSelectedColor] = useState(0);
  const [anniversaryDate, setAnniversaryDate] = useState('');
  const [step, setStep] = useState(1);
  const { user, updateProfile, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleComplete = async () => {
    if (!user || !displayName.trim()) return;
    await updateProfile(user.uid, {
      displayName: displayName.trim(),
      photoURL: `gradient-${selectedColor}`,
      anniversaryDate: anniversaryDate || null,
      onboarded: true,
    });
    navigate('/partner-link');
  };

  return (
    <div className="page-center bg-orbs relative">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm z-10"
      >
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex-1 h-1 rounded-full transition-all duration-500 ${s <= step ? 'gradient-bg' : 'bg-[var(--color-bg-card)]'}`} />
          ))}
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold">Let's set you up</h1>
              <p className="text-[var(--color-text-secondary)] text-sm mt-2">What should your partner call you?</p>
            </div>
            <Input label="Display Name" placeholder="Your name or nickname" value={displayName} onChange={(e) => setDisplayName(e.target.value)} id="onboarding-name" />
            <Button fullWidth size="lg" className="mt-6" disabled={!displayName.trim()} onClick={() => setStep(2)} id="onboarding-next">Continue</Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold">Pick your avatar color</h1>
              <p className="text-[var(--color-text-secondary)] text-sm mt-2">You can upload a photo later</p>
            </div>
            <div className="flex justify-center mb-6">
              <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${AVATAR_COLORS[selectedColor]} flex items-center justify-center text-3xl font-bold text-white shadow-lg`}>
                {displayName.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="flex justify-center gap-3 mb-8">
              {AVATAR_COLORS.map((color, idx) => (
                <motion.button key={idx} whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.95 }} onClick={() => setSelectedColor(idx)}
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${color} cursor-pointer transition-all ${selectedColor === idx ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--color-bg-primary)]' : 'opacity-60 hover:opacity-100'}`}
                />
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button fullWidth size="lg" onClick={() => setStep(3)}>Continue</Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4">
                <CalendarHeart className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold">Your Anniversary</h1>
              <p className="text-[var(--color-text-secondary)] text-sm mt-2">So we can remind you of the big day</p>
            </div>
            <Input 
              type="date" 
              label="Anniversary Date (Optional)" 
              value={anniversaryDate} 
              onChange={(e) => setAnniversaryDate(e.target.value)} 
              id="onboarding-anniversary"
              className="color-scheme-dark"
            />
            <div className="flex gap-3 mt-8">
              <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
              <Button fullWidth size="lg" onClick={handleComplete} loading={loading} id="onboarding-complete">Complete Setup</Button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
