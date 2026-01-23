import { motion } from 'framer-motion';

interface ACCLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
}

export function ACCLogo({ size = 'md', variant = 'light' }: ACCLogoProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl md:text-3xl',
    lg: 'text-3xl md:text-4xl',
  };

  const colorClasses = variant === 'light' 
    ? 'text-primary-foreground' 
    : 'text-primary';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`font-display font-medium tracking-tight ${sizeClasses[size]} ${colorClasses}`}
    >
      <span className="text-accent">Afrika</span>
      <span className="mx-2">Creatorium</span>
      <span className="font-normal italic">Carnival</span>
    </motion.div>
  );
}
