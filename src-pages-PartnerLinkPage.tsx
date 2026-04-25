import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Link2, Copy, Check, Heart, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { useAuthStore } from '../store/authStore';
import { db } from '../services/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

export default function PartnerLinkPage() {
  const [partnerCode, setPartnerCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState('');
  const [linkSuccess, setLinkSuccess] = useState(false);
  const { profile, user, fetchProfile } = useAuthStore();
  const navigate = useNavigate();

  const myCode = profile?.partnerCode || '--------';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(myCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLink = async () => {
    if (!user || !partnerCode.trim()) return;
    setLinking(true);
    setLinkError('');

    try {
      if (partnerCode.trim().toUpperCase() === myCode) {
        setLinkError("You can't link with yourself!");
        setLinking(false);
        return;
      }

      const q = query(collection(db, 'users'), where('partnerCode', '==', partnerCode.trim().toUpperCase()));
      const snap = await getDocs(q);

      if (snap.empty) {
        setLinkError('No user found with that code. Double-check and try again.');
        setLinking(false);
        return;
      }

      const partnerDoc = snap.docs[0];
      const partnerData = partnerDoc.data();

      if (partnerData.partnerId) {
        setLinkError('This user is already linked with someone.');
        setLinking(false);
        return;
      }

      const relationshipId = `${user.uid}_${partnerDoc.id}`;
      await setDoc(doc(db, 'relationships', relationshipId), {
        users: [user.uid, partnerDoc.id],
        createdAt: serverTimestamp(),
        streak: 0,
        lastActivity: serverTimestamp(),
      });

      await updateDoc(doc(db, 'users', user.uid), { partnerId: partnerDoc.id, relationshipId });
      await updateDoc(doc(db, 'users', partnerDoc.id), { partnerId: user.uid, relationshipId });

      await fetchProfile(user.uid);
      setLinkSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch {
      setLinkError('Something went wrong. Please try again.');
    } finally {
      setLinking(false);
    }
  };

  if (linkSuccess) {
    return (
      <div className="page-center bg-orbs relative">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }} className="text-center z-10">
          <div className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
            <Heart className="w-10 h-10 text-white" fill="white" />
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-2">You're Linked!</h1>
          <p className="text-[var(--color-text-secondary)]">Redirecting to your dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-center bg-orbs relative">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-sm z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4">
            <Link2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Link with your partner</h1>
          <p className="text-[var(--color-text-secondary)] text-sm mt-2">Share your code or enter theirs</p>
        </div>

        {/* My Code */}
        <Card className="mb-6">
          <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Your Link Code</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-mono font-bold tracking-[0.3em] gradient-text">{myCode}</span>
            <Button variant="ghost" size="sm" onClick={handleCopy} icon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}>
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </Card>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-[var(--color-border)]" />
          <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">or enter partner's code</span>
          <div className="flex-1 h-px bg-[var(--color-border)]" />
        </div>

        {/* Error */}
        {linkError && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 p-3 rounded-[var(--radius-md)] bg-[rgba(255,107,107,0.1)] border border-[var(--color-error)] text-[var(--color-error)] text-sm">
            {linkError}
          </motion.div>
        )}

        {/* Partner Code Input */}
        <Input label="Partner's Code" placeholder="XXXXXXXX" value={partnerCode} onChange={(e) => setPartnerCode(e.target.value.toUpperCase())} maxLength={8} className="text-center font-mono tracking-[0.3em] text-lg" id="partner-code-input" />

        <Button fullWidth size="lg" className="mt-4" onClick={handleLink} loading={linking} disabled={partnerCode.length < 8} icon={<ArrowRight className="w-5 h-5" />} id="partner-link-submit">
          Link Now
        </Button>

        <Button variant="ghost" fullWidth className="mt-3" onClick={() => navigate('/')} id="partner-link-skip">
          Skip for now
        </Button>
      </motion.div>
    </div>
  );
}
