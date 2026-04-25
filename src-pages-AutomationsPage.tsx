import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Heart, Zap, ShieldCheck, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useAutomationStore, type AutomationSettings } from '../store/automationStore';

export default function AutomationsPage() {
  const { profile } = useAuthStore();
  const { settings, loading, fetchSettings, updateSettings } = useAutomationStore();

  useEffect(() => {
    if (profile?.relationshipId) {
      fetchSettings(profile.relationshipId);
    }
  }, [profile?.relationshipId]);

  const toggleSetting = (id: string) => {
    if (!profile?.relationshipId || !settings) return;
    const key = id as keyof AutomationSettings;
    updateSettings(profile.relationshipId, { [key]: !settings[key] });
  };

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const automationItems = [
    {
      id: 'anniversaryReminder',
      title: 'Smart Milestone Reminders',
      desc: 'AIRA will nudge you 3 days before any major anniversary.',
      icon: <Bell className="w-5 h-5 text-blue-400" />,
      active: settings.anniversaryReminder,
    },
    {
      id: 'checkInNudge',
      title: 'Partner Care Alerts',
      desc: "Get a notification if your partner hasn't checked in by 8 PM.",
      icon: <Heart className="w-5 h-5 text-rose-400" />,
      active: settings.checkInNudge,
    },
    {
      id: 'streakCelebration',
      title: 'Streak Multipliers',
      desc: 'Unlock exclusive AIRA rewards during high-streak weeks.',
      icon: <Zap className="w-5 h-5 text-yellow-400" />,
      active: settings.streakCelebration,
    }
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8">
        <button 
          onClick={() => window.history.back()}
          className="mb-6 flex items-center gap-2 text-xs font-bold text-[var(--color-text-muted)] hover:text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 rotate-180" /> BACK
        </button>
        <header className="mb-8">
          <h1 className="text-3xl font-extrabold text-white mb-2">Automations</h1>
          <p className="text-[var(--color-text-muted)] text-sm">
            AI-powered tools to keep your relationship effortless and connected.
          </p>
        </header>

        <div className="space-y-4">
          {automationItems.map((item, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={item.id}
              className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-5 relative overflow-hidden group transition-all hover:border-violet-500/30"
            >
              {/* Status Glow */}
              {item.active && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
              )}

              <div className="flex items-start justify-between gap-4 relative z-10">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-center shadow-inner">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-xs text-[var(--color-text-muted)] leading-relaxed max-w-[200px]">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleSetting(item.id as any)}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-200 cursor-pointer ${
                    item.active ? 'bg-violet-500' : 'bg-[var(--color-bg-card)] border border-[var(--color-border)]'
                  }`}
                >
                  <motion.div
                    animate={{ x: item.active ? 24 : 4 }}
                    className={`absolute top-1 w-4 h-4 rounded-full shadow-lg ${
                      item.active ? 'bg-white' : 'bg-[var(--color-text-muted)]'
                    }`}
                  />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Security / Info Card */}
        <div className="mt-8 p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-[var(--radius-xl)] flex gap-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-emerald-400 mb-1">Privacy First</h4>
            <p className="text-xs text-emerald-400/70 leading-relaxed">
              Automations only access your shared relationship data. Your private chats remain end-to-end secure.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
