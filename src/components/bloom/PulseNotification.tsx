import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, PartyPopper, HandHeart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PulseNotificationProps {
  pulse: {
    id: string;
    pulse_type: 'thinking_of_you' | 'encouragement' | 'celebration' | 'support';
    intensity: number;
    message?: string | null;
    created_at: string;
  };
  senderName?: string;
  onDismiss: () => void;
}

const pulseConfig = {
  thinking_of_you: {
    icon: Heart,
    label: 'Thinking of You',
    color: 'bg-accent',
    gradient: 'from-accent/20 to-accent/5',
  },
  encouragement: {
    icon: Sparkles,
    label: 'Encouragement',
    color: 'bg-emerald-500',
    gradient: 'from-emerald-500/20 to-emerald-500/5',
  },
  celebration: {
    icon: PartyPopper,
    label: 'Celebration',
    color: 'bg-amber-500',
    gradient: 'from-amber-500/20 to-amber-500/5',
  },
  support: {
    icon: HandHeart,
    label: 'Support',
    color: 'bg-blue-500',
    gradient: 'from-blue-500/20 to-blue-500/5',
  },
};

export function PulseNotification({ pulse, senderName, onDismiss }: PulseNotificationProps) {
  const config = pulseConfig[pulse.pulse_type];
  const Icon = config.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.9 }}
        transition={{ type: 'spring', damping: 20 }}
        className={cn(
          'fixed bottom-24 left-1/2 -translate-x-1/2 z-50',
          'w-[90vw] max-w-sm p-6 rounded-3xl',
          'bg-gradient-to-br border border-border/50 shadow-elevated',
          config.gradient
        )}
      >
        {/* Pulsing background */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={cn(
            'absolute inset-0 rounded-3xl',
            config.color,
            'opacity-10'
          )}
        />

        {/* Close button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          className="absolute top-3 right-3 h-8 w-8 text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4" />
        </Button>

        <div className="relative flex flex-col items-center text-center">
          {/* Icon with pulse animation */}
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center mb-4',
              config.color
            )}
          >
            <Icon className="w-8 h-8 text-white" />
          </motion.div>

          <h3 className="font-display text-xl text-foreground mb-1">
            {config.label}
          </h3>
          
          {senderName && (
            <p className="text-muted-foreground mb-3">
              from <span className="text-foreground font-medium">{senderName}</span>
            </p>
          )}

          {pulse.message && (
            <p className="text-sm text-foreground/80 italic">
              "{pulse.message}"
            </p>
          )}

          {/* Intensity indicator */}
          <div className="flex gap-1 mt-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  'w-2 h-2 rounded-full',
                  i < pulse.intensity ? config.color : 'bg-muted'
                )}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
