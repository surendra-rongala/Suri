import { Sparkles } from 'lucide-react';
import { useAiraStore } from '../../store/airaStore';
import AiraDrawer from './AiraDrawer';

interface GlobalLayoutProps {
  children: React.ReactNode;
}

export default function GlobalLayout({ children }: GlobalLayoutProps) {
  const { toggleDrawer, isOpen } = useAiraStore();

  return (
    <>
      <div className="min-h-[100dvh] flex flex-col relative">
        {children}
      </div>

      {/* Floating Action Button for AIRA */}
      <button
        onClick={toggleDrawer}
        className={`fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_8px_30px_rgba(168,85,247,0.4)] transition-transform hover:scale-110 cursor-pointer ${isOpen ? 'scale-0' : 'scale-100'}`}
        style={{
          background: 'linear-gradient(135deg, #8b5cf6, #d946ef)'
        }}
      >
        <Sparkles className="w-6 h-6 animate-pulse" />
      </button>

      <AiraDrawer />
    </>
  );
}
