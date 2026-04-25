interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  onClick?: () => void;
}

export default function Card({ children, className = '', glass = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        rounded-[var(--radius-lg)] p-5
        ${glass
          ? 'glass'
          : 'bg-[var(--color-bg-card)] border border-[var(--color-border)]'
        }
        shadow-[var(--shadow-card)]
        ${onClick ? 'cursor-pointer hover:border-[var(--color-border-focus)] transition-all duration-200' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
