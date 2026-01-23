import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PulseButton } from './PulseButton';
import { cn } from '@/lib/utils';

interface ConnectionCardProps {
  connection: {
    id: string;
    connection_name: string | null;
    receiver_profile?: {
      display_name: string | null;
      avatar_url: string | null;
    };
  };
  onSendPulse: (connectionId: string, type: 'thinking_of_you' | 'encouragement' | 'celebration' | 'support', intensity: number) => void;
  isActive?: boolean;
}

export function ConnectionCard({ connection, onSendPulse, isActive }: ConnectionCardProps) {
  const displayName = connection.connection_name || connection.receiver_profile?.display_name || 'Connection';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'relative p-6 rounded-2xl border transition-all',
        isActive 
          ? 'border-accent bg-accent/5 shadow-lg' 
          : 'border-border bg-card hover:border-accent/50'
      )}
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute top-4 right-4 w-3 h-3 rounded-full bg-emerald-500"
        />
      )}

      <div className="flex items-center gap-4 mb-4">
        <Avatar className="w-14 h-14 ring-2 ring-accent/20">
          <AvatarImage src={connection.receiver_profile?.avatar_url || undefined} />
          <AvatarFallback className="bg-accent/10 text-accent font-display">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-display text-lg text-foreground">{displayName}</h3>
          <p className="text-sm text-muted-foreground">
            {connection.connection_name ? 'Connected' : 'Pending'}
          </p>
        </div>
      </div>

      <PulseButton
        onSendPulse={(type, intensity) => onSendPulse(connection.id, type, intensity)}
        compact
      />
    </motion.div>
  );
}
