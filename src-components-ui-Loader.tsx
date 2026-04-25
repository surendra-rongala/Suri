import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface LoaderProps {
  fullScreen?: boolean;
  text?: string;
}

export default function Loader({ fullScreen = false, text = 'Loading...' }: LoaderProps) {
  const content = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-4"
    >
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 10, -10, 0],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <Heart className="w-10 h-10 text-[var(--color-accent-primary)]" fill="currentColor" />
      </motion.div>
      <p className="text-sm text-[var(--color-text-secondary)] font-medium">{text}</p>
    </motion.div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-bg-primary)]">
        {content}
      </div>
    );
  }

  return content;
}
