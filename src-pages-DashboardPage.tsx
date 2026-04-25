import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart, MessageCircle, Calendar, Sparkles, Link2,
  Gift, AlertCircle, TrendingUp, Settings, Bell, Zap,
  BookHeart, Flame, LogOut
} from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { differenceInDays, differenceInHours, parseISO, setYear, isBefore } from 'date-fns';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import CheckInModal from '../components/ui/CheckInModal';
import RelationshipReportModal from '../components/ui/RelationshipReportModal';
import PremiumModal from '../components/ui/PremiumModal';
import { useAuthStore } from '../store/authStore';
import { useCheckInStore } from '../store/checkInStore';
import { useAiraStore } from '../store/airaStore';
import { db } from '../services/firebase';

const AVATAR_COLORS = [
  'from-pink-500 to-purple-600',
  'from-blue-500 to-cyan-400',
  'from-emerald-500 to-teal-400',
  'from-orange-500 to-red-500',
  'from-violet-500 to-fuchsia-500',
  'from-amber-500 to-yellow-400',
];

function getAvatarGradient(photoURL: string | undefined) {
  if (!photoURL) return AVATAR_COLORS[0];
  const idx = parseInt(photoURL.replace('gradient-', ''), 10);
  return AVATAR_COLORS[idx] || AVATAR_COLORS[0];
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { user, profile, logout } = useAuthStore();
  const { userCheckIn, partnerCheckIn, fetchTodayCheckIns, loading: checkInLoading } = useCheckInStore();
  const { toggleDrawer } = useAiraStore();
  const navigate = useNavigate();
  
  const [streak, setStreak] = useState(0);
  const [lastActivity, setLastActivity] = useState<Date | null>(null);
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);

  const isLinked = !!profile?.partnerId;
  const relationshipId = profile?.relationshipId;
  const displayName = profile?.displayName || 'You';

  useEffect(() => {
    if (profile?.partnerId && user) {
      fetchTodayCheckIns(user.uid, profile.partnerId);
    }
  }, [profile?.partnerId, user, fetchTodayCheckIns]);

  useEffect(() => {
    if (relationshipId && user) {
      const unsub = onSnapshot(doc(db, 'relationships', relationshipId), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          
          // Logic to visually reset streak if day was missed
          const today = new Date().toISOString().split('T')[0];
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          const lastStreakDate = data.lastStreakDate || '';
          
          if (lastStreakDate !== today && lastStreakDate !== yesterdayStr) {
            setStreak(0);
          } else {
            setStreak(data.streak || 0);
          }

          if (data.lastActivity) {
            setLastActivity(data.lastActivity.toDate());
          }
        }
      });
      return () => unsub();
    }
  }, [relationshipId, user]);

  const handleActionClick = (path: string, comingSoon?: boolean) => {
    if (comingSoon) return;
    if (path === 'check-in') {
      setIsCheckInOpen(true);
    } else if (path === 'aira') {
      toggleDrawer();
    } else if (path === 'report') {
      setIsReportOpen(true);
    } else {
      navigate(path);
    }
  };

    const quickActions = [
    { icon: <MessageCircle className="w-6 h-6" />, label: 'Chat', desc: 'Send a message', color: 'from-blue-500 to-cyan-400', path: '/chat', comingSoon: !isLinked },
    { icon: <BookHeart className="w-6 h-6" />, label: 'Timeline', desc: 'Shared memories', color: 'from-pink-500 to-rose-400', path: '/timeline', comingSoon: !isLinked },
    { icon: <Zap className="w-6 h-6" />, label: 'Automations', desc: 'Smart logic', color: 'from-violet-500 to-purple-600', path: '/automations', comingSoon: !isLinked },
    { icon: <Calendar className="w-6 h-6" />, label: 'Check-in', desc: userCheckIn ? 'Done today' : 'Daily mood', color: userCheckIn ? 'from-gray-500 to-gray-600' : 'from-emerald-500 to-teal-400', path: 'check-in', comingSoon: !isLinked || !!userCheckIn },
    { icon: <TrendingUp className="w-6 h-6" />, label: 'Insights', desc: 'AI Report', color: 'from-yellow-400 to-orange-500', path: 'report', comingSoon: !isLinked },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Calculations for Automations
  const hoursSinceActivity = lastActivity ? differenceInHours(new Date(), lastActivity) : 0;
  const showNudge = isLinked && lastActivity && hoursSinceActivity > 24;

  let daysToAnniversary: number | null = null;
  if (profile?.anniversaryDate) {
    const today = new Date();
    const annivDate = parseISO(profile.anniversaryDate);
    let nextAnniv = setYear(annivDate, today.getFullYear());
    if (isBefore(nextAnniv, today)) {
      nextAnniv = setYear(annivDate, today.getFullYear() + 1);
    }
    daysToAnniversary = differenceInDays(nextAnniv, today);
  }

  return (
    <div className="page-container bg-orbs relative overflow-y-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between pt-2 pb-6 z-10 relative">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarGradient(profile?.photoURL)} flex items-center justify-center text-lg font-bold text-white shadow-lg`}>
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)]">Welcome back</p>
            <h2 className="text-lg font-semibold">{displayName}</h2>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer">
            <Bell className="w-5 h-5" />
          </button>
          <button 
            onClick={() => navigate('/automations')}
            className="p-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-violet-400 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Smart Nudge */}
      {showNudge && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="z-10 relative mb-6">
          <div className="bg-gradient-to-r from-orange-500/10 to-rose-500/10 border border-orange-500/20 rounded-[var(--radius-lg)] p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-orange-400" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-orange-400">Quiet lately?</h4>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">You haven't checked in with your partner today. Send a quick message!</p>
            </div>
            <Button size="sm" onClick={() => navigate('/chat')} className="bg-orange-500 hover:bg-orange-600 border-none">Chat</Button>
          </div>
        </motion.div>
      )}

      {/* Moods Row */}
      {isLinked && (
        <div className="grid grid-cols-2 gap-3 mb-4 z-10 relative">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 }}>
            <Card glass className="flex flex-col items-center justify-center p-4">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Your Mood</span>
              <div className="text-3xl mb-1">{userCheckIn?.mood || '❓'}</div>
              <p className="text-[10px] text-[var(--color-text-secondary)]">{userCheckIn ? 'Checked in' : 'Pending'}</p>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
            <Card glass className="flex flex-col items-center justify-center p-4">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Partner Mood</span>
              <div className="text-3xl mb-1">{partnerCheckIn?.mood || '❓'}</div>
              <p className="text-[10px] text-[var(--color-text-secondary)]">{partnerCheckIn ? 'Checked in' : 'Pending'}</p>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Streak & Anniversary Row */}
      <div className="grid grid-cols-2 gap-3 mb-6 z-10 relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card glass className="h-full">
            <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Streak</p>
            <div className="flex items-center gap-2">
              <Flame className={`w-5 h-5 ${streak > 0 ? 'text-orange-400 animate-pulse' : 'text-[var(--color-text-muted)]'}`} />
              <span className={`text-2xl font-bold ${streak > 0 ? 'gradient-text' : 'text-[var(--color-text-muted)]'}`}>{streak}</span>
              <span className="text-xs text-[var(--color-text-secondary)]">days</span>
            </div>
          </Card>
        </motion.div>

        {daysToAnniversary !== null ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card glass className="h-full bg-gradient-to-br from-pink-500/5 to-purple-500/5">
              <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Anniversary</p>
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-pink-400" />
                <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">{daysToAnniversary}</span>
                <span className="text-xs text-[var(--color-text-secondary)]">days</span>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card glass className="h-full flex items-center justify-center opacity-50 cursor-pointer hover:opacity-100 transition-opacity">
              <p className="text-xs font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Add Anniversary
              </p>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Partner Link CTA if not linked */}
      {!isLinked && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="z-10 relative mb-6">
          <Card className="border-dashed border-[var(--color-accent-primary)] bg-[rgba(232,67,147,0.05)]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center flex-shrink-0 animate-pulse-glow">
                <Link2 className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm">Link with your partner</h3>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Share your code to start your journey together</p>
              </div>
              <Button size="sm" onClick={() => navigate('/partner-link')}>Link</Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div variants={container} initial="hidden" animate="show" className="z-10 relative">
        <h3 className="text-sm font-medium text-[var(--color-text-muted)] uppercase tracking-wider mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {quickActions.map((action, idx) => (
            <motion.div key={idx} variants={item}>
              <Card 
                onClick={() => handleActionClick(action.path, action.comingSoon)}
                className={`transition-all duration-300 group ${action.comingSoon ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer hover:border-[var(--color-border-focus)] hover:-translate-y-1'}`}
              >
                <div className={`w-10 h-10 rounded-[var(--radius-md)] bg-gradient-to-br flex items-center justify-center text-white mb-3 ${action.comingSoon ? '' : 'group-hover:scale-110'} transition-transform ${action.color}`}>
                  {action.icon}
                </div>
                <h4 className="font-semibold text-sm">{action.label}</h4>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{action.desc}</p>
                {action.comingSoon && action.label !== 'Check-in' && (
                  <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]">Coming soon</span>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Bottom */}
      <div className="mt-auto pb-6 z-10 relative flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
            <Heart className="w-3 h-3 text-[var(--color-accent-primary)]" fill="currentColor" />
            Love Link v3.0
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} icon={<LogOut className="w-4 h-4" />}>
            Sign out
          </Button>
        </div>
      </div>

      <CheckInModal isOpen={isCheckInOpen} onClose={() => setIsCheckInOpen(false)} />
      <RelationshipReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} onUpgrade={() => setIsPremiumOpen(true)} />
      <PremiumModal isOpen={isPremiumOpen} onClose={() => setIsPremiumOpen(false)} />
    </div>
  );
}
