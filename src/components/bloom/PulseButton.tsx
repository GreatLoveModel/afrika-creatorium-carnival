import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Heart, Sparkles, PartyPopper, HandHeart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PulseButtonProps {
  onSendPulse: (type: 'thinking_of_you' | 'encouragement' | 'celebration' | 'support', intensity: number) => void;
  disabled?: boolean;
  compact?: boolean;
}

const pulseTypes = [
  { type: 'thinking_of_you' as const, icon: Heart, label: 'Thinking of You', color: 'bg-accent' },
  { type: 'encouragement' as const, icon: Sparkles, label: 'Encouragement', color: 'bg-emerald-500' },
  { type: 'celebration' as const, icon: PartyPopper, label: 'Celebration', color: 'bg-amber-500' },
  { type: 'support' as const, icon: HandHeart, label: 'Support', color: 'bg-blue-500' },
];

export function PulseButton({ onSendPulse, disabled, compact }: PulseButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentType, setSentType] = useState<string | null>(null);

  const handleSend = async (type: 'thinking_of_you' | 'encouragement' | 'celebration' | 'support') => {
    setSending(true);
    setSentType(type);
    await onSendPulse(type, 3);
    
    setTimeout(() => {
      setSending(false);
      setSentType(null);
      setIsOpen(false);
    }, 1500);
  };

  if (compact) {
    return (
      <Button
        variant="connection"
        size="sm"
        onClick={() => handleSend('thinking_of_you')}
        disabled={disabled || sending}
        className="pulse-connection"
      >
        <Heart className="w-4 h-4" />
        {sending ? 'Sending...' : 'Send Pulse'}
      </Button>
    );
  }

  return (
    <div className="relative">
      <Button
        variant="connection"
        size="lg"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'pulse-connection transition-all',
          isOpen && 'ring-2 ring-accent ring-offset-2'
        )}
      >
        <Heart className={cn('w-5 h-5', sending && 'animate-pulse')} />
        {sending ? 'Sending...' : 'Send a Pulse'}
      </Button>

      <AnimatePresence>
        {isOpen && !sending && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 p-3 bg-card rounded-2xl shadow-elevated border border-border/50 min-w-[200px]"
          >
            <p className="text-xs text-muted-foreground text-center mb-3">Choose your pulse</p>
            <div className="grid grid-cols-2 gap-2">
              {pulseTypes.map((pulse) => (
                <button
                  key={pulse.type}
                  onClick={() => handleSend(pulse.type)}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-muted transition-colors"
                >
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', pulse.color)}>
                    <pulse.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs text-muted-foreground">{pulse.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pulse animation when sent */}
      <AnimatePresence>
        {sentType && (
          <motion.div
            initial={{ scale: 1, opacity: 1 }}
            animate={{ scale: 3, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 rounded-full bg-accent pointer-events-none"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
